import { test, expect } from "./fixtures.js";

test.use({
  realViewer: true,
  hasTouch: true,
  launchOptions: { args: ["--enable-unsafe-swiftshader"] },
});
test("viewer and GLB load only near product, then enable views", async ({ page }) => {
  test.setTimeout(60000);
  await page.setViewportSize({ width: 390, height: 844 });
  const assets = [];
  page.on("request", r => {
    if (/model-viewer-.*\.js|weltgeist\.glb|forest\.hdr/.test(r.url())) assets.push(r.url());
  });
  await page.goto("/");
  await expect(page.locator("model-viewer")).not.toBeInViewport();
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  expect(assets).toEqual([]);
  await page.locator("model-viewer").scrollIntoViewIfNeeded();
  const controls = page.locator('[data-view="controls"]');
  await expect(controls).toBeEnabled({ timeout: 40000 });
  for (const asset of ["model-viewer-", "weltgeist.glb", "forest.hdr"]) {
    expect(assets.filter(url => url.includes(asset))).toHaveLength(1);
  }
  const viewer = page.locator("model-viewer");
  expect(await viewer.evaluate(el => el.model.materials.length)).toBe(35);
  for (const [view, azimuth, polar] of [
    ["controls", 0, 2], ["connections", 180, 58], ["perspective", -12, 54],
    ["controls", 0, 2], ["reset", -12, 54],
  ]) {
    await page.locator('[data-view="' + view + '"]').click();
    const active = view === "reset" ? "perspective" : view;
    await expect(page.locator('[data-view="' + active + '"]')).toHaveAttribute("aria-pressed", "true");
    await expect.poll(() => viewer.evaluate(el => {
      const { theta, phi } = el.getCameraOrbit();
      return [Math.round(theta * 180 / Math.PI + 360) % 360, Math.round(phi * 180 / Math.PI)];
    }), { timeout: 10000 }).toEqual([(azimuth + 360) % 360, polar]);
  }
  const perspective = page.locator('[data-view="perspective"]');
  await perspective.press("Shift+Tab");
  await expect.poll(() => viewer.evaluate(el => document.activeElement === el)).toBe(true);
  await page.keyboard.press("ArrowRight");
  await expect(perspective).toHaveAttribute("aria-pressed", "false");
  await expect.poll(() => viewer.evaluate(el => Math.round(el.getCameraOrbit().theta * 180 / Math.PI))).not.toBe(-12);
  await page.keyboard.press("Tab");
  await expect(perspective).toBeFocused();
  await controls.tap();
  await expect(controls).toHaveAttribute("aria-pressed", "true");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.locator('[data-view="connections"]').press("Enter");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect.poll(() => viewer.evaluate(el => Math.round(Math.abs(el.getCameraOrbit().theta * 180 / Math.PI)))).toBe(180);
  await page.locator('[data-view="reset"]').press("Enter");
  await expect(perspective).toHaveAttribute("aria-pressed", "true");
});
