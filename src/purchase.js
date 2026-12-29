import { feedbackEnabled } from "./motion.js";

function initializePedalGallery() {
  const image = document.querySelector(".pedal-showcase-image");
  const buttons = document.querySelectorAll(".pedal-thumbnails button");

  if (!image) return;

  const lightbox = document.querySelector(".pedal-lightbox");
  const lightboxImage = lightbox?.querySelector(".lightbox-image");
  let activeIndex = 0;
  const items = [...buttons].map(button => button.querySelector("img"));

  function show(index) {
    activeIndex = (index + items.length) % items.length;
    lightboxImage.src = items[activeIndex].src;
    lightboxImage.alt = items[activeIndex].alt;
    lightbox.querySelector('[role="status"]').textContent =
      `Photo ${activeIndex + 1} of ${items.length}. ${lightboxImage.alt}`;
  }

  function close() { lightbox.close(); }
  lightbox?.querySelector(".lightbox-close").addEventListener("click", close);
  lightbox?.querySelector(".lightbox-previous").addEventListener("click", () => show(activeIndex - 1));
  lightbox?.querySelector(".lightbox-next").addEventListener("click", () => show(activeIndex + 1));
  image.parentElement.addEventListener("click", () => {
    activeIndex = [...buttons].findIndex(button => button.getAttribute("aria-pressed") === "true");
    image.parentElement.focus({ preventScroll: true });
    lightbox.showModal();
    show(activeIndex);
  });
  lightbox?.addEventListener("click", event => { if (event.target === lightbox) close(); });
  document.addEventListener("keydown", event => {
    if (!lightbox?.open) return;
    if (event.key === "ArrowRight") show(activeIndex + 1);
    if (event.key === "ArrowLeft") show(activeIndex - 1);
  });
  let touchStart;
  lightboxImage?.addEventListener("touchstart", e => { touchStart = e.touches.length === 1 ? e.touches[0] : null; }, { passive: true });
  lightboxImage?.addEventListener("touchend", e => {
    if (!touchStart) return;
    const dx = e.changedTouches[0].clientX - touchStart.clientX;
    const dy = e.changedTouches[0].clientY - touchStart.clientY;
    touchStart = null;
    if (Math.abs(dx) > Math.max(40, Math.abs(dy))) show(activeIndex + (dx < 0 ? 1 : -1));
  }, { passive: true });

  for (const button of buttons) {
    button.addEventListener("click", () => {
      const thumbnail = button.querySelector("img");
      activeIndex = [...buttons].indexOf(button);
      image.parentElement.querySelector(".gallery-outgoing")?.remove();
      if (feedbackEnabled() && image.src !== thumbnail.src && image.complete && image.naturalWidth) {
        const previous = image.cloneNode();
        previous.alt = "";
        previous.classList.add("gallery-outgoing");
        image.after(previous);
        const cleanup = window.setTimeout(() => previous.remove(), 400);
        previous.addEventListener("animationend", () => {
          window.clearTimeout(cleanup);
          previous.remove();
        }, { once: true });
      }
      image.src = thumbnail.src;
      image.alt = thumbnail.alt;

      for (const option of buttons) {
        option.setAttribute("aria-pressed", String(option === button));
      }
    });
  }
}

export function initializePurchaseControls() {
  initializePedalGallery();
  // The announcement has no checkout code or third-party requests.
  document.querySelector(".site-header-cart")?.addEventListener("click", event => {
    if (event.defaultPrevented || event.currentTarget.matches(".snipcart-checkout")) return;
    const product = document.querySelector("#pedal");
    product.focus({ preventScroll: true });
    product.scrollIntoView();
  });

  const quantityInput = document.querySelector(
    "#weltgeist-quantity",
  );

  const decrement = document.querySelector('[data-quantity-step="-1"]');
  const increment = document.querySelector('[data-quantity-step="1"]');

  const addToCartButton = document.querySelector(
    "#weltgeist-add-to-cart",
  );

  if (!quantityInput || !addToCartButton || !decrement || !increment) {
    return;
  }


  const updateCartQuantity = () => {
    const minimum = Number(quantityInput.min) || 1;
    const maximum = Number(quantityInput.max) || Infinity;

    const enteredQuantity = Number.parseInt(
      quantityInput.value,
      10,
    );

    const validQuantity = Number.isFinite(enteredQuantity)
      ? Math.min(
          maximum,
          Math.max(minimum, enteredQuantity),
        )
      : minimum;

    quantityInput.value =
      String(validQuantity);

    decrement.disabled = validQuantity <= minimum;
    increment.disabled = validQuantity >= maximum;
  };

  decrement.addEventListener("click", () => {
    quantityInput.stepDown();
    updateCartQuantity();
  });
  increment.addEventListener("click", () => {
    quantityInput.stepUp();
    updateCartQuantity();
  });

  quantityInput.addEventListener(
    "input",
    updateCartQuantity,
  );

  quantityInput.addEventListener(
    "change",
    updateCartQuantity,
  );

  updateCartQuantity();
}
