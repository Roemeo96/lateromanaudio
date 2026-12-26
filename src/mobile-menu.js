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

  const sections = [...navigation.querySelectorAll('a[href^="#"]:not(.sticky-purchase)')]
    .map(link => ({ link, target: document.getElementById(link.hash.slice(1)) }))
    .filter(({ target }) => target);
  const purchase = document.getElementById('pedal');
  let current;

  function updateCurrentSection() {
    if (purchase) {
      document.body.classList.toggle('past-purchase', purchase.getBoundingClientRect().bottom <= 0);
    }
    // Match the native anchor offset, including the taller mobile header.
    const offset = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) + 2;
    // On tall screens the last section cannot reach the header offset.
    const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1;
    const section = atEnd ? sections.at(-1)
      : sections.findLast(({ target }) => target.getBoundingClientRect().top <= offset);
    // The photo divider has no corresponding navigation link.
    const bounded = section?.target.id === 'demos' || section?.target.id === 'pedal';
    const next = bounded && section.target.getBoundingClientRect().bottom <= offset
      ? undefined
      : section?.link;
    if (next === current) return;
    current?.removeAttribute('aria-current');
    next?.setAttribute('aria-current', 'location');
    current = next;
  }

  window.addEventListener('scroll', updateCurrentSection, { passive: true });
  window.addEventListener('resize', updateCurrentSection);
  if (purchase) new ResizeObserver(updateCurrentSection).observe(document.body);
  updateCurrentSection();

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
