import { feedbackEnabled } from "./motion.js";

function initializePedalGallery() {
  const image = document.querySelector(".pedal-showcase-image");
  const buttons = document.querySelectorAll(".pedal-thumbnails button");

  if (!image) return;

  for (const button of buttons) {
    button.addEventListener("click", () => {
      const thumbnail = button.querySelector("img");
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

    addToCartButton.dataset.itemQuantity =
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
