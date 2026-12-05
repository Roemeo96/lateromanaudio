export function createLiveAudioInput({
  onInput,
}) {
  if (typeof onInput !== 'function') {
    throw new TypeError(
      'createLiveAudioInput requires an onInput callback.',
    );
  }

  let liveAudioStream = null;
  let liveAudioContext = null;
  let liveAudioSource = null;
  let liveAudioAnalyser = null;
  let liveAudioSamples = null;
  let liveAudioAnimationFrame = null;

  let smoothedLiveInput = 0;
  let previousAudioFrameTime = null;

  function normalizeLiveAudioLevel(rms) {
    const minimumDb = -40;
    const maximumDb = -18;

    const safeRms =
      Math.max(
        rms,
        0.000001,
      );

    const db =
      20 * Math.log10(
        safeRms,
      );

    const normalized =
      (
        db
        - minimumDb
      )
      / (
        maximumDb
        - minimumDb
      );

    return Math.min(1, Math.max(0, normalized));
  }

  function smoothLiveAudioLevel(
    target,
    frameTime,
  ) {
    if (previousAudioFrameTime === null) {
      previousAudioFrameTime = frameTime;
      smoothedLiveInput = target;

      return target;
    }

    const elapsedMs = Math.min(
      frameTime - previousAudioFrameTime,
      50,
    );

    previousAudioFrameTime = frameTime;

    const smoothingMs =
      target > smoothedLiveInput
        ? 100
        : 300;

    const alpha =
      1 - Math.exp(
        -elapsedMs / smoothingMs,
      );

    smoothedLiveInput +=
      (target - smoothedLiveInput)
      * alpha;

    return smoothedLiveInput;
  }

  function measureLiveAudioLevel(frameTime) {
    liveAudioAnimationFrame = null;
    if (
      document.hidden
      || !liveAudioAnalyser
      || !liveAudioSamples
    ) {
      return;
    }

    liveAudioAnalyser.getFloatTimeDomainData(
      liveAudioSamples,
    );

    let sumOfSquares = 0;

    for (
      let index = 0;
      index < liveAudioSamples.length;
      index += 1
    ) {
      const sample =
        liveAudioSamples[index];

      sumOfSquares +=
        sample * sample;
    }

    const rms =
      Math.sqrt(
        sumOfSquares
        / liveAudioSamples.length,
      );

    const normalized = normalizeLiveAudioLevel(rms);
    const smoothedInput =
      smoothLiveAudioLevel(
        normalized,
        frameTime,
      );

    onInput(smoothedInput);

    liveAudioAnimationFrame =
      requestAnimationFrame(
        measureLiveAudioLevel,
      );
  }

  function cancelMeasurement() {
    if (liveAudioAnimationFrame !== null) {
      cancelAnimationFrame(liveAudioAnimationFrame);
      liveAudioAnimationFrame = null;
    }
  }

  let visibilityOperation = Promise.resolve();

  function updateVisibility() {
    visibilityOperation = visibilityOperation.then(applyVisibility);
    return visibilityOperation;
  }

  async function applyVisibility() {
    const context = liveAudioContext;
    if (!context) return;

    try {
      if (document.hidden) {
        cancelMeasurement();
        previousAudioFrameTime = null;
        if (context.state === 'running') await context.suspend();
      } else {
        if (context.state === 'suspended') await context.resume();
        if (context === liveAudioContext && !document.hidden && liveAudioAnimationFrame === null) {
          liveAudioAnimationFrame = requestAnimationFrame(measureLiveAudioLevel);
        }
      }
    } catch (error) {
      if (context === liveAudioContext) console.error('Audio visibility update failed:', error);
    }
  }

  async function start() {
    if (
      !navigator.mediaDevices
      || !navigator.mediaDevices.getUserMedia
    ) {
      throw new Error(
        'Audio input is not supported by this browser.',
      );
    }

    liveAudioStream =
      await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });

    try {
      liveAudioContext = new AudioContext();
      if (!document.hidden && liveAudioContext.state === 'suspended') {
        await liveAudioContext.resume();
      }

      liveAudioSource = liveAudioContext.createMediaStreamSource(liveAudioStream);
      liveAudioAnalyser = liveAudioContext.createAnalyser();
      liveAudioAnalyser.fftSize = 2048;
      liveAudioSamples = new Float32Array(liveAudioAnalyser.fftSize);
      liveAudioSource.connect(liveAudioAnalyser);

      document.addEventListener('visibilitychange', updateVisibility);
      await updateVisibility();
    } catch (error) {
      await stop().catch(cleanupError => console.error('Audio cleanup failed:', cleanupError));
      throw error;
    }
  }

  async function stop() {
    smoothedLiveInput = 0;
    previousAudioFrameTime = null;

    document.removeEventListener('visibilitychange', updateVisibility);
    cancelMeasurement();

    if (liveAudioSource) {
      liveAudioSource.disconnect();

      liveAudioSource =
        null;
    }

    liveAudioAnalyser =
      null;

    liveAudioSamples =
      null;

    const stream = liveAudioStream;
    const context = liveAudioContext;
    liveAudioStream = null;
    liveAudioContext = null;
    stream?.getTracks().forEach(track => track.stop());
    if (context && context.state !== 'closed') await context.close();
  }

  return {
    start,
    stop,
  };
}