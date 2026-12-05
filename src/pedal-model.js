export function calculatePosition(input, { base = 0, sensitivity = 1 }) {
  const rawOutput = base + sensitivity * input;
  return Math.min(5, Math.max(0, rawOutput));
}
