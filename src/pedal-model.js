export function calculateOutput(input, { base = 0, sensitivity = 1, invert }) {
  const rawOutput = base + sensitivity * input;
  const limitedOutput = Math.min(5, Math.max(0, rawOutput));
  return invert ? 5 - limitedOutput : limitedOutput;
}
