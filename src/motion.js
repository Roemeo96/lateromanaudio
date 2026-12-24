// Independent switches for the landing page.
const motion = {
  intro: true,
  imageReveal: true,
  frameDrawing: true,
  parallax: true,
  feedback: true,
};

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

export function feedbackEnabled() {
  return motion.feedback && matchMedia('(prefers-reduced-motion: no-preference)').matches;
}

function introduceLogo() {
  const hero = document.querySelector('.landing-composition');
  const photo = hero?.querySelector('.landing-photo');
  const logo = hero?.querySelector('.landing-logo');
  if (!photo || !logo || !('IntersectionObserver' in window)) return;

  const key = 'lra:logo-intro:v3';
  const preview = import.meta.env.DEV && new URLSearchParams(location.search).get('intro') === '1';
  try {
    if (!preview && sessionStorage.getItem(key)) return;
  } catch {
    if (!preview) return;
  }

  // Start before the first paint at the top of the page. For restored
  // scroll positions and deep links, wait until the logo comes into view.
  let visible = window.scrollY === 0 && !location.hash;
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.intersectionRatio >= 0.9;
    startWhenVisible();
  }, { threshold: 0.9 });

  function startWhenVisible() {
    if (!visible || document.hidden) return;
    observer.disconnect();
    document.removeEventListener('visibilitychange', startWhenVisible);
    if (reducedMotion.matches) return;

    const controller = new AbortController();
    const options = { signal: controller.signal };
    const timeout = window.setTimeout(finish, 2600);
    const overlay = document.createElement('div');
    overlay.className = 'hero-transition';
    overlay.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < 3; i++) {
      overlay.append(document.createElement('span'));
    }
    hero.querySelector('.hero-window').append(overlay);

    function finish() {
      controller.abort();
      window.clearTimeout(timeout);
      overlay.remove();
      hero.classList.remove('logo-intro');
      if (preview || document.hidden) return;
      try {
        sessionStorage.setItem(key, '1');
      } catch {
        // Storage can become unavailable after the initial check.
      }
    }

    overlay.lastElementChild.addEventListener('animationend', finish, options);
    window.addEventListener('keydown', event => {
      if (event.key === 'Escape') finish();
    }, options);
    window.addEventListener('pointerdown', finish, options);
    reducedMotion.addEventListener('change', finish, options);
    hero.classList.add('logo-intro');
  }

  if (visible && !document.hidden) {
    startWhenVisible();
  } else {
    document.addEventListener('visibilitychange', startWhenVisible);
    observer.observe(logo);
  }
}

function revealOnEntry(selector, effect) {
  if (!('IntersectionObserver' in window) || reducedMotion.matches) return;

  const targets = document.querySelectorAll(selector);
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.intersectionRatio < 0.1) continue;
      observer.unobserve(entry.target);
      entry.target.classList.remove('motion-pending');
    }
  }, { threshold: 0.1 });

  for (const target of targets) {
    target.classList.add(effect, 'motion-pending');
    observer.observe(target);
  }

  reducedMotion.addEventListener('change', () => {
    observer.disconnect();
    for (const target of targets) target.classList.remove(effect, 'motion-pending');
  }, { once: true });
}

