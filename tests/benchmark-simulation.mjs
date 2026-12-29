// Run in a separate Node process with --expose-gc. This measures JavaScript
// and path construction only, without browser rasterization or real audio.
import { createHash } from "node:crypto";
import { initializeDynamicsTransition } from "../src/dynamics-transition.js";
import { createSignalHistory } from "../src/signal-history.js";
import { createPedalSignal } from "../src/pedal-signal.js";

if (!global.gc) throw new Error("Run node --expose-gc tests/benchmark-simulation.mjs");

const width = 900;
const frames = new Map();
const points = new Float64Array(4 * (width + 1) + 4);
const hash = process.argv.includes("--verify") ? createHash("sha256") : null;
let now = 0, draws = 0, reads = 0, id = 0, count = 0, intersect;

function point(x, y) {
  points[count++] = x;
  points[count++] = y;
}
const ctx = {
  clearRect() { draws++; count = 0; },
  moveTo: point, lineTo: point,
  setTransform() {}, beginPath() {}, stroke() {}, setLineDash() {},
  save() {}, rect() {}, clip() {}, restore() {},
};
const canvas = {
  getContext: () => ctx,
  getBoundingClientRect() { reads++; return { width, height: 180, top: 200 }; },
};
Object.assign(globalThis, {
  window: Object.assign(new EventTarget(), { innerHeight: 900, devicePixelRatio: 1 }),
  document: Object.assign(new EventTarget(), { body: {}, querySelector: () => canvas }),
  getComputedStyle: () => ({ getPropertyValue: () => "" }),
  performance: { now: () => now },
  requestAnimationFrame(fn) { frames.set(++id, fn); return id; },
  cancelAnimationFrame(key) { frames.delete(key); },
  IntersectionObserver: class {
    constructor(cb) { intersect = flag => cb([{ isIntersecting: flag }]); }
    observe() {}
  },
  ResizeObserver: class { observe() {} },
});

const history = createSignalHistory();
const view = initializeDynamicsTransition(new EventTarget(), history);
const state = { base: 0, sensitivity: 7.5, attackMs: 500, releaseMs: 1000,
  inputSource: "manual", envelope: 0, invert: false };
const signal = createPedalSignal(state, view.recordSample);
function tick() {
  const callbacks = [...frames.values()];
  frames.clear();
  for (const fn of callbacks) fn(now);
}
function advance() {
  signal.advance(now);
  view.updateState(.6, state.envelope * 5);
  tick();
}
function measure(phase, fn) {
  draws = reads = 0;
  const start = process.hrtime.bigint();
  const cpu = process.cpuUsage();
  fn();
  const used = process.cpuUsage(cpu);
  console.log({ phase, draws, reads, elapsedMs: Number(process.hrtime.bigint() - start) / 1e6,
    cpuMs: (used.user + used.system) / 1000 });
}
const memory = [];
function sampleMemory() {
  global.gc();
  const { heapUsed, arrayBuffers } = process.memoryUsage();
  memory.push({ hiddenSeconds: (now - 20000) / 1000, samples: history.length, heapUsed, arrayBuffers });
}

intersect(true);
measure("idle", () => {
  for (let i = 0; i < 600; i++) {
    now = i * 1000 / 60;
    tick();
  }
});
signal.setManual(10000, .6);
measure("active", () => {
  for (let i = 0; i < 600; i++) {
    now = 10000 + i * 1000 / 60;
    advance();
    if (hash) hash.update(new Uint8Array(points.buffer, 0, count * 8));
  }
});
if (hash) console.log("Path SHA-256", hash.digest("hex"));
intersect(false);
now = 20000;
advance();
sampleMemory();
measure("hidden", () => {
  for (let i = 1; i <= 1800; i++) {
    now = 20000 + i * 1000;
    advance();
    if (i === 60 || i === 300 || i === 1800) sampleMemory();
  }
});
console.table(memory);
