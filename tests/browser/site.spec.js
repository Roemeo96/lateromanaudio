import { mockCheckout } from "./checkout.js";
import { test, expect } from "./fixtures.js";
import { pages } from "../../scripts/pages.mjs";

for (const name of pages) {
  test("published page " + name, async ({ page }) => {
    const path = name === "index" ? "/" : "/" + name + ".html";
    const response = await page.goto(path);
    expect(response.status()).toBe(200);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("link[rel=canonical]")).toHaveAttribute("href", "https://lateromanaudio.de" + path);
    await expect(page.locator("main")).toBeVisible();
    expect(await page.evaluate(() => document.styleSheets.length)).toBeGreaterThan(0);
  });
}

test("desktop navigation and skip link", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.locator(".skip-link")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("main")).toBeFocused();
  await page.locator('nav a[href="#specifications"]').click();
  await expect(page.locator("#specifications-heading")).toBeInViewport();
  await expect(page).toHaveURL(/#specifications$/);
});

test("mobile menu, Escape and navigation", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const toggle = page.locator(".site-header-menu-toggle");
  const link = page.locator('nav a[href="#demos"]');
  await expect(link).toBeHidden();
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await expect(link).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(toggle).toBeFocused();
  await expect(link).toBeHidden();
  await toggle.click();
  await link.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(page.locator("#demo-heading")).toBeInViewport();
});

test("demo buttons, arrow keys and filmstrip boundaries", async ({ page }) => {
  await page.goto("/#demos");
  const thumbs = page.locator(".demo-thumbnail");
  const slides = page.locator(".demo-slide");
  await expect(thumbs).toHaveCount(8);
  await expect(page.locator(".demo-carousel-previous")).toBeDisabled();
  await page.locator(".demo-carousel-next").click();
  await expect(thumbs.nth(1)).toHaveAttribute("aria-pressed", "true");
  await thumbs.nth(1).press("ArrowRight");
  await expect(thumbs.nth(2)).toBeFocused();
  await expect(slides.nth(2)).toHaveJSProperty("inert", false);
  await expect(slides.nth(1)).toHaveJSProperty("inert", true);
  await page.keyboard.press("End");
  await expect(page.locator(".demo-carousel-next")).toBeDisabled();
  await page.keyboard.press("Home");
  await expect(thumbs.first()).toHaveAttribute("aria-pressed", "true");
});

test("gallery, lightbox wraparound and focus restoration", async ({ page }) => {
  await page.goto("/#pedal");
  const thumbnails = page.locator(".pedal-thumbnails button");
  const open = page.locator(".pedal-main-image-button");
  await thumbnails.last().click();
  await expect(thumbnails.last()).toHaveAttribute("aria-pressed", "true");
  await expect(open.locator("img")).toHaveAttribute("src", /SOL_0021/);
  await open.click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator(".lightbox-image")).toHaveAttribute("src", /SOL_0024/);
  await page.locator(".lightbox-previous").click();
  await expect(page.locator(".lightbox-image")).toHaveAttribute("src", /SOL_0021/);
  await page.keyboard.press("Escape");
  await expect(page.locator("dialog")).toBeHidden();
  await expect(open).toBeFocused();
});

test("coming soon, cart loads only on demand and replays one click to a stub", async ({ page }) => {
  const requests = await mockCheckout(page);
  await expect(page.locator("#weltgeist-add-to-cart")).toBeDisabled();
  await expect(page.locator(".pedal-purchase-controls")).toBeHidden();
  await expect(page.locator(".sticky-purchase")).toHaveText(["Coming soon", "Coming soon"]);
  await expect(page.locator('a.sticky-purchase[href="#pedal"]')).toHaveCount(2);
  expect(requests).toEqual([]);
  await expect(page.locator("#checkout-load-status")).toHaveRole("status");
  await expect(page.locator(".site-header-cart")).toHaveAccessibleName(/cart/i);
  await page.locator(".site-header-cart").click();
  await expect.poll(() => page.evaluate(() => [window.cartClicks, window.cartLang])).toEqual([1, "en"]);
  await expect.poll(() => [...requests].sort()).toEqual(["css", "js"]);
  await expect(page.locator("#checkout-load-status")).toBeEmpty();
});

test("WebGL unavailable shows photo and status", async ({ page }) => {
  await page.goto("/#features");
  await expect(page.locator("#model-load-status")).toBeVisible();
  await expect(page.locator(".model-fallback")).toBeVisible();
  await expect(page.locator(".model-views button:enabled")).toHaveCount(0);
});

test("reduced motion defers particles until motion is enabled", async ({ page }) => {
  const particles = [];
  page.on("request", r => { if (r.url().includes("section-particles-")) particles.push(r.url()); });
  await page.goto("/");
  await page.evaluate(() => new Promise(resolve => requestIdleCallback(() => requestAnimationFrame(resolve))));
  expect(particles).toHaveLength(0);
  const canvas = page.locator("#hero-particles canvas");
  await expect(canvas).toHaveCount(0);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(canvas).toBeVisible();
  expect(particles).toHaveLength(1);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(canvas).toBeHidden();
});
