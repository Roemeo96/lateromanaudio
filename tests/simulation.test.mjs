import assert from "node:assert/strict";
import { test } from "node:test";
import { initializeDynamicsTransition } from "../src/dynamics-transition.js";
import { createPedalSignal } from "../src/pedal-signal.js";
import { createSignalHistory, createManualLevels } from "../src/signal-history.js";

function defaults() {
  return { base: 0, sensitivity: 7.5, attackMs: 500, releaseMs: 1000,
    invert: false, envelope: 0, inputSource: "manual" };
}

test("all samples survive wraparound in order, including single-step extrema", () => {
  const history = createSignalHistory();
  for (let i = 0; i <= 48000; i++) {
    history.push(i / 2, i === 40000 ? -1 : i / 48000, i === 40001 ? 5 : 0);
  }
  assert.equal(history.length, 16001);
  assert.equal(history.byteLength, 384024);
  const point = {};
  for (let i = 32001; i <= 48000; i++) {
    history.read(i / 2, 0, point);
    // The original Canvas interpolation a + (b - a) * 1 can round by one ULP.
    const previous = i - 1 === 40000 ? -1 : (i - 1) / 48000;
    const current = i === 40000 ? -1 : i / 48000;
    assert.equal(point.input, previous + (current - previous));
    assert(Math.abs(point.input - current) <= Number.EPSILON);
    assert.equal(point.output, i === 40001 ? 5 : 0);
  }
  history.read(20000.25, 0, point);
  assert.equal(point.output, 2.5);
  history.push(40000, .2, 1);
  assert.equal(history.length, 1);
  history.read(39999, 2, point);
  assert.deepEqual(point, { input: 0, output: 2 });
  history.push(40020, -.2, 2);
  history.read(40010, 0, point);
  assert.deepEqual(point, { input: 0, output: 1.5 });
});

test("manual events hold the last level without interpolating or anticipating changes", () => {
  const levels = createManualLevels();
  for (let i = 0; i < 20000; i++) levels.set(i / 2, .2);
  levels.set(10000, .7);
  levels.set(10000, .8);
  levels.set(10001, 0);
  assert.equal(levels.at(9999.75), .2);
  assert.equal(levels.at(10000), .8);
  assert.equal(levels.at(10000.99), .8);
  assert.equal(levels.at(10001), 0);
});

// Independent transcription of the pre-optimization 0.5 ms recurrence.
test("every signed sample and output matches the previous model across irregular frame batches", () => {
  for (const settings of [{}, { base: .75, invert: true, sensitivity: 9, attackMs: 0, releaseMs: 10 },
    { base: 1.2, sensitivity: 4, attackMs: 2000, releaseMs: 4000 }]) {
    const state = { ...defaults(), ...settings };
    let envelope = 0;
    let count = 0;
    const signal = createPedalSignal(state, (input, output, time) => {
      assert.equal(time, count++ * .5);
      const x = .6 * Math.sin(2 * Math.PI * 12.5 * time / 1000);
      assert.equal(input, x);
      const target = Math.min(1, Math.abs(x) * state.sensitivity / 5);
      const tau = target > envelope ? state.attackMs : state.releaseMs;
      envelope = tau === 0 ? target : envelope + (1 - Math.exp(-.5 / tau)) * (target - envelope);
      const position = Math.min(5, state.base + envelope * 5);
      assert.equal(output, state.invert ? 5 - position : position);
    });
    signal.setManual(0, .6);
    for (const t of [0, 8.33, 17.2, 18, 30, 65.7, 101.2, 501, 1800, 8080]) signal.advance(t);
    assert.equal(count, 16161);
    assert.equal(state.envelope, envelope);
  }
});

test("live samples keep their sign, RMS scaling and sampling times across pauses", () => {
  const state = { ...defaults(), inputSource: "live", input: .25 };
  const points = [];
  const signal = createPedalSignal(state, (x, y, t) => points.push([t, x]));
  const waveform = new Float32Array([.5, -.5, .5]);
  signal.setLive(1, waveform, 2000, .5);
  signal.advance(0);
  signal.advance(1);
  signal.pause();
  waveform.fill(-.5);
  signal.setLive(20000, waveform, 2000, .5);
  signal.advance(20000);
  assert.deepEqual(points, [[0, .25], [.5, -.25], [1, .25], [20000, -.25]]);
});

