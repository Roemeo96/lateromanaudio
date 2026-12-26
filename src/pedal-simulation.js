import {
  updateRangeFill,
} from './range-fill.js';

import {
  createLiveAudioInput,
} from './live-audio.js';

import { bindPaperInput } from './paper-input.js';
import { stepEnvelope } from './envelope-follower.js';
import { calculateEnvelopeTarget, mapEnvelopeToPosition } from './pedal-model.js';
import {
  fallMsFromPosition,
  fallPositionFromMs,
  riseMsFromPosition,
  risePositionFromMs,
} from './potentiometer-mapping.js';

const processingStepMs = 0.5;
const manualCarrierHz = 12.5;

// Keep native range stepping and keyboard behavior. Only replace pointer input.
function bindKnobDrag(input) {
  const knob = input.parentElement;
  let drag;

  knob.addEventListener('pointerdown', event => {
    if (drag || event.button !== 0) return;
    event.preventDefault();
    input.focus({ preventScroll: true });
    knob.setPointerCapture(event.pointerId);
    drag = { id: event.pointerId, y: event.clientY, value: input.valueAsNumber };
  });

  knob.addEventListener('pointermove', event => {
    if (event.pointerId !== drag?.id) return;
    const previous = input.value;
    const span = Number(input.max) - Number(input.min);
    input.valueAsNumber = drag.value + (drag.y - event.clientY) * span / 200;
    if (input.value !== previous) {
      input.dispatchEvent(new Event('input', { bubbles: true }));
    }
  });

  function finishDrag(event) {
    if (event.pointerId !== drag?.id) return;
    if (drag.value !== input.valueAsNumber) {
      input.dispatchEvent(new Event('change', { bubbles: true }));
    }
    drag = null;
  }

  knob.addEventListener('pointerup', finishDrag);
  knob.addEventListener('pointercancel', finishDrag);
  knob.addEventListener('lostpointercapture', finishDrag);
}

