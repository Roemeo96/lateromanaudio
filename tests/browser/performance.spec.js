import { test, expect } from "./fixtures.js";

test("particle canvas initialization can recover after a failed transfer", async ({ page }) => {
  await page.addInitScript(()=>{
    const transfer = HTMLCanvasElement.prototype.transferControlToOffscreen;
    HTMLCanvasElement.prototype.transferControlToOffscreen = function() {
      if (this.parentElement?.id === "hero-particles" && !window.failedOnce) {
        window.failedOnce = true;
        throw new Error("simulate transfer failure");
      }
      return transfer.call(this);
    };
  });
  await page.emulateMedia({reducedMotion:"no-preference"});
  const warning = page.waitForEvent("console",msg=>msg.text().includes("Section particles could not be loaded"));
  await page.goto("/");
  await warning;
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.evaluate(()=>new Promise(requestAnimationFrame));
  await page.emulateMedia({reducedMotion:"no-preference"});
  const canvas = page.locator("#hero-particles canvas");
  await expect(canvas).toHaveCount(1);
  await expect(canvas).toHaveAttribute("width","1440");
});

test("cached navigation follows reflow, resize and document end", async ({ page }) => {
  await page.goto("/");
  const active = page.locator("nav [aria-current=location]");
  for (const width of [1440,390]) {
    await page.setViewportSize({ width, height: 844 });
    await page.evaluate(() => {
      document.querySelector("#pedal").scrollIntoView({behavior:"instant"});
    });
    await expect(active).toHaveAttribute("href","#pedal");
    await page.evaluate(() => {
      document.body.style.overflowAnchor = "none";
      document.querySelector("#introduction").style.paddingBottom = "400px";
    });
    await expect(active).toHaveAttribute("href","#introduction");
    await page.evaluate(() => {
      document.querySelector("#introduction").style.paddingBottom = "";
      scrollTo({top:document.body.scrollHeight,behavior:"instant"});
    });
    await expect(active).toHaveAttribute("href","#specifications");
    await expect(page.locator("body")).toHaveClass(/past-purchase/);
  }
});

test("desktop parallax follows scroll and clears at the mobile breakpoint", async ({ page }) => {
  await page.emulateMedia({ reducedMotion:"no-preference" });
  await page.goto("/");
  const plane = page.locator(".hero-window .photo-plane");
  await expect(page.locator(".hero-window")).toHaveClass(/photo-in-view/);
  await page.evaluate(()=>scrollTo({top:200,behavior:"instant"}));
  await expect.poll(()=>plane.evaluate(el=>new DOMMatrix(el.style.transform).m42)).toBeGreaterThan(0);
  await page.setViewportSize({ width:390, height:844 });
  await expect(plane).not.toHaveAttribute("style");
});

test("particle repulsion and visibility changes reuse one canvas", async ({ page }) => {
  await page.addInitScript(()=>{
    // Track circles in draw order so we can choose one away from wraparound.
    const ctx = OffscreenCanvasRenderingContext2D.prototype;
    const transfer = HTMLCanvasElement.prototype.transferControlToOffscreen;
    let hero;
    HTMLCanvasElement.prototype.transferControlToOffscreen = function() {
      const canvas = transfer.call(this);
      if (this.parentElement?.id === "hero-particles") hero = canvas;
      return canvas;
    };
    const clear = ctx.clearRect, transform = ctx.setTransform;
    window.samples = [];
    ctx.clearRect = function(...args) {
      if (this.canvas === hero) samples.push([]);
      return clear.apply(this,args);
    };
    ctx.setTransform = function(...args) {
      if (this.canvas === hero) samples.at(-1)?.push(args.slice(4));
      return transform.apply(this,args);
    };
  });
  await page.emulateMedia({reducedMotion:"no-preference"});
  await page.goto("/");
  await page.locator("#hero-particles").evaluate(el=>el.scrollIntoView({behavior:"instant",block:"center"}));
  const canvas = page.locator("#hero-particles canvas");
  await expect(canvas).toBeVisible();
  await expect.poll(()=>page.evaluate(()=>samples.length)).toBeGreaterThan(3);
  const displacement = await canvas.evaluate(async el=>{
    const start = samples.length;
    const index = samples.at(-1).findIndex(([x,y]) =>
      x > 80 && x < el.width-80 && y > 10 && y < el.height-10);
    const [x,y] = samples.at(-1)[index];
    const rect = el.getBoundingClientRect();
    const sign = x > el.width/2 ? 1 : -1;
    el.dispatchEvent(new PointerEvent("pointermove", {
      bubbles:true,
      pointerType:"mouse", clientX:rect.left+x-sign*60, clientY:rect.top+y,
    }));
    for (let i=0;i<60 && samples.length < start+5;i++) await new Promise(requestAnimationFrame);
    return sign*(samples[start+4][index][0]-x);
  });
  expect(displacement).toBeGreaterThan(8);
  for (const mode of ["hidden","reduced","manual","offscreen"]) {
    const change = async paused => {
      if (mode === "manual") {
        const toggle = page.locator(".site-header .particle-toggle");
        await expect(toggle).toHaveCount(1);
        await toggle.press("Space");
        await expect(toggle).toHaveAttribute("aria-pressed", String(paused));
        return;
      }
      if (mode === "reduced") return page.emulateMedia({reducedMotion:paused?"reduce":"no-preference"});
      await page.evaluate(({paused, mode})=>{
        if (mode === "hidden") {
          Object.defineProperty(document,"hidden",{configurable:true,value:paused});
          document.dispatchEvent(new Event("visibilitychange"));
        } else {
          document.querySelector(paused?"#demos":"#hero-particles")
            .scrollIntoView({behavior:"instant",block:"center"});
        }
      },{paused,mode});
    };
    await change(true);
    await page.waitForTimeout(150);
    const count = await page.evaluate(()=>samples.length);
    await page.waitForTimeout(150);
    expect(await page.evaluate(()=>samples.length),mode).toBe(count);
    await change(false);
    await expect.poll(()=>page.evaluate(()=>samples.length)).toBeGreaterThan(count);
    await expect(canvas).toHaveCount(1);
  }
});

test.describe("mobile particle control", () => {
  test.use({ viewport: { width: 320, height: 740 }, hasTouch: true });

  test("pause survives scrolling and motion changes before the second canvas loads", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/");
    const toggle = page.getByRole("button", { name: "Pause particles" });
    const canvas = page.locator("#simulation-particles canvas");
    await expect(page.locator(".particle-toggle")).toHaveCount(1);
    await expect(page.locator(".site-header-menu-toggle")).toHaveAttribute("aria-expanded", "false");
    await expect(toggle).toBeInViewport();
    await expect(toggle).toHaveCSS("width", "44px");
    await toggle.tap();
    await expect(toggle).toHaveAttribute("title", "Resume particles");
    await expect(toggle.locator("path").last()).toBeVisible();
    await page.locator("#simulation-particles").evaluate(el => el.scrollIntoView({ behavior: "instant" }));
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(toggle).toBeHidden();
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await expect(toggle).toHaveAttribute("aria-pressed", "true");
    await expect(canvas).toHaveCount(0);
    await toggle.tap();
    await expect(toggle).toHaveAttribute("aria-pressed", "false");
    await expect(canvas).toBeVisible();
  });
});