function initializeParallax() {
  if (!('IntersectionObserver' in window)) return;

  const strong = import.meta.env.DEV && new URLSearchParams(location.search).get('parallax') === 'strong';
  const desktop = matchMedia('(min-width: 901px) and (prefers-reduced-motion: no-preference)');
  const frames = document.querySelectorAll(
    '.hero-window, #why-weltgeist .photo-frame, #features .photo-frame, .panorama-window',
  );
  const visible = new Map();
  let paused = false;
  let compare;
  let pending = 0;
  let dirty = false;

  function paint() {
    pending = 0;
    const y = window.scrollY;
    if (dirty) {
      // Read geometry together only on entry or layout changes, never per scroll.
      for (const [frame, item] of visible) {
        const { top, height } = frame.getBoundingClientRect();
        const viewport = window.innerHeight;
        const travel = strong ? 180 : item.travel;
        if (item.hero) {
          item.offset = scroll => Math.min(travel, Math.max(0, scroll - top - y) * 0.4);
        } else if (item.panorama) {
          const bottom = top + y + height - viewport;
          const rate = Math.min(0.9, travel / (height * 0.8));
          item.offset = scroll => -Math.min(travel, Math.max(0, bottom - scroll) * rate);
        } else {
          const center = top + y + (height - viewport) / 2;
          const rate = strong ? 0.45 : 0.105;
          const limit = travel / 2;
          item.offset = scroll => Math.max(-limit, Math.min(limit, (scroll - center) * rate));
          // Only the displacement while the full frame is visible needs extra pixels.
          item.bleed = Math.ceil(Math.min(limit, Math.max(0, viewport - height) * rate / 2)) + 2;
        }
      }
    }
    for (const item of visible.values()) {
      if (dirty && item.bleed) item.plane.style.setProperty('--bleed', -item.bleed + 'px');
      item.plane.style.transform = 'translate3d(0,' + item.offset(y) + 'px,0)';
    }
    dirty = false;
  }

  function schedule() {
    if (visible.size && !pending) pending = requestAnimationFrame(paint);
  }
  function measure() {
    dirty = true;
    schedule();
  }

  const observer = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (!desktop.matches) continue;
      target.classList.toggle('photo-in-view', isIntersecting);
      if (!isIntersecting) {
        visible.delete(target);
        continue;
      }
      let plane = target.querySelector('.photo-plane');
      if (!plane) {
        const image = target.querySelector('img');
        plane = document.createElement('div');
        plane.className = 'photo-plane';
        image.before(plane);
        plane.append(image);
      }
      const hero = target.matches('.hero-window');
      const panorama = target.matches('.panorama-window');
      visible.set(target, { plane, hero, panorama, travel: hero ? 100 : panorama ? 50 : 40 });
    }
    measure();
  });

  const resize = new ResizeObserver(measure);
  function update() {
    observer.disconnect();
    resize.disconnect();
    visible.clear();
    window.removeEventListener('scroll', schedule);
    window.removeEventListener('resize', measure);
    const active = desktop.matches && !paused;
    if (compare) {
      compare.textContent = !desktop.matches
        ? (matchMedia('(prefers-reduced-motion: reduce)').matches ? 'Reduced Motion aktiv' : 'Parallax erst ab 901 px')
        : (paused ? 'Parallax einschalten' : 'Parallax ausschalten');
      compare.disabled = !desktop.matches;
    }
    for (const frame of frames) {
      frame.classList.remove('photo-in-view');
      frame.querySelector('.photo-plane')?.removeAttribute('style');
      if (active) observer.observe(frame);
    }
    if (active) {
      resize.observe(document.body);
      window.addEventListener('scroll', schedule, { passive: true });
      window.addEventListener('resize', measure);
    }
  }
  if (import.meta.env.DEV && strong && new URLSearchParams(location.search).get('compare') === '1') {
    compare = document.createElement('button');
    compare.type = 'button';
    compare.style.cssText = 'position:fixed;bottom:1rem;right:1rem;z-index:20;padding:.75rem;background:var(--background);color:var(--text);border:1px solid currentColor';
    compare.onclick = () => {
      paused = !paused;
      update();
    };
    document.body.append(compare);
  }
  desktop.addEventListener('change', update);
  update();
}

export function initializeMotion() {
  if (motion.feedback) document.body.classList.add('motion-feedback');
  if (motion.intro && !reducedMotion.matches) introduceLogo();
  if (motion.imageReveal) revealOnEntry('#why-weltgeist .photo-frame, #features .photo-frame', 'image-reveal');
  if (motion.frameDrawing) revealOnEntry('.model-frame, .demo-media-frame', 'draw-corners');
  if (motion.parallax) initializeParallax();
}
