// Run against an existing production build. Output always goes outside dist.
import { chromium } from "@playwright/test";
import { preview } from "vite";
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve, join } from "node:path";
import assert from "node:assert/strict";

const [, , directory, model, environment] = process.argv;
if (!directory) throw Error("Usage: node tests/render-model.mjs OUTPUT [GLB HDR]");
mkdirSync(directory, { recursive: true });
const host = "127.0.0.1";
const server = await preview({
  build: { outDir: resolve(process.env.MODEL_BUILD || "dist") },
  preview: { host, port: 4298, strictPort: true },
});
const browser = await chromium.launch({ args: ["--enable-unsafe-swiftshader"] });
const url = "http://" + host + ":4298";
const results = [];
const frames = () => new Promise(resolve => requestAnimationFrame(() =>
  requestAnimationFrame(() => requestAnimationFrame(resolve))));
try {
  for (let i = 0; i < (model ? 1 : 3); i++) {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
    page.setDefaultTimeout(60000);
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    page.on("requestfailed", r => errors.push(r.url()));
    await page.route(/^https?:/, route => {
      const request = new URL(route.request().url());
      if (request.origin !== url) {
        errors.push(request.href);
        return route.abort();
      }
      if (model && request.pathname === "/models/weltgeist.glb") {
        return route.fulfill({ path: resolve(model), contentType: "model/gltf-binary" });
      }
      if (environment && request.pathname.endsWith("/forest.hdr")) {
        return route.fulfill({ path: resolve(environment), contentType: "application/octet-stream" });
      }
      return route.continue();
    });
    await page.goto(url);
    const viewer = page.locator("model-viewer");
    await page.evaluate(frames);
    await viewer.evaluate(el => {
      window.start = performance.now();
      el.addEventListener("load", () => { window.loadedMs = performance.now() - window.start; }, { once: true });
      el.scrollIntoView({ block: "center", behavior: "instant" });
    });
    await page.waitForFunction(() => window.loadedMs || !document.querySelector("#model-load-status").hidden);
    assert(await viewer.evaluate(el => el.loaded), "Model failed to load");
    await page.evaluate(frames);
    const stats = await viewer.evaluate(el => ({
      load: window.loadedMs, settled: performance.now() - window.start,
      materials: el.model.materials.map(m => m.name),
      requests: performance.getEntriesByType("resource").filter(r => r.startTime >= window.start)
        .map(r => [r.name.split("/").pop(), r.transferSize, r.duration]),
    }));
    results.push(stats);
    console.log("load / +3 frames", stats.load, stats.settled, stats.requests);
    if (!i) {
      await viewer.evaluate(el => { el.constructor.minimumRenderScale = 1; });
      const cameras = {};
      for (const [name, view, target, fov] of [
        ["perspective", "perspective"], ["controls", "controls"], ["connections", "connections"],
        ["labels", "controls", "0m 0.034m -0.015m", 10],
        ["leds", "controls", "0m 0.034m 0m", 7],
        ["finish", "perspective", "0.024m 0.034m 0.024m", 9],
        ["reset", "reset"],
      ]) {
        await page.locator('[data-view="' + view + '"]').click();
        await page.evaluate(frames);
        if (target) {
          await viewer.evaluate((el, [target, fov]) => {
            el.cameraTarget = target;
            el.fieldOfView = fov + "deg";
            el.jumpCameraToGoal();
          }, [target, fov]);
          await page.evaluate(frames);
        }
        const { image, camera } = await viewer.evaluate(el => {
          const {theta, phi, radius} = el.getCameraOrbit();
          const {x,y,z} = el.getCameraTarget();
          return { image: el.toDataURL("image/png"), camera: [theta, phi, radius, x, y, z, el.getFieldOfView()] };
        });
        cameras[name] = camera;
        writeFileSync(join(directory, name + ".png"), Buffer.from(image.split(",")[1], "base64"));
      }
      writeFileSync(join(directory, "cameras.json"), JSON.stringify(cameras, null, 2));
    }
    assert.deepEqual(errors, []);
    await page.close();
  }
  writeFileSync(join(directory, "timings.json"), JSON.stringify(results, null, 2));
} finally {
  await browser.close();
  await server.close();
}
