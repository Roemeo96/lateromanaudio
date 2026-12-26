const clamp = value => Math.max(0, Math.min(1, value));

export function riseMsFromPosition(position) {
  const p = clamp(position);
  return 10 * (Math.pow(201, 1 - p) - 1);
}

export function risePositionFromMs(milliseconds) {
  const ms = Math.max(0, Math.min(2000, milliseconds));
  return clamp(1 - Math.log(ms / 10 + 1) / Math.log(201));
}

export function fallMsFromPosition(position) {
  return 10 * Math.pow(400, clamp(position));
}

export function fallPositionFromMs(milliseconds) {
  const ms = Math.max(10, Math.min(4000, milliseconds));
  return clamp(Math.log(ms / 10) / Math.log(400));
}
