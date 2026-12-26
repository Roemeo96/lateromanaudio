const clamp = value => Math.max(0, Math.min(1, value));
const smooth = t => t * t * (3 - 2 * t);

// Four plucked notes with different strengths and release times.
function makeSignal() {
  const notes = [[.09, .65, .075], [.29, 1, .12], [.54, .52, .065], [.68, .84, .09]];
  return Array.from({ length: 1601 }, (_, i) => {
    const x = i / 1600;
    let level = 0;
    for (const [start, strength, release] of notes) {
      const age = x - start;
      if (age <= 0) continue;
      const attack = smooth(clamp(age / .042));
      const decay = Math.max(0, age - .042);
      level += strength * attack * Math.exp(-decay * decay / ((decay + .012) * release));
    }
    level *= smooth(clamp((.96 - x) / .16));
    const phase = 2 * Math.PI * (72 * x + .24 * Math.sin(17 * x));
    const wave = .82 * Math.sin(phase) + .18 * Math.sin(2 * phase + .6);
    return { x, signal: .5 - .42 * level * wave, envelope: .5 - .42 * level };
  });
}

export function initializeDynamicsTransition(reducedMotion) {
  const canvas = document.querySelector('.dynamics-transition');
  const ctx = canvas?.getContext('2d');
  if (!ctx) return;

  const samples = makeSignal();
  const style = getComputedStyle(canvas);
  const ink = style.getPropertyValue('--text');
  const accent = style.getPropertyValue('--tertiary');
  let frame = 0;
  let previous = -1;
  let previousInputLevel = -1;
  let visible = false;
  let inputLevel = 0;

  function draw() {
    frame = 0;
    const { top, width, height } = canvas.getBoundingClientRect();
    const center = top + height / 2;
    const travel = clamp(1 - center / window.innerHeight);
    // Keep the early onset, but leave the last notes oscillating until late in the pass.
    const progress = reducedMotion.matches ? 1 : travel - travel * travel * (1 - travel);
    const scale = Math.min(window.devicePixelRatio, 2);
    const w = Math.round(width * scale);
    const h = Math.round(height * scale);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    } else if (previous === progress && previousInputLevel === inputLevel) return;
    previous = progress;
    previousInputLevel = inputLevel;

    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.lineJoin = 'round';
    const amplitude = 1 + inputLevel / 3;
    const fitY = value => clamp(.08 + (.5 + (value - .5) * amplitude) * .84);
    // Keep the signal and its envelope moving together as input rises.
    ctx.beginPath();
    for (const { x, signal } of samples) ctx.lineTo(x * width, fitY(signal) * height);
    ctx.strokeStyle = ink;
    ctx.globalAlpha = .34;
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.beginPath();
    for (const { x, signal, envelope } of samples) {
      // Start at the first note and finish at the end of the last release.
      const mix = smooth(clamp((.09 + progress * 1.05 - x) / .18));
      const y = signal + mix * (envelope - signal);
      ctx.lineTo(x * width, fitY(y) * height);
    }
    ctx.strokeStyle = accent;
    ctx.globalAlpha = .9;
    ctx.lineWidth = 1.35 + progress * 1.25;
    ctx.stroke();
  }

  function schedule() {
    if (visible && !frame) frame = requestAnimationFrame(draw);
  }

  function update() {
    window.removeEventListener('scroll', schedule);
    if (visible && !reducedMotion.matches) {
      window.addEventListener('scroll', schedule, { passive: true });
    }
    schedule();
  }

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    update();
  }).observe(canvas);
  new ResizeObserver(schedule).observe(canvas);
  window.addEventListener('resize', schedule);
  reducedMotion.addEventListener('change', update);

  return value => {
    const next = clamp(Number(value) || 0);
    if (next === inputLevel) return;
    inputLevel = next;
    schedule();
  };
}
