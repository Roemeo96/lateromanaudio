const interactive = [
  'button', 'a', 'input', 'select', 'textarea', 'summary', 'label',
  'audio[controls]', 'video[controls]', '[contenteditable]:not([contenteditable="false"])',
  '[role="button"]', '[role="link"]', '[role="slider"]', '[role="switch"]',
  '[role="checkbox"]', '[role="radio"]', '[role="combobox"]', '[role="spinbutton"]',
  '[role="textbox"]', '[role="searchbox"]', '[role="menuitem"]',
  '[role="menuitemcheckbox"]', '[role="menuitemradio"]', '[role="option"]',
  '[role="tab"]', '[role="treeitem"]', '[tabindex]:not([tabindex="-1"])', '[data-no-pulse]',
].join(',');

export function bindPaperInput(section, slider, sources, setInput) {
  const manual = [...sources].find(source => source.value === 'manual');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const fullTravelMs = 500;
  let pointer = null;
  let frame = null;
  let startTime = 0;
  let startValue = 0;
  let gesture = null;

  function isExcludedTarget(target) {
    if (!(target instanceof Element)) return false;
    const excluded = target.closest(interactive);
    return Boolean(excluded && section.contains(excluded));
  }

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
    gesture = null;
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

  section.addEventListener('pointerdown', event => {
    if (event.button !== 0 || !event.isPrimary || gesture !== null) return;
    gesture = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      excluded: isExcludedTarget(event.target),
    };
    if (gesture.excluded || pointer !== null || reduced.matches || !manual?.checked || slider.disabled) return;
    changeDirection(event.pointerId);
  }, { passive: true });

  window.addEventListener('pointermove', event => {
    if (gesture?.id !== event.pointerId) return;
    if (Math.hypot(event.clientX - gesture.x, event.clientY - gesture.y) <= 6) return;
    gesture.moved = true;
    if (pointer === event.pointerId) reset();
  }, { passive: true, capture: true });

  window.addEventListener('pointerup', event => {
    if (gesture?.id !== event.pointerId) return;
    const endedInsideSection = event.target instanceof Node && section.contains(event.target);
    const shouldCancel = gesture.excluded || gesture.moved || isExcludedTarget(event.target) || !endedInsideSection;
    if (shouldCancel) {
      if (pointer === event.pointerId) reset();
      else gesture = null;
      return;
    }
    release(event);
    gesture = null;
  }, true);

  window.addEventListener('pointercancel', event => {
    if (gesture?.id !== event.pointerId) return;
    if (pointer === event.pointerId) reset();
    else gesture = null;
  }, true);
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
