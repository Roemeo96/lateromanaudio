import { test, expect } from "./fixtures.js";
import { mockCheckout, testConfig } from "./checkout.js";
import { presentationHeaders } from "../../scripts/headers.mjs";
import { checkoutDefinition } from "../../scripts/checkout-definition.mjs";
import { product } from "../../src/product.js";
import english from "../../src/i18n/en.js";
import { pages } from "../../scripts/pages.mjs";

test("presentation has no external checkout, persistent storage or cookies", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  for (const name of [...pages.filter(name => name !== "index"), "index"]) {
    const response = await page.goto(name === "index" ? "/" : "/" + name + ".html", { waitUntil: "networkidle" });
    for (const [key, value] of Object.entries(presentationHeaders)) {
      expect(response.headers()[key.toLowerCase()]).toBe(value);
    }
    expect(await page.evaluate(() => Object.keys(localStorage))).toEqual([]);
    expect(await page.context().cookies()).toEqual([]);
  }
  await page.locator(".site-header-cart").press("Enter");
  await expect(page.locator("#pedal")).toBeFocused();
  await expect(page.locator("[data-item-id], .snipcart-add-item, #snipcart")).toHaveCount(0);
  expect(await page.evaluate(() => Object.keys(sessionStorage).filter(k => k !== "lra:logo-intro:v3"))).toEqual([]);
  expect(await page.evaluate(() => window.SnipcartSettings)).toBeUndefined();
});

test("mobile navigation works without scripts under presentation CSP", async ({ browser, baseURL }) => {
  const page = await browser.newPage({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  try {
    await page.goto(baseURL);
    await expect(page.locator('nav a[href="#pedal"]').first()).toBeVisible();
  } finally { await page.close(); }
});

for (const block of ["js", "css"]) {
  test("blocked SDK " + block + " fails closed", async ({ page }) => {
    const requests = await mockCheckout(page, { block });
    const cart = page.locator(".site-header-cart");
    await cart.press("Enter");
    await expect(page.locator("#checkout-load-status")).toContainText("could not load");
    await cart.press("Enter");
    await expect(cart).toBeFocused();
    await expect.poll(() => requests.length).toBe(1);
    expect(await page.evaluate(() => window.cartClicks || 0)).toBe(0);
  });
}

test("missing and inconsistent SDK settings do not start a checkout", async ({ page }) => {
  for (const config of [null, {}, { ...testConfig, mode: "live" }, { ...testConfig, currency: "USD" },
    { ...testConfig, publicApiKey: "bad" }]) {
    const requests = await mockCheckout(page, { config });
    await page.locator(".site-header-cart").click();
    await expect(page.locator("#checkout-load-status")).toContainText("could not load");
    expect(requests).toEqual([]);
    await expect(page.locator("#snipcart")).toHaveCount(0);
  }
});

test("concurrent activation creates a single SDK, a late ready cannot replay", async ({ page }) => {
  await page.clock.install();
  const requests = await mockCheckout(page, { timeout: true });
  await page.locator(".site-header-cart").evaluate(el => { el.click(); el.click(); });
  await expect.poll(() => [...requests].sort()).toEqual(["css","js"]);
  await page.clock.fastForward(13000);
  await page.evaluate(() => {
    window.Snipcart = { api: { session: { setLanguage() {} } } };
    window.replays = 0;
    document.addEventListener("click", () => window.replays++);
    document.dispatchEvent(new Event("snipcart.ready"));
  });
  await page.clock.fastForward(100);
  await expect(page.locator("#checkout-load-status")).toContainText("could not load");
  expect(await page.evaluate(() => window.replays)).toBe(0);
  await expect(page.locator("#snipcart")).toHaveCount(1);
});

test("only an isolated available fixture submits the expected product to the mock", async ({ page }) => {
  const url = english.seo.canonical;
  expect(() => checkoutDefinition(product, url)).toThrow();
  const attributes = checkoutDefinition({
    ...product, availability: { available: true, label: "Available" },
  }, url);
  await mockCheckout(page);
  await page.evaluate(attributes => {
    document.querySelector(".pedal-purchase-controls").hidden = false;
    const add = document.querySelector("#weltgeist-add-to-cart");
    add.classList.add("snipcart-add-item");
    for (const [key, value] of Object.entries(attributes)) add.setAttribute(key, value);
    add.disabled = false;
  }, attributes);
  const quantity = page.locator("#weltgeist-quantity");
  await quantity.fill("8");
  await expect(quantity).toHaveValue("5");
  await page.locator("#weltgeist-add-to-cart").press("Space");
  await expect.poll(() => page.evaluate(() => window.mockItem)).toMatchObject({
    itemId: "weltgeist", itemPrice: "239.00", itemName: product.name,
    itemUrl: "https://lateromanaudio.de/", itemImage: product.image,
    itemQuantity: "5", itemMinQuantity: "1", itemMaxQuantity: "5",
  });
  expect(await page.evaluate(() => window.SnipcartSettings.currency)).toBe("eur");
});

test("observed public script policy rejects the legacy CDN before a request", async ({ browser }) => {
  // Isolated document with only the relevant directive. No SDK or public site is contacted.
  const page = await browser.newPage({ serviceWorkers: "block" });
  try {
    let external = 0;
    await page.route("**/*", route => {
      if (route.request().url() !== "https://presentation.invalid/") {
        external++;
        return route.abort();
      }
      return route.fulfill({
        contentType: "text/html",
        headers: { "Content-Security-Policy": "script-src 'self' 'wasm-unsafe-eval' 'sha256-FJuN/3eWqrXWlxbhlK/uPf8cL798m+c+WFYmu3kESmA='" },
        body: "<!doctype html><title>CSP</title>",
      });
    });
    await page.goto("https://presentation.invalid/");
    const directive = await page.evaluate(() => new Promise(resolve => {
      document.addEventListener("securitypolicyviolation", e => resolve(e.effectiveDirective), { once: true });
      const script = document.createElement("script");
      script.src = "https://cdn.snipcart.com/themes/v3.0/default/snipcart.js";
      document.head.append(script);
    }));
    expect(directive).toBe("script-src-elem");
    expect(external).toBe(0);
  } finally { await page.close(); }
});