test("30 virtual minutes offscreen stay bounded, then draw both sine lobes and envelope dips", t => {
  let now = 0, draws = 0, reads = 0, next = 0, intersect;
  const frames = new Map();
  const paths = [];
  const ctx = {
    clearRect() { draws++; paths.length = 0; },
    moveTo(x, y) { paths.push([y]); },
    lineTo(x, y) { paths.at(-1).push(y); },
    setTransform() {}, beginPath() {}, stroke() {}, setLineDash() {},
    save() {}, rect() {}, clip() {}, restore() {},
  };
  const canvas = {
    getContext: () => ctx,
    getBoundingClientRect() { reads++; return { width: 800, height: 180, top: 100 }; },
  };
  const doc = Object.assign(new EventTarget(), { hidden: false, body: {}, querySelector: () => canvas });
  const win = Object.assign(new EventTarget(), { innerHeight: 800, devicePixelRatio: 1 });
  const globals = {
    document: doc, window: win, getComputedStyle: () => ({ getPropertyValue: () => "#111" }),
    requestAnimationFrame(fn) { frames.set(++next, fn); return next; },
    cancelAnimationFrame(id) { frames.delete(id); },
    IntersectionObserver: class {
      constructor(cb) { intersect = isIntersecting => cb([{ isIntersecting }]); }
      observe() {}
    },
    ResizeObserver: class { observe() {} },
  };
  for (const [key, value] of Object.entries(globals)) {
    const old = Object.getOwnPropertyDescriptor(globalThis, key);
    t.after(() => old ? Object.defineProperty(globalThis, key, old) : delete globalThis[key]);
    globalThis[key] = value;
  }
  t.mock.method(performance, "now", () => now);
  function paint() {
    const callbacks = [...frames.values()];
    frames.clear();
    for (const fn of callbacks) fn(now);
  }

  const history = createSignalHistory();
  const view = initializeDynamicsTransition(new EventTarget(), history);
  intersect(true);
  paint();
  assert.equal(frames.size, 0, "idle canvas must sleep");
  const state = defaults();
  let samples = 0;
  const signal = createPedalSignal(state, (x, y, time) => {
    samples++;
    view.recordSample(x, y, time);
  });
  signal.setManual(0, .6);
  signal.advance(0);
  signal.advance(20);
  intersect(false);
  assert.equal(frames.size, 0);
  for (let second = 1; second <= 1800; second++) {
    now = second * 1000;
    signal.advance(now);
    assert.equal(history.length, Math.min(16001, second * 2000 + 1));
    assert.equal(frames.size, 0);
  }
  assert.equal(samples, 3600001);
  assert.equal(draws, 1);
  intersect(true);
  paint();
  assert.equal(draws, 2);
  const [input, , output] = paths;
  // 10 ms per pixel. One 80 ms period includes a positive and negative peak.
  assert(Math.abs(input[794] - (90 - .6 * .42 * 180)) < 1e-7);
  assert(Math.abs(input[798] - (90 + .6 * .42 * 180)) < 1e-7);
  for (const valley of [793, 797]) {
    assert(output[valley] > output[valley - 1] && output[valley] > output[valley + 1]);
  }
  const peakY = input[794];
  now += 10;
  signal.advance(now);
  paint();
  assert.equal(paths[0][793], peakY, "signal scrolls left without smoothing");
  assert.equal(reads, 2, "no layout read on steady frames");

  doc.hidden = true;
  doc.dispatchEvent(new Event("visibilitychange"));
  assert.equal(frames.size, 0);
  now += 9000;
  doc.hidden = false;
  doc.dispatchEvent(new Event("visibilitychange"));
  paint();
  assert.equal(history.length, 1);
  assert.equal(frames.size, 0, "finished tail must sleep");
  win.dispatchEvent(new Event("scroll"));
  paint();
  assert.equal(reads, 4);
  assert.equal(frames.size, 0);
});
