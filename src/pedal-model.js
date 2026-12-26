import { mapEnvelopeToPosition } from './envelope-follower.js';

export function calculatePosition(input, { base = 0, sensitivity = 1 }) {
  const rawOutput = base + sensitivity * input;
  return Math.min(5, Math.max(0, rawOutput));
}

export function calculateEnvelopeTarget(input, sensitivity) {
  return Math.min(1, Math.max(0, input * sensitivity / 5));
}

export { mapEnvelopeToPosition };