export function createPedalSimulation({ onOutput } = {}) {
  const state = {
    base: 0,
    sensitivity: 7.5,

    input: 0,
    manualInput: 0,
    inputSource: 'manual',

    attackMs: 500,
    releaseMs: 1000,
    invert: false,

    envelope: 0,
  };

  const baseInput =
    document.querySelector('#base');

  const baseValue =
    document.querySelector('#base-value');

  const sensitivityInput =
    document.querySelector('#sensitivity');

  const sensitivityValue =
    document.querySelector('#sensitivity-value');

  const inputLevelInput =
    document.querySelector('#input-level');

  const inputLevelValue =
    document.querySelector('#input-level-value');

  const inputSourceInputs =
    document.querySelectorAll(
      'input[name="input-source"]',
    );

  const attackInput =
    document.querySelector('#attack');

  const attackValue =
    document.querySelector('#attack-value');

  const releaseInput =
    document.querySelector('#release');

  const releaseValue =
    document.querySelector('#release-value');

  const invertInput =
    document.querySelector('#invert');

  const currentInputValue =
    document.querySelector('#current-input');

  const currentOutputValue =
    document.querySelector('#current-output');

  const pedalTreadle =
    document.querySelector('#expression-pedal-treadle');

  const positionMeter = document.querySelector('#expression-position-meter');
  const positionMeterFill = document.querySelector('#expression-position-meter-fill');

  const liveAudioInfo =
    document.querySelector('#live-audio-info');

  const liveAudioStatus =
    document.querySelector('#live-audio-status');

  const liveAudioMessages = {
    requesting:
      liveAudioInfo?.dataset.requesting,

    accessDenied:
      liveAudioInfo?.dataset.accessDenied,

    noDevice:
      liveAudioInfo?.dataset.noDevice,

    startFailed:
      liveAudioInfo?.dataset.startFailed,
  };

  if (
    !baseInput
    || !baseValue
    || !sensitivityInput
    || !sensitivityValue
    || !inputLevelInput
    || !inputLevelValue
    || inputSourceInputs.length === 0
    || !attackInput
    || !attackValue
    || !releaseInput
    || !releaseValue
    || !invertInput
    || !currentInputValue
    || !currentOutputValue
    || !pedalTreadle
    || !liveAudioInfo
    || !liveAudioStatus
  ) {
    throw new Error(
      'Ein oder mehrere benötigte HTML-Elemente fehlen.',
    );
  }

  let frameId = null;
  let nextSampleTime = null;
  const manualLevelHistory = [{ time: performance.now(), level: state.input }];
  let latestLiveWaveform = null;
  let latestLiveSampleRate = 0;
  let latestLiveRms = 0;
  let latestLiveTime = 0;

  const knobs = [baseInput, sensitivityInput, attackInput, releaseInput];
  knobs.forEach(bindKnobDrag);

  function knobPosition(input) {
    const min = Number(input.min);
    const max = Number(input.max);
    return ((input.valueAsNumber - min) / (max - min) * 10).toFixed(1);
  }

  function renderControls() {
    baseInput.value =
      String(state.base);

    sensitivityInput.value =
      String(state.sensitivity);

    attackInput.value = String(risePositionFromMs(state.attackMs) * Number(attackInput.max));
    attackInput.setAttribute('aria-valuetext', attackValue.textContent);

    const fallMinimum = Number(releaseInput.min);
    releaseInput.value = String(fallMinimum
      + fallPositionFromMs(state.releaseMs) * (Number(releaseInput.max) - fallMinimum));

    [
      [baseInput, baseValue],
      [sensitivityInput, sensitivityValue],
      [attackInput, attackValue],
      [releaseInput, releaseValue],
    ].forEach(([input, value]) => {
      const position = knobPosition(input);
      value.textContent = position;
      input.setAttribute('aria-valuetext', `${position} / 10`);
    });

    for (const input of knobs) {
      const min = Number(input.min);
      const fraction = (input.valueAsNumber - min) / (Number(input.max) - min);
      input.parentElement.style.setProperty('--angle', (fraction * 270 - 135) + 'deg');
    }

    invertInput.checked =
      state.invert;
    window.dynamicsVisualization?.updateParameters({
      base: state.base,
      invert: state.invert,
    });
  }

  function renderInput() {
    inputLevelValue.textContent =
      state.input.toFixed(2);
    document.querySelector('#input-level-live').textContent = inputLevelValue.textContent;
    currentInputValue.textContent =
      state.input.toFixed(2);
    window.dynamicsVisualization?.updateState(
      state.input,
      mapEnvelopeToPosition(state.envelope, state),
    );

    inputLevelInput.value =
      String(state.input);
    updateRangeFill(inputLevelInput);
  }

  function renderPedalPosition(output) {
    const position = output / 5;
    const angle = 3 - position * 13;
    pedalTreadle.setAttribute('transform', `rotate(${angle.toFixed(2)} 440 207)`);

    if (positionMeter && positionMeterFill) {
      const percentage = position * 100;
      positionMeterFill.style.width = `${percentage}%`;
      positionMeter.setAttribute('aria-valuenow', String(percentage));
    }
  }

  function renderOutput() {
    const output = mapEnvelopeToPosition(state.envelope, state);
    currentOutputValue.textContent = output.toFixed(2);
    renderPedalPosition(output);
    window.dynamicsVisualization?.updateState(state.input, output);
    onOutput?.(output);
  }

  function render() {
    renderControls();
    renderInput();
    renderOutput();
    scheduleOutput();
  }

  const liveAudio =
    createLiveAudioInput({
      onInput(smoothedInput, waveform, sampleRate) {
        if (state.inputSource !== 'live') {
          return;
        }

        state.input =
          smoothedInput;
        latestLiveWaveform = new Float32Array(waveform);
        latestLiveSampleRate = sampleRate;
        latestLiveTime = performance.now();
        let sumOfSquares = 0;
        for (let index = 0; index < latestLiveWaveform.length; index += 1) {
          sumOfSquares += latestLiveWaveform[index] ** 2;
        }
        latestLiveRms = Math.sqrt(sumOfSquares / Math.max(1, latestLiveWaveform.length));

        renderInput();
        scheduleOutput();
      },
    });

  let inputSourceRequestId = 0;

  // Serialize microphone changes while permission prompts are pending.
  let liveAudioOperation = Promise.resolve();

  function runLiveAudioOperation(operation) {
    const operationPromise = liveAudioOperation.then(operation);
    liveAudioOperation = operationPromise.catch(() => {});
    return operationPromise;
  }

  function scheduleOutput() {
    if (frameId !== null || document.hidden) return;
    if (state.inputSource !== 'live' && state.input <= 0 && state.envelope <= 0.0001) {
      nextSampleTime = null;
      return;
    }
    frameId = requestAnimationFrame(animateOutput);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (frameId !== null) cancelAnimationFrame(frameId);
      frameId = null;
      nextSampleTime = null;
    } else {
      scheduleOutput();
    }
  });

  function animateOutput(frameTime) {
    frameId = null;

    if (nextSampleTime === null) nextSampleTime = frameTime;
    while (nextSampleTime <= frameTime) {
      const inputSample = getInputSample(nextSampleTime);
      const target = calculateEnvelopeTarget(Math.abs(inputSample), state.sensitivity);
      state.envelope = stepEnvelope(
        state.envelope,
        target,
        processingStepMs,
        state.attackMs,
        state.releaseMs,
      );
      const output = mapEnvelopeToPosition(state.envelope, state);
      window.dynamicsVisualization?.recordSample(inputSample, output, nextSampleTime);
      nextSampleTime += processingStepMs;
    }

    renderOutput();
    scheduleOutput();
  }

  function getInputSample(sampleTime) {
    if (state.inputSource !== 'live') {
      let low = 0;
      let high = manualLevelHistory.length;
      while (low < high) {
        const middle = (low + high) >>> 1;
        if (manualLevelHistory[middle].time <= sampleTime) low = middle + 1;
        else high = middle;
      }
      const level = low > 0 ? manualLevelHistory[low - 1].level : 0;
      return level * Math.sin(2 * Math.PI * manualCarrierHz * sampleTime / 1000);
    }
    if (!latestLiveWaveform?.length || latestLiveSampleRate <= 0 || latestLiveRms <= 0) return 0;

    const samplesBehind = Math.max(0, latestLiveTime - sampleTime) * latestLiveSampleRate / 1000;
    const index = Math.max(0, Math.min(
      latestLiveWaveform.length - 1,
      Math.round(latestLiveWaveform.length - 1 - samplesBehind),
    ));
    return latestLiveWaveform[index] * state.input / latestLiveRms;
  }

  function showLiveAudioInfo(message = '') {
    liveAudioInfo.hidden = false;

    if (message) {
      liveAudioStatus.textContent =
        message;

      liveAudioStatus.hidden = false;
    } else {
      liveAudioStatus.hidden = true;
    }
  }

  function hideLiveAudioInfo() {
    liveAudioInfo.hidden = true;
  }

  inputSourceInputs.forEach(input => {
    input.addEventListener(
      'change',
      async event => {
        if (!event.target.checked) {
          return;
        }

        const requestId =
          ++inputSourceRequestId;

        const selectedSource =
          event.target.value;

        if (selectedSource === 'manual') {
          state.inputSource = 'manual';
          inputLevelInput.disabled = false;

          hideLiveAudioInfo();

          await runLiveAudioOperation(
            () => liveAudio.stop(),
          );

          if (
            requestId
            !== inputSourceRequestId
          ) {
            return;
          }

          state.input =
            state.manualInput;
          manualLevelHistory.push({ time: performance.now(), level: state.input });

          renderInput();
          scheduleOutput();

          return;
        }

        if (selectedSource !== 'live') {
          return;
        }

        try {
          showLiveAudioInfo(
            liveAudioMessages.requesting,
          );

          await runLiveAudioOperation(
            () => liveAudio.start(),
          );

          if (
            requestId
            !== inputSourceRequestId
          ) {
            return;
          }

          state.inputSource = 'live';
          inputLevelInput.disabled = true;

          showLiveAudioInfo();
        } catch (error) {
          if (
            requestId
            !== inputSourceRequestId
          ) {
            return;
          }

          if (error.name !== 'NotAllowedError' && error.name !== 'NotFoundError') {
            console.error('Live audio could not be started:', error);
          }

          state.inputSource = 'manual';
          inputLevelInput.disabled = false;
          state.input = state.manualInput;
          manualLevelHistory.push({ time: performance.now(), level: state.input });

          const manualInput =
            document.querySelector(
              'input[name="input-source"][value="manual"]',
            );

          if (manualInput) {
            manualInput.checked = true;
          }

          if (error.name === 'NotAllowedError') {
            showLiveAudioInfo(
              liveAudioMessages.accessDenied,
            );
          } else if (error.name === 'NotFoundError') {
            showLiveAudioInfo(
              liveAudioMessages.noDevice,
            );
          } else {
            showLiveAudioInfo(
              liveAudioMessages.startFailed,
            );
          }

          renderInput();
          scheduleOutput();
        }
      },
    );
  });

  window.addEventListener('pagehide', () => {
    const manual = [...inputSourceInputs].find(input => input.value === 'manual');
    if (!manual || manual.checked) return;
    manual.checked = true;
    manual.dispatchEvent(new Event('change'));
  });

  function bindNumberInput(input, onValue) {
    input.addEventListener('input', () => {
      const value = Number(input.value);
      if (Number.isFinite(value)) {
        onValue(value);
      }
    });
  }

  bindNumberInput(baseInput, value => {
    state.base = value;
    renderControls();
    renderOutput();
  });

  bindNumberInput(sensitivityInput, value => {
    state.sensitivity = value;
    renderControls();
    scheduleOutput();
  });

  function setManualInput(value) {
    if (state.inputSource !== 'manual' || !Number.isFinite(value)) return;
    state.manualInput = value;
    state.input = value;
    manualLevelHistory.push({ time: performance.now(), level: value });
    while (manualLevelHistory.length > 1 && manualLevelHistory[0].time < performance.now() - 8000) {
      manualLevelHistory.shift();
    }
    renderInput();
    scheduleOutput();
  }

  bindPaperInput(document.querySelector('.simulation-chapter'), inputLevelInput, inputSourceInputs, setManualInput);
  bindNumberInput(inputLevelInput, setManualInput);

  bindNumberInput(attackInput, value => {
    state.attackMs = riseMsFromPosition(value / Number(attackInput.max));
    renderControls();
  });

  bindNumberInput(releaseInput, value => {
    state.releaseMs = fallMsFromPosition(
      (value - Number(releaseInput.min)) / (Number(releaseInput.max) - Number(releaseInput.min)),
    );
    renderControls();
  });

  invertInput.addEventListener(
    'change',
    event => {
      state.invert =
        event.target.checked;

      renderControls();
      renderOutput();
    },
  );

  return {
    render,

    getCurrentOutput() {
      return mapEnvelopeToPosition(state.envelope, state);
    },
  };
}
