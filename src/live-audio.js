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

  function scheduleMeasurement(context) {
    liveAudioAnimationFrame = requestAnimationFrame(() => {
      if (context === liveAudioContext) measureLiveAudioLevel(context);
    });
  }

  function measureLiveAudioLevel(context) {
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

    onInput(normalizeLiveAudioLevel(rms), liveAudioSamples, context.sampleRate, rms);
    if (context === liveAudioContext) scheduleMeasurement(context);
  }

  function cancelMeasurement() {
    if (liveAudioAnimationFrame !== null) {
      const frame = liveAudioAnimationFrame;
      liveAudioAnimationFrame = null;
      cancelAnimationFrame(frame);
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
        if (context.state === 'running') await context.suspend();
      } else {
        if (context.state === 'suspended') await context.resume();
        if (context === liveAudioContext && !document.hidden && liveAudioAnimationFrame === null) {
          scheduleMeasurement(context);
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
    // Invalidate queued callbacks before releasing any browser resources.
    const stream = liveAudioStream;
    const context = liveAudioContext;
    const source = liveAudioSource;
    const analyser = liveAudioAnalyser;
    liveAudioStream = null;
    liveAudioContext = null;
    liveAudioSource = null;
    liveAudioAnalyser = null;
    liveAudioSamples = null;

    function release(action) {
      try {
        return action();
      } catch (error) {
        console.error('Audio cleanup failed:', error);
      }
    }

    release(() => document.removeEventListener('visibilitychange', updateVisibility));
    release(cancelMeasurement);
    const tracks = release(() => stream?.getTracks()) ?? [];
    for (const track of tracks) release(() => track.stop());
    release(() => source?.disconnect());
    release(() => analyser?.disconnect());
    try {
      if (context && context.state !== 'closed') await context.close();
    } catch (error) {
      console.error('Audio cleanup failed:', error);
    }
  }

  return {
    start,
    stop,
  };
}
