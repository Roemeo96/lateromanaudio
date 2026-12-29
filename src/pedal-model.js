export { mapEnvelopeToPosition } from './envelope-follower.js';

export const processingStepMs = 0.5;

export function calculateEnvelopeTarget(input, sensitivity) {
  return Math.min(1, Math.max(0, input * sensitivity / 5));
}
