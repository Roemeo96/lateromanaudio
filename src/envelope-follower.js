export function stepEnvelope(envelope, target, deltaTimeMs, riseTimeMs, fallTimeMs) {
  const tau = target > envelope ? riseTimeMs : fallTimeMs;
  if (tau <= 0) return target;
  const alpha = 1 - Math.exp(-Math.max(0, deltaTimeMs) / tau);
  return envelope + alpha * (target - envelope);
}

export function processEnvelope(samples, sampleRateHz, riseTimeMs, fallTimeMs, initial = 0) {
  const stepMs = 1000 / sampleRateHz;
  let envelope = initial;
  const values = new Float32Array(samples.length);
  for (let i = 0; i < samples.length; i++) {
    envelope = stepEnvelope(envelope, samples[i], stepMs, riseTimeMs, fallTimeMs);
    values[i] = envelope;
  }
  return values;
}

export function mapEnvelopeToPosition(envelope, { base = 0, invert = false } = {}) {
  const position = Math.max(0, Math.min(5, base + envelope * 5));
  return invert ? 5 - position : position;
}
