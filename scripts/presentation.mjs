export function assertPresentation(p, canonical) {
  if (p.availability?.available !== false || p.availability.label !== "Coming soon" ||
      p.id !== "weltgeist" || p.price !== "239.00" || p.currency !== "EUR" ||
      p.quantity?.min !== 1 || p.quantity.max !== 5 || canonical !== "https://lateromanaudio.de/") {
    throw Error("Inconsistent presentation configuration. Sales require separate review.");
  }
}

export function localPath(value) {
  if (typeof value !== "string" || !/^\/(?!\/)[a-zA-Z0-9._/-]*$/.test(value) ||
      value.split("/").some(part => part === ".." || part === ".")) {
    throw Error("Expected local absolute path");
  }
  return value;
}

export function escapeHTML(value) {
  const entities = { "&": "&amp;", '"': "&quot;", "<": "&lt;", ">": "&gt;", "'": "&#39;" };
  return String(value).replace(/[&"<>']/g, c => entities[c]);
}

// Only template fragments assembled by the generator or serialized JSON-LD.
const fragments = new Set([
  "track", "alternatives", "demoCards", "demoSlides", "demoThumbnails", "demoIndicators",
  "product.discoveryAction", "product.finalAction", "product.stickyAction", "logoSymbol",
  "headerNavigation", "footerLinks", "footerSocial", "socialMetadata", "pageMetadata",
  "articleBody", "articleSchema", "productStructuredData", "siteHeader", "siteFooter",
  "stackedLogo", "demoContent", "demoIntro",
]);

export function render(template, values) {
  return template.replace(/\{\{\s*([\w.-]+)\s*\}\}/g, (_, key) => {
    const value = key.split(".").reduce((o, part) => o?.[part], values);
    if (value == null) throw Error("Missing template value: " + key);
    return fragments.has(key) ? String(value) : escapeHTML(value);
  });
}

export function jsonLD(value) {
  return JSON.stringify(value, null, 2).replaceAll("<", "\\u003c");
}
