// Match only the exposed layout surface, never an ancestor of the click target.
const paper = [
  '#main-content', '.instrument-chapter', '#simulation', '#simulation .content-section', '#features', '.final-buy',
  '#main-content > section:not(#pedal-simulation)',
  '.landing-details', '.landing-copy', '.landing-slogan',
  '.pedal-showcase-content', '.weltgeist-model-inner',
  '.section-content', '.features-copy', '.demo-content',
].join(', ');

export function bindPaperInput(slider, sources, setInput) {
  const manual = [...sources].find(source => source.value === 'manual');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const fullTravelMs = 500;
  let pointer = null;
  let frame = null;
  let startTime = 0;
  let startValue = 0;

  function valueAt(now) {
    const distance = Math.max(0, now - startTime) / fullTravelMs;
    return pointer === null
      ? Math.max(0, startValue - distance)
      : Math.min(1, startValue + distance);
  }

  function animate(now) {
    const value = valueAt(now);
    setInput(value);
    const target = pointer === null ? 0 : 1;
    frame = value === target ? null : requestAnimationFrame(animate);
  }

  function changeDirection(nextPointer) {
    const now = performance.now();
    // Sample the outgoing ramp between frames, before changing direction.
    startValue = frame === null ? slider.valueAsNumber : valueAt(now);
    startTime = now;
    pointer = nextPointer;
    if (frame === null) frame = requestAnimationFrame(animate);
  }

  function stop() {
    if (frame !== null) cancelAnimationFrame(frame);
    frame = null;
    pointer = null;
  }

  function reset() {
    if (pointer === null && frame === null) return;
    stop();
    setInput(0);
  }

  function release(event) {
    if (pointer === null || event.pointerId !== pointer) return;
    changeDirection(null);
  }

  window.addEventListener('pointerdown', event => {
    if (event.button !== 0 || !event.isPrimary || pointer !== null ||
        reduced.matches || !manual?.checked || slider.disabled ||
        !event.target.matches(paper)) return;
    changeDirection(event.pointerId);
  }, { passive: true });

  window.addEventListener('pointerup', release, true);
  window.addEventListener('pointercancel', release, true);
  document.documentElement.addEventListener('pointerleave', release);
  window.addEventListener('blur', reset);
  window.addEventListener('pagehide', reset);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) reset();
  });
  reduced.addEventListener('change', reset);

  // Give the controls priority, including while microphone permission is pending.
  slider.addEventListener('pointerdown', stop);
  slider.addEventListener('input', stop);
  for (const source of sources) source.addEventListener('change', reset, true);
}
