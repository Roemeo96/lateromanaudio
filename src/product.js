export const productCurrency = "EUR";

const available = false;
const weightGrams = 300;
const type = "Dynamics-Controlled Expression Pedal";

export const product = {
  id: "weltgeist",
  name: "Weltgeist",
  manufacturer: "Late Roman Audio",
  category: "Expression Pedal",
  type,
  price: "239.00",
  currency: productCurrency,
  availability: {
    available,
    label: available ? "Available" : "Coming soon",
  },
  image: "/images/weltgeist.webp",
  photos: {
    overview: "/images/weltgeist/SOL_0024.webp",
    detail: "/images/weltgeist/SOL_0021.webp",
    controls: "/images/weltgeist/SOL_0011.webp",
  },
  quantity: { min: 1, max: 5 },
  cables: { count: 2, lengthCm: 60 },
  tagline: type.toUpperCase(),
  origin: "Designed and assembled in Germany.",
  timing: { riseMaxMs: 2000, fallMaxMs: 4000 },
  controls: {
    base: "Base",
    sensitivity: "Sensitivity",
    rise: "Rise",
    fall: "Fall",
    invert: "Invert",
  },
  specifications: {
    heading: "Specifications",
    input: {
      label: "Input",
      value: "1× TS input jack",
    },
    expression: {
      label: "Expression",
      value: "2× TRS expression output jacks",
    },
    output: {
      label: "Output",
      value: "1× TS output jack",
    },
    outputImpedance: {
      label: "Output impedance",
      value: "100 Ω",
    },
    powerSupply: {
      label: "Power supply",
      value: "9 V DC, center-negative",
    },
    currentDraw: {
      label: "Current draw",
      value: "20 mA",
    },
    bypass: {
      label: "Bypass",
      value: "True bypass",
    },
    dimensions: {
      label: "Dimensions",
      value: "145 mm × 100 mm × 100 mm",
    },
    weight: {
      label: "Weight",
      grams: weightGrams,
      value: `${weightGrams} g`,
    },
    compatibility: {
      heading: "Compatibility",
      description:
        "The pedal emulates the behavior of an expression-pedal potentiometer, but neither a perfectly linear transfer characteristic nor a constant total resistance across the emulated travel is guaranteed.",
      resistance: "Use it only with devices that do not require a specific potentiometer resistance.",
      output: "The output is not a true CV signal and may not be compatible with all devices.",
    },
  },
};
