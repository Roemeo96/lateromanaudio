import { feedbackEnabled } from './motion.js';

function bindFilmstripDrag(strip) {
  let drag = null;
  let suppressClick = false;

  strip.addEventListener('pointerdown', event => {
    suppressClick = false;
    if (event.pointerType !== 'mouse' || event.button !== 0) return;
    drag = { id: event.pointerId, x: event.clientX, left: strip.scrollLeft };
    // Capture on the button so an ordinary click still reaches it.
    const target = event.target.closest('button') ?? strip;
    target.setPointerCapture(event.pointerId);
  });

  strip.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId) return;
    const delta = event.clientX - drag.x;
    if (!suppressClick && Math.abs(delta) < 6) return;
    suppressClick = true;
    strip.classList.add('is-dragging');
    strip.scrollLeft = drag.left - delta;
  });

  function finish(event) {
    if (drag?.id !== event.pointerId) return;
    drag = null;
    strip.classList.remove('is-dragging');
  }
  strip.addEventListener('pointerup', finish);
  strip.addEventListener('pointercancel', finish);
  strip.addEventListener('lostpointercapture', finish);
  strip.addEventListener('click', event => {
    if (!suppressClick || event.detail === 0) return;
    event.stopPropagation();
    suppressClick = false;
  }, true);
}

export function initializeDemoCarousel() {
  const carousel = document.querySelector('.demo-carousel');
  if (!carousel) return;

  const track = carousel.querySelector('.demo-carousel-track');
  const strip = carousel.querySelector('.demo-filmstrip');
  const slides = [...track.children];
  const captions = carousel.querySelectorAll('.demo-card-content');
  const thumbnails = [...strip.querySelectorAll('.demo-thumbnail')];
  const indicators = [...carousel.querySelectorAll('.demo-indicators button')];
  const previous = carousel.querySelector('.demo-carousel-previous');
  const next = carousel.querySelector('.demo-carousel-next');
  let active = 0;

  function revealThumbnail(animate) {
    const bounds = strip.getBoundingClientRect();
    const item = thumbnails[active].getBoundingClientRect();
    const delta = item.left < bounds.left + 4
      ? item.left - bounds.left - 4
      : Math.max(0, item.right - bounds.right + 4);
    if (delta) strip.scrollBy({
      left: delta,
      behavior: animate && feedbackEnabled() ? 'smooth' : 'instant',
    });
  }

  function select(index) {
    if (index < 0 || index >= slides.length) return;
    if (index !== active) slides[active].querySelector('video')?.pause();
    const focused = document.activeElement;
    const atBoundary = (focused === previous && index === 0)
      || (focused === next && index === slides.length - 1);
    if (!atBoundary && index !== active && (focused === previous || focused === next)) {
      carousel.querySelector('[role="status"]').textContent =
        "Demo " + (index + 1) + " of " + slides.length + ". " + captions[index].querySelector("h3").textContent;
    }
    active = index;

    slides.forEach((slide, i) => {
      slide.classList.toggle('is-before', i < index);
      slide.inert = i !== index;
      captions[i].inert = i !== index;
      thumbnails[i].tabIndex = i === index ? 0 : -1;
      indicators[i].tabIndex = i === index ? 0 : -1;
      thumbnails[i].setAttribute('aria-pressed', String(i === index));
      indicators[i].setAttribute('aria-pressed', String(i === index));
    });
    previous.disabled = index === 0;
    next.disabled = index === slides.length - 1;
    if (atBoundary) {
      thumbnails[index].focus({ preventScroll: true });
    }
    revealThumbnail(true);
  }

  previous.addEventListener('click', () => select(active - 1));
  next.addEventListener('click', () => select(active + 1));
  function bindSelection(button, index, group) {
    button.addEventListener('click', () => select(index));
    button.addEventListener('keydown', event => {
      const destinations = {
        ArrowLeft: index - 1, ArrowRight: index + 1,
        Home: 0, End: thumbnails.length - 1,
      };
      const target = destinations[event.key];
      if (!Number.isInteger(target)) return;
      event.preventDefault();
      if (!group[target]) return;
      group[target].focus({ preventScroll: true });
      select(target);
    });
  }

  bindFilmstripDrag(strip);
  thumbnails.forEach(bindSelection);
  indicators.forEach(bindSelection);
  select(0);
  new ResizeObserver(() => revealThumbnail(false)).observe(strip);
}
