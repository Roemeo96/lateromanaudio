import {
  updateRangeFill,
} from './range-fill.js';

import {
  createLiveAudioInput,
} from './live-audio.js';

import {
  calculatePosition,
} from './pedal-model.js';

import { productTiming } from './product.js';
import { bindPaperInput } from './paper-input.js';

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

  knob.addEventListener('lostpointercapture', event => {
    if (event.pointerId !== drag?.id) return;
    if (drag.value !== input.valueAsNumber) {
      input.dispatchEvent(new Event('change', { bubbles: true }));
    }
    drag = null;
  });
}

export function createPedalSimulation({ onOutput } = {}) {
  const state = {
    base: 0,
    sensitivity: 4,

    input: 0,
    manualInput: 0,
    inputSource: 'manual',

    attackMs: productTiming.riseMaxMs,
    releaseMs: productTiming.fallMaxMs,
    invert: false,

    currentPosition: 0,
    targetPosition: 0,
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

  const positionMeterMaximum =
    document.querySelector('#expression-position-meter-maximum');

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
  let previousFrameTime = null;

  function toOutput(position) {
    return state.invert ? 5 - position : position;
  }

  function updateTargetPosition() {
    state.targetPosition = calculatePosition(state.input, state);
    scheduleOutput();

    if (positionMeterMaximum) {
      const endpoint = toOutput(calculatePosition(1, state));
      positionMeterMaximum.style.width = `${endpoint / 5 * 100}%`;
    }
  }

  state.currentPosition = calculatePosition(state.input, state);

  const knobs = [baseInput, sensitivityInput, attackInput, releaseInput];
  knobs.forEach(bindKnobDrag);

  function renderControls() {
    baseValue.textContent =
      state.base.toFixed(2);

    sensitivityValue.textContent =
      state.sensitivity.toFixed(1);

    attackValue.textContent =
      `${state.attackMs} ms`;

    releaseValue.textContent =
      `${state.releaseMs} ms`;

    baseInput.value =
      String(state.base);

    sensitivityInput.value =
      String(state.sensitivity);

    attackInput.value = String(Number(attackInput.max) - state.attackMs);
    attackInput.setAttribute('aria-valuetext', attackValue.textContent);

    releaseInput.value =
      String(state.releaseMs);

    releaseInput.setAttribute('aria-valuetext', releaseValue.textContent);

    for (const input of knobs) {
      const min = Number(input.min);
      const fraction = (input.valueAsNumber - min) / (Number(input.max) - min);
      input.parentElement.style.setProperty('--angle', (fraction * 270 - 135) + 'deg');
    }

    invertInput.checked =
      state.invert;
  }

  function renderInput() {
    inputLevelValue.textContent =
      state.input.toFixed(2);
    document.querySelector('#input-level-live').textContent = inputLevelValue.textContent;

    currentInputValue.textContent =
      state.input.toFixed(2);

    inputLevelInput.value =
      String(state.input);
  }

  function renderPedalPosition(output) {
    const position = output / 5;
    const angle = 3 - position * 13;
    pedalTreadle.setAttribute('transform', `rotate(${angle.toFixed(2)} 440 207)`);

    if (positionMeter && positionMeterFill) {
      const percentage = position * 100;
      positionMeterFill.style.width = `${percentage}%`;
      positionMeter.setAttribute('aria-valuenow', String(Math.round(percentage)));
    }
  }

  function renderOutput() {
    const output = toOutput(state.currentPosition);
    currentOutputValue.textContent = output.toFixed(2);
    renderPedalPosition(output);
    onOutput?.(output);
  }

  function render() {
    updateTargetPosition();
    renderControls();
    renderInput();
    renderOutput();
  }

  const liveAudio =
    createLiveAudioInput({
      onInput(smoothedInput) {
        if (state.inputSource !== 'live') {
          return;
        }

        state.input =
          smoothedInput;

        updateTargetPosition();
        renderInput();

        updateRangeFill(
          inputLevelInput,
        );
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
    if (Math.abs(state.targetPosition - state.currentPosition) <= 0.0001) return;
    frameId = requestAnimationFrame(animateOutput);
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (frameId !== null) cancelAnimationFrame(frameId);
      frameId = null;
      previousFrameTime = null;
    } else {
      scheduleOutput();
    }
  });

  function animateOutput(frameTime) {
    frameId = null;

    if (previousFrameTime === null) {
      previousFrameTime = frameTime;
    }

    const elapsedMs =
      Math.min(
        frameTime - previousFrameTime,
        50,
      );

    previousFrameTime =
      frameTime;

    const difference =
      state.targetPosition
      - state.currentPosition;

    if (Math.abs(difference) <= 0.0001) {
      previousFrameTime = null;
      return;
    }

    // The timing follows the internal position before the wiring is inverted.
    const durationMs =
      difference > 0
        ? state.attackMs
        : state.releaseMs;

    if (durationMs <= 0) {
      state.currentPosition =
        state.targetPosition;
    } else {
      const maximumChange =
        (5 / durationMs)
        * elapsedMs;

      if (
        Math.abs(difference)
        <= maximumChange
      ) {
        state.currentPosition =
          state.targetPosition;
      } else {
        state.currentPosition +=
          Math.sign(difference)
          * maximumChange;
      }
    }

    renderOutput();
    if (Math.abs(state.targetPosition - state.currentPosition) <= 0.0001) {
      previousFrameTime = null;
    } else {
      scheduleOutput();
    }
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

          updateTargetPosition();
          renderInput();

          updateRangeFill(
            inputLevelInput,
          );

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

          updateTargetPosition();
          renderInput();

          updateRangeFill(
            inputLevelInput,
          );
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
    updateTargetPosition();
    renderControls();
  });

  bindNumberInput(sensitivityInput, value => {
    state.sensitivity = value;
    updateTargetPosition();
    renderControls();
  });

  function setManualInput(value) {
    if (state.inputSource !== 'manual' || !Number.isFinite(value)) return;
    state.manualInput = value;
    state.input = value;
    updateTargetPosition();
    renderInput();
    updateRangeFill(inputLevelInput);
  }

  bindPaperInput(inputLevelInput, inputSourceInputs, setManualInput);
  bindNumberInput(inputLevelInput, setManualInput);

  bindNumberInput(attackInput, value => {
    state.attackMs = Number(attackInput.max) - value;
    renderControls();
  });

  bindNumberInput(releaseInput, value => {
    state.releaseMs = value;
    renderControls();
  });

  invertInput.addEventListener(
    'change',
    event => {
      state.invert =
        event.target.checked;

      updateTargetPosition();
      renderControls();
      renderOutput();
    },
  );

  return {
    render,

    start: scheduleOutput,

    getCurrentOutput() {
      return toOutput(state.currentPosition);
    },
  };
}
