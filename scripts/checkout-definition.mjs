import { localPath } from "./presentation.mjs";

// Contract for an isolated sales rehearsal. Never imported by the presentation
// generator. No tax, country, stock or payment defaults are inferred here.
export function checkoutDefinition(product, canonical) {
  const { id, name, price, currency, image, quantity, availability } = product;
  if (availability?.available !== true || availability.label !== "Available" ||
      typeof id !== "string" || !/^[a-z0-9-]+$/.test(id) || !name || !/^\d+\.\d{2}$/.test(price) || Number(price) <= 0 ||
      currency !== "EUR" || !Number.isSafeInteger(quantity.min) || quantity.min < 1 ||
      !Number.isSafeInteger(quantity.max) || quantity.max < quantity.min ||
      new URL(canonical).href !== canonical || new URL(canonical).origin + "/" !== canonical ||
      !canonical.startsWith("https://")) {
    throw Error("Incomplete or unavailable checkout definition");
  }
  return {
    "data-item-id": id, "data-item-name": name, "data-item-price": price,
    "data-item-url": canonical, "data-item-image": localPath(image),
    "data-item-quantity": String(quantity.min), "data-item-min-quantity": String(quantity.min),
    "data-item-max-quantity": String(quantity.max),
  };
}
