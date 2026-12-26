export const productCurrency = "EUR";
export const productTiming = { riseMaxMs: 2000, fallMaxMs: 4000 };

const available = false;

export const product = {
  name: "Weltgeist",
  price: "239.00",
  currency: productCurrency,
  availability: {
    available,
    label: available ? "Available" : "Coming soon",
    structuredData: available ? "https://schema.org/InStock" : "https://schema.org/PreOrder",
  },
  image: "/images/weltgeist.webp",
  quantity: { min: 1, max: 5 },
  cables: { count: 2, lengthCm: 60 },
  tagline: "DYNAMICS-CONTROLLED EXPRESSION PEDAL",
  origin: "Designed and assembled in Germany.",
  timing: productTiming,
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
      value: "300 g",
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
