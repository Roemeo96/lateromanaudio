import { mockCheckout } from "./checkout.js";
import { test, expect } from "./fixtures.js";
import { createRequire } from "node:module";
const axe = createRequire(import.meta.url).resolve("axe-core/axe.min.js");

for (const path of ["/", "/privacy.html", "/imprint.html", "/weltgeist-manual.html",
  "/expression-pedal-compatibility.html", "/what-is-an-expression-pedal.html"]) {
  test("accessibility and reflow " + path, async ({ page }) => {
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready);
    await page.keyboard.press("Tab");
    await expect(page.locator(".skip-link")).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.locator("main")).toBeFocused();
    await page.route("**/__axe.js", route => route.fulfill({ path: axe, contentType: "application/javascript" }));
    await page.addScriptTag({ url: "/__axe.js" });
    for (const [width, height] of [[1280, 960], [640, 480], [320, 240]]) {
      await page.setViewportSize({ width, height });
      expect.soft(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      if (width === 640) continue;
      const issues = await page.evaluate(async () => {
        const { violations } = await window.axe.run({
          runOnly: { type: "tag", values: ["wcag2a","wcag2aa","wcag21a","wcag21aa","wcag22aa"] },
        });
        return violations.map(v => [v.id, v.nodes.length, ...v.nodes.slice(0,3).map(n => [n.target, n.failureSummary])]);
      });
      expect.soft(issues, String(width)).toEqual([]);
    }
    await page.evaluate(() => document.documentElement.style.setProperty("font-size", "200%", "important"));
    for (const width of [320, 640, 1024, 1280]) {
      await page.setViewportSize({ width, height: 800 });
      expect.soft(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    }
  });
}

test("mobile keyboard follows links and leaves the menu without an overlay", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const toggle = page.locator(".site-header-menu-toggle");
  await toggle.press("Enter");
  await page.keyboard.press("Tab");
  await expect(page.locator("nav a").first()).toBeFocused();
  await page.locator('.site-header-cart').press("Tab");
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await toggle.press("Space");
  await page.locator('nav a[href="#demos"]').press("Enter");
  await expect(page.locator("#demos")).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.locator(".demo-thumbnail").first()).toBeFocused();
  const thumb = await page.locator(".demo-thumbnail").first().boundingBox();
  const header = await page.locator(".site-header").boundingBox();
  expect(thumb.y).toBeGreaterThan(header.height);
});

test("carousel boundaries, single thumbnail stop and dialog keyboard status", async ({ page }) => {
  await page.goto("/#demos");
  const next = page.locator(".demo-carousel-next");
  await next.press("Enter");
  await expect(page.locator(".demo-carousel [role=status]")).toContainText("2 of 8");
  await expect(page.locator('.demo-thumbnail[tabindex="0"]')).toHaveCount(1);
  for (let i = 2; i < 8; i++) await next.press("Enter");
  await expect(page.locator(".demo-thumbnail").last()).toBeFocused();
  const open = page.locator(".pedal-main-image-button");
  await open.press("Enter");
  await expect(page.locator(".lightbox-close")).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("dialog [role=status]")).toContainText("2 of 2");
  await page.keyboard.press("Escape");
  await expect(open).toBeFocused();
  await open.press("Enter");
  await expect(page.locator("dialog [role=status]")).toContainText("1 of 2");
  await page.keyboard.press("Enter");
  await expect(open).toBeFocused();
});

test("native ranges expose displayed values without live readouts", async ({ page }) => {
  await page.goto("/#simulation");
  await expect(page.getByRole("slider")).toHaveCount(5);
  for (const id of ["base", "sensitivity", "attack", "release"]) {
    const knob = page.locator("#" + id);
    await expect(knob).toHaveAccessibleName(/.+/);
    await knob.press("ArrowRight");
    const text = await page.locator("#" + id + "-value").textContent();
    await expect(knob).toHaveAttribute("aria-valuetext", text + " / 10");
  }
  await expect(page.locator("output:not([aria-hidden=true])")).toHaveCount(0);
  await expect(page.getByRole("meter")).toHaveAttribute("aria-valuetext", "0.05 / 5");
  await page.locator("#input-level").press("ArrowRight");
  await expect(page.locator("#input-level")).toHaveAttribute("aria-valuetext", "0.01 / 1");
  await expect(page.locator("#input-level-live")).toHaveText("0.01");
});

