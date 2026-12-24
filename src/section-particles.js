import { tsParticles } from "@tsparticles/engine";
import { loadSlim } from "@tsparticles/slim";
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

    pauseOnBlur: true,
    pauseOnOutsideViewport: true,
  };
}

export async function initializeSectionParticles() {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const elements = [...document.querySelectorAll(".section-particles[id]")];
  if (elements.length === 0) {
    return;
  }

  await loadSlim(tsParticles);
  await loadWobbleUpdater(tsParticles);

  const containers = new Map();
  const nearby = new Map();
  const wobbleFactors = new WeakMap();
  let currentOutput = 0;

  // Keep the existing preload distance and resume with the latest output.
  function syncContainer(element) {
    const container = containers.get(element);
    if (!container) return;
    if (reducedMotion.matches || !nearby.has(element)) {
      container.pause();
      return;
    }
    nearby.set(element, container);
    updateParticleWobble([container], wobbleFactors, currentOutput);
    if (!container.animationStatus && !document.hidden) container.play();
  }

  const observer = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (isIntersecting) nearby.set(target, containers.get(target));
      else nearby.delete(target);

      if (isIntersecting && !containers.has(target)) {
        containers.set(target, null); // Prevent duplicate loads during fast scrolling.
        tsParticles.load({ id: target.id, options: createParticleOptions() }).then(container => {
          containers.set(target, container);
          syncContainer(target);
        }).catch(error => console.error("Section particles could not be loaded:", error));
      } else {
        syncContainer(target);
      }
    }
  }, { rootMargin: "120px" });

  function updateMotion() {
    observer.disconnect();
    nearby.clear();
    if (reducedMotion.matches) containers.forEach(container => container?.pause());
    else elements.forEach(element => observer.observe(element));
  }
  reducedMotion.addEventListener("change", updateMotion);
  updateMotion();

  return output => {
    currentOutput = output;
    updateParticleWobble(nearby, wobbleFactors, output);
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
