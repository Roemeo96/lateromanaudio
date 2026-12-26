import { product } from "../product.js";

const { name, cables } = product;

export default {
  lang: "en",

  seo: {
    canonical: "https://lateromanaudio.de/",
    title: `Late Roman Audio | ${name} – Dynamics-Controlled Expression Pedal`,
    description:
      `${name} transforms your instrument's playing dynamics into expression-pedal control, letting you control compatible effects directly through your performance.`,
    productDescription:
      "Dynamics-controlled expression pedal by Late Roman Audio.",
  },

  links: {
    home: "/",
  },

  header: {
    homeAriaLabel: "Late Roman Audio – Home",
    openNavigationAriaLabel: "Open navigation",
    closeNavigationAriaLabel: "Close navigation",
    cartAriaLabel: "Open shopping cart",
    cart: "Cart",
  },

  nav: {
    ariaLabel: "Main navigation",
    pedal: "Pedal",
    demo: "Demos",
    features: "Explore",
    simulation: "Simulation",
    specifications: "Details",
    buy: "Buy",
  },

  hero: {
    photoAlt: `Cream-coloured ${name} pedal surrounded by electronic components`,
    heading: `${name} – An Expression Pedal Controlled by Your Playing Dynamics`,
    presents: "presents",
    subtitle: "DYNAMICS-CONTROLLED EXPRESSION PEDAL",
    benefit: "Play softly or dig in to control your effects directly from your guitar or bass.",
    explore: "Explore Weltgeist",
    hear: "Hear it in action",
    tagline1: "The Dynamics You Lost After Compression",
    tagline2: "Reborn as Control",
    description1: {
      before: `${name} turns your instrument's `,
      accent: "playing dynamics into expression control",
      after:
        ". Instead of moving a conventional expression pedal with your foot, you can control compatible effects directly through how softly or aggressively you play.",
    },
    description2: "Dig in to increase tremolo depth, or use a light touch to keep it subtle. Sweep an EQ band with your picking dynamics to create an envelope filter.",
  },

  purchase: {
    overviewAlt: `Cream-coloured ${name} pedal with four knobs and top-mounted jacks`,
    detailAlt: `Close-up of the ${name} footswitch, LEDs and Invert II toggle`,
    imageAlt: `${name} pedal by Late Roman Audio`,
    quantity: "Quantity",
    addToCart: "Add to cart",

    description: `Dynamics-controlled expression pedal by Late Roman Audio. Includes ${cables.count} × ${cables.lengthCm} cm TRS cables.`,
    cablesIncluded: `${cables.count} × TRS cables included`,
    cablesDescription: `${cables.lengthCm} cm each · Ready to connect`,
  },

  technical: {
    heading: "Technical Details",
    check: "Check compatibility",
    included: "What's included",
    pedal: `${name} pedal`,
    cables: `${cables.count} × ${cables.lengthCm} cm TRS cables`,
    manual: "Weltgeist manual",
    manualDescription: "Signal routing, controls and example setups.",
  },

  why: {
    heading: `Why ${name}?`,
    intro: "Even pedals without a built-in dynamic response can follow your playing. Pick harder to speed up a flanger or let a fading chord bring in more reverb.",
    principle:
      `${name} emulates the potentiometer inside a traditional expression pedal. As you play, it changes the resistance seen by a compatible expression input, moving the assigned parameter in real time.`,
    effects: {
      modulation: "Dynamic Modulation",
      swell: "Auto-Swell",
      filters: "Envelope Filter",
      dirt: "Dynamic Dirt",
      delayReverb: "Dynamic Delay &amp; Reverb",
      ducking: "Sidechain Ducking",
    },
  },

  model: {
    heading: "Explore the pedal",
    intro: "One input. Two expression outputs.",
    routing: "Control two effects simultaneously from the same input signal. Each expression output can be inverted independently, allowing one effect to increase while another decreases.",
    connection: "Connect your existing pedals via TRS cables and let your playing dynamics control both.",
    perspective: "Perspective",
    controls: "Controls",
    connections: "Connections",
    reset: "Reset view",
    alt: `${name} expression control pedal`,
    pointerInstructions: "Drag to rotate. Scroll to zoom.",
    touchInstructions: "Drag to rotate. Pinch to zoom.",
  },

  features: {
    heading: `${name} Controls`,
    photoAlt: `${name} pedal with its controls facing forward, surrounded by electronic components`,
    base: {
      description:
        "Sets the expression position used when the input signal is quiet.",
    },
    sensitivity: {
      description:
        "Adjusts how strongly the expression output responds to changes in input level.",
    },
    rise: {
      description:
        `Controls how quickly the pedal responds to rising input levels. Turn clockwise for a faster response. At the lowest setting, the rise time is up to ${product.timing.riseMaxMs / 1000} seconds.`,
    },
    fall: {
      description:
        `Controls how quickly the pedal responds to falling input levels. Adjustable up to ${product.timing.fallMaxMs / 1000} seconds.`,
    },
    invert: {
      description:
        "Reverses the emulated potentiometer wiring independently for each expression output. Rise and Fall still respond to the same input changes.",
    },
    footswitch: {
      label: "Footswitch",
      description: `Activates or bypasses ${name}. True bypass.`,
    },
    simulationHint: "Explore how each control affects the expression response.",
    simulationLink: "Try the simulation",
  },

  demo: {
    heading: "Demo previews",
    placeholder: "Video coming soon",
    previousAriaLabel: "Previous demo",
    nextAriaLabel: "Next demo",
    // Publish a demo by adding its local src and poster image paths.
    videos: [
      {
        heading: "Dynamic Tremolo Rate",
        description: "Control tremolo speed with the intensity of your playing.",
      },
      {
        heading: "Dynamic Flanger Rate",
        description: "Vary the flanger's modulation speed through your playing dynamics.",
      },
      {
        heading: "Dynamic Low-Pass Filter",
        description: "Turn a bass low-pass filter into an envelope filter by controlling its cutoff frequency.",
      },
      {
        heading: "Auto-Swell",
        description: "Create gradual volume swells by adjusting the Rise and Fall controls.",
      },
      {
        heading: "Dynamic Delay Modulation",
        description: "Control the depth of delay modulation with your picking dynamics.",
      },
      {
        heading: "Dynamic Reverb Modulation Depth",
        description: "Control the intensity of reverb modulation through your playing dynamics.",
      },
      {
        heading: "Dynamic Delay Time",
        description: "Manipulate delay time with your picking dynamics for expressive pitch-bending effects.",
      },
      {
        heading: "Dynamic Phaser Rate",
        description: "Control the speed of the phaser sweep with the intensity of your playing.",
      },
    ],
  },

  simulation: {
    heading: "Pedal Simulation",
    description: {
      before:
        `Try the interactive simulation below to explore how ${name} translates `,
      accent: "playing dynamics into expression control",
      after:
        ". Use the manual input slider or your microphone to see how the pedal responds.",
    },
    panelHeading: `Interactive ${name} simulation`,
    pedal: {
      heelDown: "HEEL-DOWN",
      toeDown: "TOE-DOWN",
    },
    invertAriaLabel: "Invert expression direction",
    visualization: {
      eyebrow: "Expression Mapping",
      heading: "From Dynamics to Expression",
    },
    input: {
      source: "Input Source",
      manual: "Manual",
      liveAudio: "Live Audio",
      listening: "Listening…",
      privacy: "Processed locally in your browser. Not uploaded.",
      level: "Input Level",

      requesting: "Requesting audio access…",
      accessDenied: "Audio input access denied.",
      noDevice: "No audio input device found.",
      startFailed: "Audio input could not be started.",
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
