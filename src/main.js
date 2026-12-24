import "./styles/main.css";
import "./styles/motion.css";

import { initializeDemoCarousel } from "./demo-carousel.js";
import { initializeMobileMenu } from "./mobile-menu.js";
import { createPedalSimulation } from "./pedal-simulation.js";
import { initializePurchaseControls } from "./purchase.js";
import { initializeRangeFills } from "./range-fill.js";
import { initializeMotion } from "./motion.js";
import { initializeCheckout } from "./snipcart.js";

initializeMotion();
initializeCheckout();
initializeDemoCarousel();
initializeMobileMenu();
initializePurchaseControls();

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const model = document.querySelector("model-viewer");
const modelStatus = document.querySelector("#model-load-status");
if (model && modelStatus) {
  const showModelError = () => { modelStatus.hidden = false; };
  model.addEventListener("error", showModelError);
  model.addEventListener("load", () => { modelStatus.hidden = true; });
  const updateRotation = () => model.toggleAttribute("auto-rotate", !reducedMotion.matches);
  updateRotation();
  reducedMotion.addEventListener("change", updateRotation);

  const modelObserver = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    modelObserver.disconnect();
    import("@google/model-viewer").catch(error => {
      showModelError();
      console.error("The product model viewer could not be loaded:", error);
    });
  }, { rootMargin: "250px" });
  modelObserver.observe(model);
}

let updateParticles;
function renderParticles(output) {
  try {
    updateParticles?.(output);
  } catch (error) {
    console.error("Particle wobble could not be updated:", error);
  }
}

const simulation = createPedalSimulation({ onOutput: renderParticles });
simulation.render();

if (!reducedMotion.matches) {
  const loadParticles = async () => {
    try {
      const { initializeSectionParticles } = await import("./section-particles.js");
      updateParticles = await initializeSectionParticles();
      renderParticles(simulation.getCurrentOutput());
    } catch (error) {
      console.error("Section particles could not be initialized:", error);
    }
  };

  if ("requestIdleCallback" in window) {
    window.requestIdleCallback(loadParticles, { timeout: 1000 });
  } else {
    window.setTimeout(loadParticles, 0);
  }
}

initializeRangeFills();
