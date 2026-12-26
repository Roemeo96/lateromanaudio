const clamp = value => Math.max(0, Math.min(1, value));
const historyDurationMs = 8000;

export function initializeDynamicsTransition(reducedMotion) {
  const canvas = document.querySelector(".dynamics-transition");
  const ctx = canvas?.getContext("2d");
  if (!ctx) return;

  const style = getComputedStyle(canvas);
  const ink = style.getPropertyValue("--text");
  const accent = style.getPropertyValue("--tertiary");
  const history = [];
  let frame = 0;
  let visible = false;
  let interacted = false;
  let latest = { input: 0, output: 0 };
  let baseOutput = 0;
  let reveal = 0;

  function updateState(input, output) {
    if (Number.isFinite(input)) latest.input = clamp(input);
    if (Number.isFinite(output)) latest.output = clamp(output / 5) * 5;
    interacted ||= latest.input > 0 || latest.output > 0;
    schedule();
  }

  function recordSample(input, output, time = performance.now()) {
    const sample = {
      time,
      input: Number.isFinite(input) ? input : 0,
      output: Number.isFinite(output) ? clamp(output / 5) * 5 : latest.output,
    };
    history.push(sample);
    latest.input = clamp(Math.abs(sample.input));
    latest.output = sample.output;
    interacted ||= sample.input !== 0 || sample.output > 0;
    schedule();
  }

  function sampleAt(time, key) {
    if (history.length === 0) return key === "output" ? baseOutput : 0;
    let low = 0;
    let high = history.length;
    while (low < high) {
      const middle = (low + high) >>> 1;
      if (history[middle].time < time) low = middle + 1;
      else high = middle;
    }
    if (low === 0) return key === "output" ? baseOutput : 0;
    const before = history[low - 1];
    const after = history[low];
    if (!after) return before[key];
    const span = after.time - before.time;
    if (span <= 0) return after[key];
    const fraction = clamp((time - before.time) / span);
    return before[key] + (after[key] - before[key]) * fraction;
  }

  function draw() {
    frame = 0;
    const now = performance.now();
    const { width, height, top } = canvas.getBoundingClientRect();
    reveal = clamp(1.5 - (top + height / 2) / window.innerHeight);
    const scale = Math.min(window.devicePixelRatio, 2);
    const pixelWidth = Math.round(width * scale);
    const pixelHeight = Math.round(height * scale);
    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
    }

    while (history.length > 1 && history[0].time < now - historyDurationMs) history.shift();

    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.lineJoin = "round";
    const inputY = value => height / 2 - value * .42 * height;
    const headroom = 18;
    const outputY = value => height / 2 - value / 5 * (height / 2 - headroom);

    ctx.beginPath();
    if (!interacted) {
      ctx.moveTo(0, height / 2);
      ctx.lineTo(width, height / 2);
    } else {
      const start = now - historyDurationMs;
      for (let pixel = 0; pixel <= Math.ceil(width); pixel++) {
        const x = Math.min(width, pixel);
        const time = start + x / width * historyDurationMs;
        const y = inputY(sampleAt(time, "input"));
        if (pixel === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
    }
    ctx.strokeStyle = ink;
    ctx.globalAlpha = .34;
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.beginPath();
    ctx.setLineDash([4, 5]);
    ctx.moveTo(0, outputY(baseOutput));
    ctx.lineTo(width, outputY(baseOutput));
    ctx.strokeStyle = accent;
    ctx.globalAlpha = .35;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, width * reveal, height);
    ctx.clip();
    ctx.beginPath();
    if (!interacted) {
      ctx.moveTo(0, outputY(0));
      ctx.lineTo(width, outputY(0));
    } else {
      const start = now - historyDurationMs;
      for (let pixel = 0; pixel <= Math.ceil(width); pixel++) {
        const x = Math.min(width, pixel);
        const time = start + x / width * historyDurationMs;
        const y = outputY(sampleAt(time, "output"));
        if (pixel === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
    }
    ctx.strokeStyle = accent;
    ctx.globalAlpha = .9;
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.restore();

    if (visible) frame = requestAnimationFrame(draw);
  }

  function schedule() {
    if (visible && !frame) frame = requestAnimationFrame(draw);
  }

  function update() {
    window.removeEventListener("scroll", schedule);
    if (visible) window.addEventListener("scroll", schedule, { passive: true });
    schedule();
  }

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    update();
  }).observe(canvas);
  new ResizeObserver(schedule).observe(canvas);
  window.addEventListener("resize", schedule);
  reducedMotion.addEventListener("change", update);

  return {
    updateState,
    recordSample,
    updateParameters(parameters) {
      baseOutput = Math.max(0, Math.min(5, parameters.base));
      if (parameters.invert) baseOutput = 5 - baseOutput;
      schedule();
    },
  };
}
