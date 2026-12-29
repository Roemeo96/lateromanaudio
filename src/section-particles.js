import { tsParticles } from "@tsparticles/engine";
import { loadBasic } from "@tsparticles/basic";
import { loadExternalRepulseInteraction } from "@tsparticles/interaction-external-repulse";
import { loadEasingQuadPlugin } from "@tsparticles/plugin-easing-quad";
import { loadInteractivityPlugin } from "@tsparticles/plugin-interactivity";
import { loadWobbleUpdater } from "@tsparticles/updater-wobble";

function createParticleOptions() {
  return {
    fullScreen: {
      enable: false,
    },

    background: {
      color: {
        value: "transparent",
      },
    },

    fpsLimit: 60,

    detectRetina: true,

    interactivity: {
      detectsOn: "window",

      events: {
        onClick: {
          enable: false,
        },

        onHover: {
          enable: true,
          mode: "repulse",
        },

        resize: {
          enable: true,
        },
      },

      modes: {
        repulse: {
          distance: 200,
          duration: 0.2,
          speed: 0.05,
        },
      },
    },

    particles: {
      paint: {
        fill: {
          enable: true,

          color: {
            value: getComputedStyle(document.documentElement).color,
          },
        },
      },

      links: {
        enable: false,
      },

      move: {
        enable: true,
        direction: "top",

        speed: {
          min: 0.1,
          max: 0.3,
        },

        random: true,
        straight: false,

        outModes: {
          default: "out",
        },
      },

      wobble: {
        enable: true,

        distance: {
          min: 0,
          max: 0,
        },

        speed: {
          angle: 300,
          move: 0,
        },
      },

      number: {
        value: 27,

        density: {
          enable: true,
          width: 1000,
          height: 600,
        },
      },

      opacity: {
        value: {
          min: 0.45,
          max: 0.9,
        },
        animation: {
          enable: true,
          speed: 0.2,
          sync: false,
        },
      },

      shape: {
        type: "circle",
      },

      size: {
        value: {
          min: 2.1,
          max: 4,
        },
      },
    },

    // One visibility policy for viewport, tab and motion preference.
    pauseOnBlur: false,
    pauseOnOutsideViewport: false,
  };
}

export async function initializeSectionParticles() {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const elements = [...document.querySelectorAll(".section-particles[id]")];
  if (elements.length === 0) {
    return;
  }

  await loadBasic(tsParticles);
  await loadInteractivityPlugin(tsParticles);
  await loadExternalRepulseInteraction(tsParticles);
  await loadEasingQuadPlugin(tsParticles);
  await loadWobbleUpdater(tsParticles);
  // Flush queued plugin registrations before the observer starts the canvas.
  await tsParticles.init();

  const containers = new Map();
  const nearby = new Map();
  const wobbleFactors = new WeakMap();
  let currentOutput = 0;

  const paused = () => document.hidden || reducedMotion.matches || document.body.classList.contains("particles-paused");

  function syncContainer(element) {
    const container = containers.get(element);
    if (!container) return;
    if (paused() || !nearby.has(element)) {
      container.pause();
      return;
    }
    nearby.set(element, container);
    updateParticleWobble([container], wobbleFactors, currentOutput);
    if (!container.animationStatus) container.play();
  }

  const observer = new IntersectionObserver(entries => {
    if (paused()) return;
    for (const { target, isIntersecting } of entries) {
      if (isIntersecting) nearby.set(target, containers.get(target));
      else nearby.delete(target);

      if (isIntersecting && !containers.has(target)) {
        containers.set(target, null); // Prevent duplicate loads during fast scrolling.
        tsParticles.load({ id: target.id, options: createParticleOptions() }).then(container => {
          containers.set(target, container);
          syncContainer(target);
        }).catch(error => {
          containers.delete(target); // Retry on re-entry, never spin on a persistent error.
          nearby.delete(target);
          // The engine registers the container before canvas transfer can fail.
          tsParticles.items.find(item => item.id.description === target.id)?.destroy();
          console.warn("Section particles could not be loaded:", error);
        });
      } else {
        syncContainer(target);
      }
    }
  });

  function updateMotion() {
    observer.disconnect();
    observer.takeRecords();
    nearby.clear();
    if (paused()) containers.forEach(container => container?.pause());
    else elements.forEach(element => observer.observe(element));
  }
  document.addEventListener("particlepausechange", updateMotion);
  reducedMotion.addEventListener("change", updateMotion);
  document.addEventListener("visibilitychange", updateMotion);
  updateMotion();

  return output => {
    currentOutput = output;
    if (nearby.size) updateParticleWobble(nearby, wobbleFactors, output);
  };
}

function updateParticleWobble(containers, wobbleFactors, currentOutput) {
  const normalizedPosition = Math.min(
    1,
    Math.max(0, currentOutput / 5),
  );

  const minimumDistance =
    normalizedPosition * 15;

  const maximumDistance =
    normalizedPosition * 30;

  const moveSpeed =
    normalizedPosition * 1.5;

  const minimumOpacity =
    0.3 + normalizedPosition * 0.25;

  const maximumOpacity =
    0.7 + normalizedPosition * 0.25;

  containers.forEach(
    container => {
      if (!container) return;
      const particles =
        container.particles;

      for (
        let index = 0;
        index < particles.count;
        index += 1
      ) {
        const particle =
          particles.get(index);

        if (!particle) {
          continue;
        }

        let factor =
          wobbleFactors.get(
            particle,
          );

        if (factor === undefined) {
          factor = Math.random();

          wobbleFactors.set(
            particle,
            factor,
          );
        }

        const distance =
          minimumDistance
          + (
            maximumDistance
            - minimumDistance
          )
          * factor;

        const opacity =
          minimumOpacity
          + (
            maximumOpacity
            - minimumOpacity
          )
          * factor;

        if (particle.retina) {
          particle.retina.wobbleDistance =
            distance;
        }

        if (particle.wobble) {
          particle.wobble.moveSpeed =
            moveSpeed;
        }

        if (particle.opacity) {
          particle.opacity.value =
            opacity;
        }
      }
    },
  );
}
