import { createSignalHistory, historyDurationMs } from "./signal-history.js";

const clamp = value => Math.max(0, Math.min(1, value));

export function initializeDynamicsTransition(reducedMotion, history = createSignalHistory()) {
  const canvas = document.querySelector(".dynamics-transition");
  const ctx = canvas?.getContext("2d");
  if (!ctx) return;

  const style = getComputedStyle(canvas);
  const ink = style.getPropertyValue("--text");
  const accent = style.getPropertyValue("--tertiary");
  const point = { input: 0, output: 0 };
  let outputPath = new Float64Array(0);
  let frame = null;
  let visible = false;
  let interacted = false;
  let baseOutput = 0;
  let geometry = null;
  let lastChange = -Infinity;
  let currentInput = 0;
  let currentOutput = 0;
  let lastInput = 0;
  let lastOutput = 0;

  function updateState(input, output) {
    if (currentInput !== input || currentOutput !== output) {
      currentInput = input;
      currentOutput = output;
      if (reducedMotion.matches) schedule();
    }
    if (!interacted && (input > 0 || output > 0)) {
      interacted = true;
      schedule();
    }
  }

  function recordSample(input, output, time) {
    const value = Number.isFinite(input) ? input : 0;
    const position = Number.isFinite(output) ? clamp(output / 5) * 5 : lastOutput;
    history.push(time, value, position);
    if (value !== lastInput || position !== lastOutput) {
      lastInput = value;
      lastOutput = position;
      interacted = true;
      lastChange = time;
      if (!reducedMotion.matches) schedule();
    }
  }

  function draw() {
    frame = null;
    if (!visible || document.hidden) return;
    const now = performance.now();
    geometry ??= canvas.getBoundingClientRect();
    const { width, height, top } = geometry;
    if (!width || !height) return;
    const reveal = reducedMotion.matches ? 1 : clamp(1.5 - (top + height / 2) / window.innerHeight);
    const scale = Math.min(window.devicePixelRatio, 2);
    const pixelWidth = Math.round(width * scale);
    const pixelHeight = Math.round(height * scale);
    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
    }

    const start = now - historyDurationMs;
    history.expireBefore(start);
    const pixels = Math.ceil(width);
    if (outputPath.length !== pixels + 1) outputPath = new Float64Array(pixels + 1);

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
      for (let pixel = 0; pixel <= pixels; pixel++) {
        const x = Math.min(width, pixel);
        if (reducedMotion.matches) {
          point.input = currentInput;
          point.output = currentOutput;
        } else {
          history.read(start + x / width * historyDurationMs, baseOutput, point);
        }
        outputPath[pixel] = outputY(point.output);
        const y = inputY(point.input);
        if (pixel === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
    }
    ctx.strokeStyle = ink;
    ctx.globalAlpha = .55;
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.beginPath();
    ctx.setLineDash([4, 5]);
    ctx.moveTo(0, outputY(baseOutput));
    ctx.lineTo(width, outputY(baseOutput));
    ctx.strokeStyle = accent;
    ctx.globalAlpha = .8;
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
      for (let pixel = 0; pixel <= pixels; pixel++) {
        const x = Math.min(width, pixel);
        const y = outputPath[pixel];
        if (pixel === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
    }
    ctx.strokeStyle = accent;
    ctx.globalAlpha = .9;
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.restore();

    // Let the last change travel all the way off the left edge.
    if (!reducedMotion.matches && lastChange >= start) schedule();
  }

  function schedule() {
    if (visible && frame === null && !document.hidden) frame = requestAnimationFrame(draw);
  }

  function invalidateGeometry() {
    geometry = null;
    schedule();
  }

  function update() {
    window.removeEventListener("scroll", invalidateGeometry);
    if (visible && !document.hidden) {
      window.addEventListener("scroll", invalidateGeometry, { passive: true });
      invalidateGeometry();
    } else if (frame !== null) {
      cancelAnimationFrame(frame);
      frame = null;
    }
  }

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    update();
  }).observe(canvas);
  const resize = new ResizeObserver(invalidateGeometry);
  resize.observe(canvas);
  resize.observe(document.body);
  window.addEventListener("resize", invalidateGeometry);
  document.addEventListener("visibilitychange", update);
  reducedMotion.addEventListener("change", invalidateGeometry);

  return {
    updateState,
    recordSample,
    updateParameters(parameters) {
      const base = Math.max(0, Math.min(5, parameters.base));
      const next = parameters.invert ? 5 - base : base;
      if (baseOutput === next) return;
      baseOutput = next;
      schedule();
    },
  };
}
