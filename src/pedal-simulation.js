import {
  updateRangeFill,
} from './range-fill.js';

import {
  createLiveAudioInput,
} from './live-audio.js';

import { bindPaperInput } from './paper-input.js';
import { createPedalSignal } from './pedal-signal.js';
import { mapEnvelopeToPosition } from './pedal-model.js';
import {
  fallMsFromPosition,
  fallPositionFromMs,
  riseMsFromPosition,
  risePositionFromMs,
} from './potentiometer-mapping.js';

function setText(element, text) {
  if (element.textContent !== text) element.textContent = text;
}

function setAttribute(element, name, value) {
  if (element.getAttribute(name) !== value) element.setAttribute(name, value);
}

// Keep native range stepping and keyboard behavior. Only replace pointer input.
function bindKnobDrag(input) {
  const knob = input.parentElement;
  let drag;

  knob.addEventListener('pointerdown', event => {
    if (drag || event.button !== 0) return;
    event.preventDefault();
    input.focus({ preventScroll: true });
    knob.setPointerCapture(event.pointerId);
    drag = { id: event.pointerId, y: event.clientY, moved: false, value: input.valueAsNumber };
  });

  knob.addEventListener('pointermove', event => {
    if (event.pointerId !== drag?.id) return;
    if (!drag.moved && Math.abs(event.clientY - drag.y) < 2) return;
    drag.moved = true;
    const previous = input.value;
    const span = Number(input.max) - Number(input.min);
    input.valueAsNumber = drag.value + (drag.y - event.clientY) * span / 200;
    if (input.value !== previous) {
      input.dispatchEvent(new Event('input', { bubbles: true }));
    }
  });

  function finishDrag(event) {
    if (event.pointerId !== drag?.id) return;
    if (!drag.moved && event.type === 'pointerup') {
      const rect = knob.getBoundingClientRect();
      if (event.clientX >= rect.left && event.clientX <= rect.right &&
          event.clientY >= rect.top && event.clientY <= rect.bottom) {
        if (event.clientY < rect.top + rect.height / 2) input.stepUp();
        else input.stepDown();
        input.dispatchEvent(new Event('input', { bubbles: true }));
      }
    }
    if (drag.value !== input.valueAsNumber) {
      input.dispatchEvent(new Event('change', { bubbles: true }));
    }
    drag = null;
  }

  knob.addEventListener('pointerup', finishDrag);
  knob.addEventListener('pointercancel', finishDrag);
  knob.addEventListener('lostpointercapture', finishDrag);
}

export function createPedalSimulation({ onOutput, visualization } = {}) {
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

  const liveLevelValue = document.querySelector('#input-level-live');

  const inputSourceInputs =
    document.querySelectorAll(
      'input[name="input-source"]',
    );

  const manual = [...inputSourceInputs].find(input => input.value === 'manual');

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

  const listening = liveAudioStatus?.textContent.trim();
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
    || !liveLevelValue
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
  const signal = createPedalSignal(state, visualization?.recordSample);
  let previousOutput;
  let previousSliderValue;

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
      setText(value, position);
      setAttribute(input, 'aria-valuetext', `${position} / 10`);
    });

    for (const input of knobs) {
      const min = Number(input.min);
      const fraction = (input.valueAsNumber - min) / (Number(input.max) - min);
      const angle = (fraction * 270 - 135) + 'deg';
      const style = input.parentElement.style;
      if (style.getPropertyValue('--angle') !== angle) style.setProperty('--angle', angle);
    }

    invertInput.checked =
      state.invert;
    visualization?.updateParameters(state);
  }

  function renderInput() {
    const value = state.input.toFixed(2);
    setText(inputLevelValue, value);
    setText(liveLevelValue, value);
    setText(currentInputValue, value);
    visualization?.updateState(state.input, mapEnvelopeToPosition(state.envelope, state));

    if (inputLevelInput.valueAsNumber !== state.input) inputLevelInput.value = String(state.input);
    if (previousSliderValue !== inputLevelInput.value) {
      previousSliderValue = inputLevelInput.value;
      setAttribute(inputLevelInput, 'aria-valuetext', inputLevelInput.valueAsNumber.toFixed(2) + ' / 1');
      updateRangeFill(inputLevelInput);
    }
  }

  function renderPedalPosition(output) {
    const position = output / 5;
    const angle = 3 - position * 13;
    setAttribute(pedalTreadle, 'transform', `rotate(${angle.toFixed(2)} 440 207)`);

    if (positionMeter && positionMeterFill) {
      const percentage = position * 100;
      positionMeterFill.style.width = `${percentage}%`;
      setAttribute(positionMeter, 'aria-valuenow', percentage.toFixed(1));
      setAttribute(positionMeter, 'aria-valuetext', output.toFixed(2) + ' / 5');
    }
  }

  function renderOutput() {
    const output = mapEnvelopeToPosition(state.envelope, state);
    if (previousOutput === output) return;
    previousOutput = output;
    setText(currentOutputValue, output.toFixed(2));
    renderPedalPosition(output);
    visualization?.updateState(state.input, output);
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
      onInput(level, waveform, sampleRate, rms) {
        if (state.inputSource !== 'live') {
          return;
        }

        state.input = level;
        signal.setLive(performance.now(), waveform, sampleRate, rms);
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
      signal.pause();
      return;
    }
    frameId = requestAnimationFrame(animateOutput);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (frameId !== null) cancelAnimationFrame(frameId);
      frameId = null;
      signal.pause();
    } else {
      scheduleOutput();
    }
  });

  function animateOutput(frameTime) {
    frameId = null;

    signal.advance(frameTime);
    renderOutput();
    scheduleOutput();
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
          signal.setManual(performance.now(), state.input);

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

          showLiveAudioInfo(listening);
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
          signal.setManual(performance.now(), state.input);

          if (manual) manual.checked = true;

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
    signal.setManual(performance.now(), value);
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
