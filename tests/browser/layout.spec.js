import { test, expect } from "./fixtures.js";

for (const width of [320, 390, 768, 1024, 1440]) {
  test.describe(width + "px", () => {
    test.use({ viewport: { width, height: 900 }, isMobile: width <= 768, hasTouch: width <= 768 });

    test("page widths and reachable controls", async ({ page }) => {
      for (const path of ["/imprint.html", "/privacy.html", "/weltgeist-manual.html", "/"]) {
        // Let stylesheet backgrounds finish before the next navigation can
        // cancel them. Keep the fixture's failed-request assertion intact.
        await page.goto(path, { waitUntil: path === "/" ? "load" : "networkidle" });
        await page.evaluate(() => document.fonts.ready);
        expect(await page.evaluate(() => document.documentElement.scrollWidth), path).toBeLessThanOrEqual(width);
      }
      const controls = [
        width <= 768 ? ".site-header-menu-toggle" : ".site-header-cart",
        ".pedal-main-image-button", ".demo-carousel-next", "#input-level",
        ".knob:has(#attack)", "#invert", "#compatibility",
      ];
      for (const selector of controls) {
        const control = page.locator(selector);
        await control.evaluate(el => el.scrollIntoView({ block: "center", behavior: "instant" }));
        await expect(control).toBeInViewport({ ratio: .95 });
        await control.click({ trial: true, timeout: 4000 });
        const box = await control.boundingBox();
        expect(box.x, selector).toBeGreaterThanOrEqual(-1);
        expect(box.x + box.width, selector).toBeLessThanOrEqual(width + 1);
      }
    });

    test("@visual landing and simulation controls", async ({ page }) => {
      await page.goto("/");
      await page.evaluate(async () => {
        await document.fonts.ready;
        await document.querySelector(".landing-photo").decode();
      });
      const options = { animations: "disabled", maxDiffPixelRatio: .002, timeout: 10000 };
      await expect(page).toHaveScreenshot("landing-" + width + ".png", options);
      await expect(page.locator(".simulation-controls-group")).toHaveScreenshot("controls-" + width + ".png", options);
    });
  });
}
