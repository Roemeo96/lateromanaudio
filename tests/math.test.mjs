import assert from "node:assert/strict";
import { test } from "node:test";
import { stepEnvelope, processEnvelope } from "../src/envelope-follower.js";
import { calculateEnvelopeTarget, mapEnvelopeToPosition } from "../src/pedal-model.js";
import { riseMsFromPosition, fallMsFromPosition, risePositionFromMs, fallPositionFromMs } from "../src/potentiometer-mapping.js";

test("constant signals reach the analytical exponential response at different sample rates", () => {
  for (const hz of [100, 2000, 48000]) {
    for (const [initial, target, tau] of [[.2, .9, 250], [.9, .2, 800]]) {
      const curve = processEnvelope(Array(hz).fill(target), hz, 250, 800, initial);
      const expected = target + (initial - target) * Math.exp(-1000 / tau);
      assert(Math.abs(curve.at(-1) - expected) < 1e-6);
      assert(curve.every((v, i) => !i || (v - curve[i - 1]) * (target - initial) >= 0));
    }
  }
});

test("elapsed time cannot run backwards, zero time constants switch immediately", () => {
  for (const [from, to] of [[0, 1], [1, 0]]) {
    for (const dt of [-1, 0]) assert.equal(stepEnvelope(from, to, dt, 10, 10), from);
    assert.equal(stepEnvelope(from, to, .5, 0, 0), to);
    assert.equal(stepEnvelope(from, from, 100, 10, 10), from);
  }
});

test("gain clips to unity and inversion mirrors the saturated position including base", () => {
  assert.equal(calculateEnvelopeTarget(.25, 4), .2);
  assert.equal(calculateEnvelopeTarget(1, 10), 1);
  assert.equal(calculateEnvelopeTarget(-1, 10), 0);
  for (const [envelope, base, position] of [[0, 0, 0], [.25, 1, 2.25], [.75, 2, 5], [0, 5, 5]]) {
    assert.equal(mapEnvelopeToPosition(envelope, { base }), position);
    assert.equal(mapEnvelopeToPosition(envelope, { base, invert: true }), 5 - position);
  }
});

test("knob travel is monotone, with opposite directions and clamped endpoints", () => {
  for (let i = 1; i <= 100; i++) {
    assert(riseMsFromPosition(i / 100) < riseMsFromPosition((i - 1) / 100));
    assert(fallMsFromPosition(i / 100) > fallMsFromPosition((i - 1) / 100));
  }
  assert.deepEqual([-1, 2].map(riseMsFromPosition), [2000, 0]);
  assert.deepEqual([-1, 2].map(fallMsFromPosition), [10, 4000]);
  assert.deepEqual([-1, 5000].map(risePositionFromMs), [1, 0]);
  assert.deepEqual([-1, 5000].map(fallPositionFromMs), [0, 1]);
});
