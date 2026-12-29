import "./styles/main.css";
import "./styles/motion.css";

import { initializeDemoCarousel } from "./demo-carousel.js";
import { initializeMobileMenu } from "./mobile-menu.js";
import { createPedalSimulation } from "./pedal-simulation.js";
import { initializeDynamicsTransition } from "./dynamics-transition.js";
import { initializePurchaseControls } from "./purchase.js";
import { initializeMotion } from "./motion.js";

initializeMotion();
initializeMobileMenu();
initializeDemoCarousel();
initializePurchaseControls();


const compatibility = document.getElementById("compatibility");
if (compatibility) {
  function openCompatibility() {
    compatibility.closest("details").open = true;
    compatibility.focus({ preventScroll: true });
  }

  // A repeated link activation with the same fragment fires no hashchange.
  document.querySelector('a[href="#compatibility"]').addEventListener("click", event => {
    if (!event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) openCompatibility();
  });
  window.addEventListener("hashchange", () => {
    if (location.hash === "#compatibility") openCompatibility();
  });
  if (location.hash === "#compatibility") openCompatibility();
}

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const model = document.querySelector("model-viewer");
const modelStatus = document.querySelector("#model-load-status");
if (model && modelStatus) {
  const instructions = document.querySelector("#model-instructions");
  const fallback = document.querySelector(".model-fallback");
  const buttons = document.querySelectorAll(".model-views button");
  const views = {
    perspective: [-12, 54, .84],
    controls: [0, 2, .8],
    connections: [-180, 58, .8],
  };
  let distance;
  let center;
  let active;
  let frame;

  function markView(view) {
    active = view;
    for (const button of buttons) {
      if (button.dataset.view !== "reset") {
        button.setAttribute("aria-pressed", String(button.dataset.view === view));
      }
    }
  }

  function selectView(view, immediate = false) {
    cancelAnimationFrame(frame);
    markView(view);
    const [azimuth, polar, scale] = views[view];
    const from = model.getCameraOrbit();
    const target = model.getCameraTarget();
    const angle = azimuth * Math.PI / 180 - from.theta;
    const turn = Math.atan2(Math.sin(angle), Math.cos(angle));
    const aspect = model.clientWidth / model.clientHeight;
    // Narrow canvases need more clearance at the sides of the enclosure.
    const radius = distance * Math.max(scale, .99 / Math.max(1, aspect));
    // The getter includes the viewer's portrait adjustment, the setter does not.
    const fov = model.getFieldOfView() * Math.PI / 360;
    const adjustment = Math.max(1, model.getIdealAspect() / aspect);
    const startFov = Math.atan(Math.tan(fov) / adjustment) * 360 / Math.PI;
    const start = performance.now();

    // Only one short tween owns the camera. Skip the viewer's secondary damping.
    function move(now) {
      const progress = immediate || reducedMotion.matches
        ? 1
        : Math.min(1, Math.max(0, now - start) / 780);
      const t = progress * progress * (3 - 2 * progress);
      const mix = (a, b) => a + (b - a) * t;
      const theta = from.theta + turn * t;
      const phi = mix(from.phi, polar * Math.PI / 180);
      // Pull back around the long diagonal when turning to the jack panel.
      const clearance = Math.min(1, Math.abs(turn) / 2) * Math.min(1, 1.4 * Math.sin(Math.PI * t));
      const zoom = mix(from.radius, radius);
      const range = zoom + (distance * 1.05 - zoom) * clearance;
      if (progress === 1) {
        model.cameraTarget = "auto auto auto";
        model.fieldOfView = "auto";
      } else {
        if (Math.abs(startFov - 30) > .001) model.fieldOfView = mix(startFov, 30) + "deg";
        if (target.x !== center.x || target.y !== center.y || target.z !== center.z) {
          model.cameraTarget = ["x", "y", "z"]
            .map(axis => mix(target[axis], center[axis]) + "m").join(" ");
        }
      }
      model.cameraOrbit = `${theta}rad ${phi}rad ${range}m`;
      model.jumpCameraToGoal();
      frame = progress < 1 ? requestAnimationFrame(move) : null;
    }
    move(start);
  }

  for (const button of buttons) {
    button.addEventListener("click", () => {
      const view = button.dataset.view;
      selectView(view === "reset" ? "perspective" : view);
    });
  }

  function interrupt(event) {
    if (!active) return;
    if (event.type === "keydown" && !event.key.startsWith("Arrow") && !["+", "-", "="].includes(event.key)) return;
    cancelAnimationFrame(frame);
    frame = null;
    // Leave room for free rotation without overriding deliberate wheel zoom.
    if (event.type === "pointerdown" || event.key?.startsWith("Arrow")) {
      const { theta, phi } = model.getCameraOrbit();
      model.cameraOrbit = `${theta}rad ${phi}rad ${distance * 1.02}m`;
    }
    markView(null);
  }
  for (const type of ["pointerdown", "wheel", "keydown"]) {
    model.addEventListener(type, interrupt, { capture: true, passive: true });
  }
  model.addEventListener("camera-change", event => {
    if (event.detail.source === "user-interaction") interrupt(event);
  });
  new ResizeObserver(() => {
    if (active) selectView(active, true);
  }).observe(model);

  function setModelError(failed) {
    model.hidden = failed;
    fallback.hidden = !failed;
    for (const button of buttons) button.disabled = failed;
    if (failed) {
      cancelAnimationFrame(frame);
      markView(null);
    }
    modelStatus.hidden = !failed;
    if (instructions) instructions.hidden = failed;
  }
  const showModelError = () => setModelError(true);
  model.addEventListener("error", showModelError);
  model.addEventListener("load", () => {
    setModelError(false);
    distance = model.getCameraOrbit().radius;
    center = model.getCameraTarget();
    selectView("perspective", true);
  });

  const modelObserver = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    modelObserver.disconnect();
    // A model can finish loading even when its renderer cannot start.
    const gl = document.createElement("canvas").getContext("webgl2");
    if (!gl) {
      showModelError();
      return;
    }
    gl.getExtension("WEBGL_lose_context")?.loseContext();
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

const visualization = initializeDynamicsTransition(reducedMotion);
const simulation = createPedalSimulation({ onOutput: renderParticles, visualization });
simulation.render();

const particleToggle = document.querySelector(".particle-toggle");
particleToggle.hidden = false;
particleToggle.addEventListener("click", () => {
  const paused = document.body.classList.toggle("particles-paused");
  particleToggle.setAttribute("aria-pressed", String(paused));
  particleToggle.title = paused ? "Resume particles" : "Pause particles";
  document.dispatchEvent(new Event("particlepausechange"));
});

let loadingParticles = false;
function scheduleParticles() {
  if (loadingParticles || updateParticles || reducedMotion.matches || document.hidden) return;
  loadingParticles = true;
  const loadParticles = async () => {
    try {
      if (reducedMotion.matches || document.hidden) return;
      const { initializeSectionParticles } = await import("./section-particles.js");
      updateParticles = await initializeSectionParticles();
      reducedMotion.removeEventListener("change", scheduleParticles);
      document.removeEventListener("visibilitychange", scheduleParticles);
      renderParticles(simulation.getCurrentOutput());
    } catch (error) {
      console.warn("Section particles could not be initialized:", error);
    } finally {
      loadingParticles = false;
    }
  };

  if ("requestIdleCallback" in window) {
    window.requestIdleCallback(loadParticles, { timeout: 1000 });
  } else {
    window.setTimeout(loadParticles, 0);
  }
}

reducedMotion.addEventListener("change", scheduleParticles);
document.addEventListener("visibilitychange", scheduleParticles);
scheduleParticles();
