import { processingStepMs } from './pedal-model.js';

export const historyDurationMs = 8000;
// Both endpoints of the visible time interval can be present.
export const historyCapacity = historyDurationMs / processingStepMs + 1;

// Logical indices are chronological. Only physical storage wraps.
function createTimeline() {
  const times = new Float64Array(historyCapacity);
  let first = 0;
  let end = 0;

  function lowerBound(time, skipEqual = false) {
    let lo = first;
    let hi = end;
    while (lo < hi) {
      const mid = Math.floor((lo + hi) / 2);
      const stamp = times[mid % historyCapacity];
      if (stamp < time || (skipEqual && stamp === time)) lo = mid + 1;
      else hi = mid;
    }
    return lo;
  }

  function expireBefore(time) {
    // Keep the last value for the horizontal tail after the signal stops.
    if (end - first > 1 && times[first % historyCapacity] < time) {
      first = Math.min(end - 1, lowerBound(time));
    }
  }

  function append(time) {
    const slot = end % historyCapacity;
    times[slot] = time;
    end++;
    if (end - first > historyCapacity) first++;
    expireBefore(time - historyDurationMs);
    return slot;
  }

  return {
    times, append, lowerBound, expireBefore,
    get first() { return first; },
    get end() { return end; },
  };
}

// Manual changes are discrete events, never interpolated like a waveform.
export function createManualLevels() {
  const timeline = createTimeline();
  const levels = new Float64Array(historyCapacity);
  return {
    set(time, level) {
      levels[timeline.append(time)] = level;
    },
    at(time) {
      let i = timeline.end - 1;
      if (i >= timeline.first && timeline.times[i % historyCapacity] > time) {
        i = timeline.lowerBound(time, true) - 1;
      }
      return i < timeline.first ? 0 : levels[i % historyCapacity];
    },
  };
}

export function createSignalHistory() {
  const timeline = createTimeline();
  const { times } = timeline;
  const inputs = new Float64Array(historyCapacity);
  const outputs = new Float64Array(historyCapacity);

  function push(time, input, output) {
    const slot = timeline.append(time);
    inputs[slot] = input;
    outputs[slot] = output;
  }

  // Read both channels with one interpolation, reusing the caller's point.
  function read(time, base, point) {
    const { first, end } = timeline;
    const start = times[first % historyCapacity];
    if (first === end || time <= start) {
      point.input = 0;
      point.output = base;
      return;
    }
    const last = (end - 1) % historyCapacity;
    if (time > times[last]) {
      point.input = inputs[last];
      point.output = outputs[last];
      return;
    }

    // Regular 0.5 ms samples have a direct index. Check it because pauses
    // and restarts can introduce gaps or a different fractional origin.
    let right = first + Math.ceil((time - start) / processingStepMs);
    if (right >= end || times[right % historyCapacity] < time ||
        times[(right - 1) % historyCapacity] >= time) {
      right = timeline.lowerBound(time);
    }
    const a = (right - 1) % historyCapacity;
    const b = right % historyCapacity;
    const fraction = (time - times[a]) / (times[b] - times[a]);
    point.input = inputs[a] + (inputs[b] - inputs[a]) * fraction;
    point.output = outputs[a] + (outputs[b] - outputs[a]) * fraction;
  }

  return {
    push, read, expireBefore: timeline.expireBefore,
    get length() { return timeline.end - timeline.first; },
    get byteLength() { return times.byteLength + inputs.byteLength + outputs.byteLength; },
  };
}
