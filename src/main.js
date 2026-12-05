import "./styles/main.css";

import "@google/model-viewer";
import { initializeDemoCarousel } from "./demo-carousel.js";
import { initializeMobileMenu } from "./mobile-menu.js";
import { createPedalSimulation } from "./pedal-simulation.js";
import { initializePurchaseControls } from "./purchase.js";
import { initializeRangeFills } from "./range-fill.js";
import { initializeRevealSections } from "./reveal-sections.js";
import { initializeSectionParticles } from "./section-particles.js";
import { initializeCheckout } from "./snipcart.js";

initializeCheckout();
initializeDemoCarousel();
initializeMobileMenu();
initializePurchaseControls();
initializeRevealSections();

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

initializeSectionParticles()
  .then(update => {
    updateParticles = update;
    renderParticles(simulation.getCurrentOutput());
  })
  .catch(error => {
    console.error("Section particles could not be initialized:", error);
  });

simulation.start();
initializeRangeFills();
