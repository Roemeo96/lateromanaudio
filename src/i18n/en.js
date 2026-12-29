import { product } from "../product.js";

const { name, cables } = product;

export default {
  lang: "en",

  seo: {
    canonical: "https://lateromanaudio.de/",
    title: `${name} – ${product.type} | ${product.manufacturer}`,
    description:
      `${name} is a dynamics-controlled expression pedal by ${product.manufacturer}. Use your playing dynamics to control compatible guitar and bass effects pedals.`,
  },

  links: {
    home: "/",
  },

  header: {
    homeAriaLabel: "Late Roman Avdio – Home",
    openNavigationAriaLabel: "Open navigation",
    closeNavigationAriaLabel: "Close navigation",
    cartAriaLabel: "Cart unavailable. View product details.",
    cart: "Cart",
  },

  nav: {
    ariaLabel: "Main navigation",
    pedal: "Pedal",
    demo: "Demos",
    features: "Explore",
    simulation: "Simulation",
    specifications: "Details",
    buy: "Price",
  },

  hero: {
    photoAlt: `Cream-coloured ${name} pedal surrounded by electronic components`,
    presents: "presents",
    subtitle: product.tagline,
    explore: "Explore Weltgeist",
    hear: "Hear it in action",
    tagline1: "The Dynamics You Lost After Compression",
    tagline2: "Reborn as Control",
    description1: {
      before: name + " turns your ",
      accent: "playing dynamics into expression control",
      after: ". Connect a compatible filter’s EXP input to Weltgeist and assign it to cutoff. The harder you play, the further the filter opens.",
    },
    description2: "Place Weltgeist before your compressor so your accents still shape the sweep when the compressor evens out the notes.",
  },

  purchase: {
    overviewAlt: `Cream-coloured ${name} pedal with four knobs and top-mounted jacks`,
    detailAlt: `Close-up of the ${name} footswitch, LEDs and Invert II toggle`,
    quantity: "Quantity",
    addToCart: "Add to cart",

    description: `Dynamics-controlled expression pedal by Late Roman Audio. Includes ${cables.count} × ${cables.lengthCm} cm TRS cables.`,
    cablesIncluded: `${cables.count} TRS cables included`,
    cablesDescription: `${cables.lengthCm} cm each`,
  },

  technical: {
    heading: "Technical details",
    check: "Check compatibility",
    included: "What's included",
    pedal: `${name} pedal`,
    cables: `${cables.count} × ${cables.lengthCm} cm TRS cables`,
    manual: "Weltgeist Manual",
    manualDescription: "Signal routing, controls and example setups for guitar and bass.",
  },

  why: {
    heading: "What can you control?",
    intro: "Each effect determines what you can assign to its EXP input. On a tremolo, try the rate. On a delay, invert the mix response so the repeats come forward between phrases.",
    principle:
      `${name} emulates the potentiometer inside a traditional expression pedal. As your signal level changes, a compatible EXP input reads a change in resistance.`,
    effects: {
      modulation: "Modulation",
      swell: "Auto-swell",
      filters: "Envelope filter",
      dirt: "Drive blend",
      delayReverb: "Delay & reverb",
      ducking: "Sidechain ducking",
    },
  },

  model: {
    heading: "Explore the pedal",
    intro: "One input. Two expression outputs.",
    routing: "Both outputs follow the same signal. Invert either one independently to move two settings in opposite directions. A hard attack can open a filter and turn down the delay mix at the same time.",
    connection: "Before connecting a TRS cable, check the EXP wiring and resistance requirements of each effect.",
    perspective: "Perspective",
    controls: "Controls",
    connections: "Connections",
    reset: "Reset view",
    alt: `${name} expression control pedal with four knobs and top-mounted jacks`,
    pointerInstructions: "Drag to rotate. Scroll to zoom.",
    touchInstructions: "Drag to rotate. Pinch to zoom.",
  },

  features: {
    heading: `${name} Controls`,
    photoAlt: `${name} pedal with its controls facing forward, surrounded by electronic components`,
    base: {
      description:
        "Sets the resting position when the input is quiet.",
    },
    sensitivity: {
      description:
        "Turn it up for more expression travel at the same picking strength.",
    },
    rise: {
      description:
        `Sets the response to a rising signal. Turn clockwise for a faster attack. At the lowest setting, rise time can reach ${product.timing.riseMaxMs / 1000} seconds.`,
    },
    fall: {
      description:
        `Sets the return time as the signal fades, up to ${product.timing.fallMaxMs / 1000} seconds.`,
    },
    invert: {
      description:
        "Reverses the emulated potentiometer wiring independently for each expression output. Rise and Fall still respond to the same input changes.",
    },
    footswitch: {
      label: "Footswitch",
      description: `Switches ${name} between active and true bypass.`,
    },
    simulationLink: "Try the simulation",
  },

  demo: {
    heading: "Demos",
    placeholder: "Video coming soon",
    previousAriaLabel: "Previous demo",
    nextAriaLabel: "Next demo",
    // Publish a demo by adding its local src and poster image paths.
    videos: [
      {
        heading: "Tremolo rate",
        description: "Speed up the pulse on accents and let it slow as the chord fades.",
      },
      {
        heading: "Flanger rate",
        description: "Pick lightly for a slow sweep. Dig in to make the flanger cycle faster.",
      },
      {
        heading: "Low-pass filter",
        description: "Raise the cutoff on accented bass notes for an envelope filter effect.",
      },
      {
        heading: "Auto-swell",
        description: "Set a slow Rise to soften the attack. Adjust Fall to leave room for the next swell.",
      },
      {
        heading: "Delay modulation",
        description: "Make the repeats wobble more as you pick harder.",
      },
      {
        heading: "Reverb modulation",
        description: "Let the modulation depth in the reverb tail follow the level of each chord.",
      },
      {
        heading: "Delay time",
        description: "Bend the pitch of the repeats by changing delay time as you play.",
      },
      {
        heading: "Phaser rate",
        description: "Let the phaser sweep faster on strong beats and slower on quiet ones.",
      },
    ],
  },

  simulation: {
    heading: "Pedal simulation",
    description: {
      before: "Move the input slider or select Live Audio to use your ",
      accent: "microphone or audio interface",
      after: ". Try a slower Fall and watch how long the pedal takes to return to rest.",
    },
    panelHeading: `Interactive ${name} simulation`,
    pedal: {
      heelDown: "HEEL-DOWN",
      toeDown: "TOE-DOWN",
    },
    invertAriaLabel: "Invert expression direction",
    visualization: {
      eyebrow: "Expression output",
      heading: "Pedal position",
    },
    input: {
      source: "Input Source",
      manual: "Manual",
      liveAudio: "Live Audio",
      listening: "Listening…",
      privacy: "Your browser processes the audio locally. Nothing is uploaded.",
      level: "Input Level",

      requesting: "Requesting audio access…",
      accessDenied: "Audio input access denied.",
      noDevice: "No audio input device found.",
      startFailed: "Couldn’t start audio input. Check your device and try again.",
    },
    values: {
      input: "Input",
      output: "Output",
    },
  },

  footer: {
    ariaLabel: "Footer navigation",
    legalAriaLabel: "Legal information",
    home: "Home",
    imprint: "Imprint",
    privacy: "Privacy Policy",
    contact: "Contact",
    instagramAriaLabel: "Late Roman Audio on Instagram",
  },
};
