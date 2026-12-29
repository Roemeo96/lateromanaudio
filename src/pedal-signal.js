import { stepEnvelope } from './envelope-follower.js';
import { calculateEnvelopeTarget, mapEnvelopeToPosition, processingStepMs } from './pedal-model.js';
import { createManualLevels } from './signal-history.js';

const manualCarrierHz = 12.5;

export function createPedalSignal(state, recordSample) {
  const manual = createManualLevels();
  let nextTime = null;
  let waveform = null;
  let sampleRate = 0;
  let rms = 0;
  let liveTime = 0;

  function setManual(time, level) {
    waveform = null;
    manual.set(time, level);
  }

  function setLive(time, samples, rate, amplitude) {
    // The analyser buffer is refilled synchronously before every callback.
    waveform = samples;
    sampleRate = rate;
    rms = amplitude;
    liveTime = time;
  }

  function inputAt(time) {
    if (state.inputSource !== 'live') {
      return manual.at(time) * Math.sin(2 * Math.PI * manualCarrierHz * time / 1000);
    }
    if (!waveform?.length || sampleRate <= 0 || rms <= 0) return 0;
    const samplesBehind = Math.max(0, liveTime - time) * sampleRate / 1000;
    const index = Math.max(0, Math.min(
      waveform.length - 1,
      Math.round(waveform.length - 1 - samplesBehind),
    ));
    return waveform[index] * state.input / rms;
  }

  // A display frame supplies a deadline only. Every signed sample drives
  // the rectified target before selecting Rise or Fall.
  function advance(frameTime) {
    if (nextTime === null) nextTime = frameTime;
    while (nextTime <= frameTime) {
      const input = inputAt(nextTime);
      const target = calculateEnvelopeTarget(Math.abs(input), state.sensitivity);
      state.envelope = stepEnvelope(state.envelope, target, processingStepMs, state.attackMs, state.releaseMs);
      recordSample?.(input, mapEnvelopeToPosition(state.envelope, state), nextTime);
      nextTime += processingStepMs;
    }
  }

  return { setManual, setLive, advance, pause() { nextTime = null; } };
}
