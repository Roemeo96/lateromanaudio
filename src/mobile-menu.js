export function initializeMobileMenu() {
  const header =
    document.querySelector(
      '.site-header',
    );

  const toggle =
    header?.querySelector(
      '.site-header-menu-toggle',
    );

  const navigation =
    header?.querySelector(
      '#site-header-navigation',
    );

  if (
    !header
    || !toggle
    || !navigation
  ) {
    return;
  }

  const openLabel = toggle.getAttribute('aria-label');
  const closeLabel = toggle.dataset.labelClose;

  header.classList.add(
    'has-mobile-menu',
  );

  toggle.hidden = false;

  function setMenuOpen(isOpen) {
    header.classList.toggle(
      'is-menu-open',
      isOpen,
    );

    toggle.setAttribute(
      'aria-expanded',
      String(isOpen),
    );

    toggle.setAttribute(
      'aria-label',
      isOpen
        ? closeLabel
        : openLabel,
    );
  }

  setMenuOpen(false);

  document.addEventListener('focusin', event => {
    if (!header.contains(event.target) && header.classList.contains('is-menu-open')) {
      setMenuOpen(false);
    }
  });

  const sections = [...navigation.querySelectorAll('a[href^="#"]:not(.sticky-purchase)')]
    .map(link => ({ link, target: document.getElementById(link.hash.slice(1)) }))
    .filter(({ target }) => target);
  const purchase = sections.find(({ target }) => target.id === 'pedal');
  let current;
  let padding, end, pending, pastPurchase;

  function updateCurrentSection() {
    pending = 0;
    const y = window.scrollY;
    const offset = y + padding;
    // On tall screens the last section cannot reach the header offset.
    const section = y >= end ? sections.at(-1)
      : sections.findLast(item => item.top <= offset);
    // The photo divider has no corresponding navigation link.
    const bounded = section?.target.id === 'demos' || section?.target.id === 'pedal';
    const next = bounded && section.bottom <= offset
      ? undefined
      : section?.link;
    if (purchase && pastPurchase !== (y >= purchase.bottom)) {
      pastPurchase = y >= purchase.bottom;
      document.body.classList.toggle('past-purchase', pastPurchase);
    }
    if (next === current) return;
    current?.removeAttribute('aria-current');
    next?.setAttribute('aria-current', 'location');
    current = next;
  }

  function measure() {
    const y = window.scrollY;
    const root = document.documentElement;
    padding = parseFloat(getComputedStyle(root).scrollPaddingTop) + 2;
    end = root.scrollHeight - window.innerHeight - 1;
    for (const item of sections) {
      const rect = item.target.getBoundingClientRect();
      item.top = rect.top + y;
      item.bottom = rect.bottom + y;
    }
    if (pending) cancelAnimationFrame(pending);
    updateCurrentSection();
  }
  if (sections.length) {
    const resize = new ResizeObserver(measure);
    // Adjacent sections may trade height without changing the document height.
    for (const element of document.querySelectorAll('body, main > *, .hero-window, .site-header')) {
      resize.observe(element);
    }
    for (const { target } of sections) resize.observe(target);
    window.addEventListener('scroll', () => {
      if (!pending) pending = requestAnimationFrame(updateCurrentSection);
    }, { passive: true });
    window.addEventListener('resize', measure);
    // The first ResizeObserver delivery measures before paint, after layout.
  }

  toggle.addEventListener(
    'click',
    () => {
      const isOpen =
        toggle.getAttribute(
          'aria-expanded',
        ) === 'true';

      setMenuOpen(!isOpen);
    },
  );

  // Close before the deferred checkout loader intercepts the first cart click.
  window.addEventListener(
    'click',
    event => {
      if (!navigation.contains(event.target) || !event.target.closest('a, button')) return;
      if (header.classList.contains('is-menu-open') && event.target.closest('button')) {
        toggle.focus();
      }
      setMenuOpen(false);
    },
    { capture: true },
  );

  document.addEventListener(
    'keydown',
    event => {
      if (
        event.key !== 'Escape'
      ) {
        return;
      }

      if (header.classList.contains('is-menu-open')) {
        setMenuOpen(false);
        toggle.focus();
      }
    },
  );

  const mobileBreakpoint =
    window.matchMedia(
      '(max-width: 900px)',
    );

  mobileBreakpoint.addEventListener(
    'change',
    event => {
      if (!event.matches) {
        setMenuOpen(false);
      }
    },
  );
}