test.describe("touch", () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });
  test("tap adjustments without dragging and gallery navigation", async ({ page }) => {
    await page.goto("/#simulation");
    const knob = page.locator(".knob:has(#base)");
    await knob.tap({ position: { x: 26, y: 12 } });
    await expect(page.locator("#base")).toHaveValue("0.05");
    await knob.tap({ position: { x: 26, y: 40 } });
    await expect(page.locator("#base")).toHaveValue("0");
    await page.locator(".pedal-main-image-button").tap();
    await page.locator(".lightbox-next").tap();
    await expect(page.locator("dialog [role=status]")).toContainText("2 of 2");
    await page.locator(".lightbox-close").tap();
    await page.locator(".demo-indicators button").last().tap();
    await expect(page.locator(".demo-thumbnail").last()).toHaveAttribute("aria-pressed","true");
  });
});

test("motion change clears parallax and stops canvas history scrolling", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const plane = page.locator(".hero-window .photo-plane");
  const offset = () => plane.evaluate(el => {
    const transform = getComputedStyle(el).transform;
    return transform === "none" ? 0 : new DOMMatrixReadOnly(transform).m42;
  });
  await page.evaluate(() => scrollTo({ top: 200, behavior: "instant" }));
  await expect.poll(offset).toBeGreaterThan(0);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(plane).toHaveCSS("transform", "none");
  // Chromium can retain style="" after cleanup. Check declarations and rendered motion.
  expect(await plane.evaluate(el => el.style.length)).toBe(0);
  const transforms = await plane.evaluate(async el => {
    const frames = [];
    for (const top of [120, 160, 200]) {
      scrollTo({ top, behavior: "instant" });
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      frames.push(getComputedStyle(el).transform);
    }
    return frames;
  });
  expect(transforms).toEqual(["none", "none", "none"]);
  await expect(page.locator(".logo-intro")).toHaveCount(0);
  await expect(page.locator(".particle-toggle")).toBeHidden();
  const canvas = page.locator(".dynamics-transition");
  await canvas.scrollIntoViewIfNeeded();
  await page.locator("#base").evaluate(el => { el.value = "2"; el.dispatchEvent(new Event("input")); });
  await expect(page.locator("#current-output")).toHaveText("2.00");
  await expect.poll(() => canvas.evaluate(el => el.width)).toBeGreaterThan(300);
  const pixels = () => canvas.evaluate(el => el.toDataURL());
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  const before = await pixels();
  await page.waitForTimeout(150);
  expect(await pixels() === before).toBe(true);

  await page.evaluate(() => scrollTo({ top: 200, behavior: "instant" }));
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect.poll(offset).toBeGreaterThan(0);
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  await expect.poll(offset).toBe(0);
});

test("mobile cart keyboard activation and SDK timeout status", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.clock.install();
  await mockCheckout(page, { timeout: true });
  const toggle = page.locator(".site-header-menu-toggle");
  await toggle.press("Enter");
  await page.locator(".site-header-cart").press("Enter");
  await expect(toggle).toBeFocused();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  const status = page.locator("#checkout-load-status");
  await expect(status).toHaveText("Loading shopping cart...");
  await page.clock.fastForward(13000);
  await expect(status).toContainText("could not load");
});

test("local quantity bounds and accessible names without enabling checkout", async ({ page }) => {
  await page.goto("/#pedal");
  await page.locator(".pedal-purchase-controls").evaluate(el => { el.hidden = false; });
  const quantity = page.getByRole("spinbutton", { name: "Quantity" });
  const decrease = page.getByRole("button", { name: "Decrease quantity" });
  const increase = page.getByRole("button", { name: "Increase quantity" });
  await expect(decrease).toBeDisabled();
  await increase.press("Space");
  await expect(quantity).toHaveValue("2");
  await quantity.press("ArrowDown");
  await expect(decrease).toBeDisabled();
  await quantity.fill(await quantity.getAttribute("max"));
  await expect(increase).toBeDisabled();
  await expect(page.locator("#weltgeist-add-to-cart")).toBeDisabled();
});
