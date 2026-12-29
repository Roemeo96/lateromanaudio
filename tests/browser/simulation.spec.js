import { test, expect } from "./fixtures.js";

test.beforeEach(async ({ page }) => {
  await page.goto("/#simulation");
  await expect(page.locator("#input-level")).toHaveValue("0");
});

test("knob keyboard values, base, invert, input response and decay", async ({ page }) => {
  for (const id of ["base", "sensitivity", "attack", "release"]) {
    const input = page.locator("#" + id);
    await input.press("End");
    await expect(input).toHaveAttribute("aria-valuetext", "10.0 / 10");
    await expect(page.locator("#" + id + "-value")).toHaveText("10.0");
    await input.press("Home");
    await expect(input).toHaveAttribute("aria-valuetext", "0.0 / 10");
  }
  const output = page.locator("#current-output");
  await page.locator("#base").press("ArrowRight");
  await expect(output).toHaveText("0.05");
  await page.locator("#invert").check();
  await expect(output).toHaveText("4.95");
  await page.locator("#invert").uncheck();
  await page.locator("#base").press("Home");
  await page.locator("#attack").press("End");
  const input = page.locator("#input-level");
  await input.press("End");
  await expect(input).toHaveValue("1");
  const level = () => output.textContent().then(Number);
  await expect.poll(level).toBeGreaterThan(0);
  expect(await level()).toBeLessThanOrEqual(.5);
  await page.locator("#sensitivity").press("End");
  await expect.poll(level).toBeGreaterThan(1);
  await input.press("Home");
  await expect(output).toHaveText("0.00");
});

test("the real canvas stops offscreen and resumes a moving signed waveform", async ({ page }) => {
  // This case exercises the scrolling waveform, not the reduced-motion level display.
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const canvas = page.locator(".dynamics-transition");
  await canvas.evaluate(el => {
    const ctx = el.getContext("2d");
    const clear = ctx.clearRect.bind(ctx);
    const line = ctx.lineTo.bind(ctx);
    const stroke = ctx.stroke.bind(ctx);
    window.wave = { frames: 0 };
    let path, min, max;
    ctx.clearRect = (...args) => {
      path = 0;
      min = Infinity;
      max = -Infinity;
      clear(...args);
    };
    ctx.lineTo = (x, y) => {
      if (!path) {
        min = Math.min(min, y);
        max = Math.max(max, y);
      }
      line(x, y);
    };
    ctx.stroke = () => {
      if (path++ === 0) window.wave = { frames: window.wave.frames + 1, min, max };
      stroke();
    };
  });
  await page.locator("#input-level").press("End");
  const show = () => canvas.evaluate(el => el.scrollIntoView({ block: "center", behavior: "instant" }));
  await show();
  await page.waitForFunction(() => window.wave.max - window.wave.min > 80);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await expect(canvas).not.toBeInViewport();
  const sample = () => page.evaluate(async () => {
    for (let i = 0; i < 6; i++) await new Promise(requestAnimationFrame);
    return { frames: window.wave.frames, output: document.querySelector("#current-output").textContent };
  });
  const before = await sample();
  const after = await sample();
  expect(after.frames).toBe(before.frames);
  expect(after.output).not.toBe("0.00");
  await show();
  await page.waitForFunction(n => window.wave.frames > n + 1 && window.wave.max - window.wave.min > 80, after.frames);
});

test("microphone denial restores manual input", async ({ page }) => {
  await page.locator("#input-level").press("ArrowRight");
  // Permission denial immediately deselects the radio.
  await page.locator('[value="live"]').click();
  await expect(page.locator("#live-audio-status")).toHaveText("Audio input access denied.");
  await expect(page.locator('[value="manual"]')).toBeChecked();
  await expect(page.locator("#input-level")).toBeEnabled();
  await expect(page.locator("#input-level")).toHaveValue("0.01");
});

async function installMicrophone(page, delayed = false) {
  await page.evaluate(delayed => {
    const generator = new AudioContext();
    window.sessions = [];
    window.AudioContext = class extends AudioContext {
      constructor() {
        super();
        window.sessions.at(-1).context = this;
      }
    };
    navigator.mediaDevices.getUserMedia = async () => {
      const { stream } = generator.createMediaStreamDestination();
      stream.addTrack(stream.getAudioTracks()[0].clone());
      window.sessions.push({ stream });
      if (delayed) await new Promise(resolve => { window.grant = resolve; });
      return stream;
    };
  }, delayed);
}

async function expectReleased(page, count) {
  await expect.poll(() => page.evaluate(() => window.sessions.map(({ context, stream }) =>
    [context?.state, ...stream.getTracks().map(track => track.readyState)]
  ))).toEqual(Array(count).fill(["closed", "ended", "ended"]));
  await expect(page.locator("#input-level")).toBeEnabled();
}

test("steady silent audio leaves displayed text, SVG and meter untouched", async ({ page }) => {
  await installMicrophone(page);
  await page.locator('[value="live"]').check();
  await expect(page.locator("#input-level")).toBeDisabled();
  const changes = await page.evaluate(async () => {
    let count = 0;
    const observer = new MutationObserver(records => { count += records.length; });
    for (const id of ["input-level-live", "current-input", "current-output", "expression-pedal-treadle",
      "expression-position-meter", "expression-position-meter-fill"]) {
      observer.observe(document.getElementById(id), { childList: true, attributes: true });
    }
    for (let i = 0; i < 8; i++) await new Promise(requestAnimationFrame);
    observer.disconnect();
    return count;
  });
  expect(changes).toBe(0);
  await page.locator('[value="manual"]').check();
  await expectReleased(page, 1);
});

test("synthetic microphone stream is stopped on return to manual", async ({ page }) => {
  await installMicrophone(page);
  for (let cycle = 1; cycle <= 3; cycle++) {
    await page.locator('[value="live"]').check();
    await expect(page.locator("#input-level")).toBeDisabled();
    await page.locator('[value="manual"]').check();
    await expectReleased(page, cycle);
  }
});

test("visibility changes suspend and resume only the active microphone context", async ({ page }) => {
  await installMicrophone(page);
  const setHidden = hidden => page.evaluate(value => {
    Object.defineProperty(document, "hidden", { configurable: true, value });
    document.dispatchEvent(new Event("visibilitychange"));
  }, hidden);
  const state = () => page.evaluate(() => window.sessions[0].context.state);
  await page.locator('[value="live"]').check();
  await expect(page.locator("#input-level")).toBeDisabled();
  await setHidden(true);
  await expect.poll(state).toBe("suspended");
  await setHidden(false);
  await expect.poll(state).toBe("running");
  await page.locator('[value="manual"]').check();
  await expectReleased(page, 1);
});

test("permission granted after switching back cannot reactivate live input", async ({ page }) => {
  await installMicrophone(page, true);
  await page.locator("#input-level").press("ArrowRight");
  await page.locator('[value="live"]').check();
  await page.waitForFunction(() => typeof window.grant === "function");
  await page.locator('[value="manual"]').check();
  await page.evaluate(() => window.grant());
  await expectReleased(page, 1);
  await expect(page.locator('[value="manual"]')).toBeChecked();
  await expect(page.locator("#input-level")).toHaveValue("0.01");
});

test("a disconnect error does not prevent context closure or allow later samples", async ({ page }) => {
  await installMicrophone(page);
  await page.evaluate(() => {
    const fault = new Error("simulated disconnect failure");
    const report = console.error;
    console.error = (...args) => {
      if (args[1] === fault) window.faultReported = true;
      else report(...args);
    };
    MediaStreamAudioSourceNode.prototype.disconnect = () => { throw fault; };
    window.reads = 0;
    AnalyserNode.prototype.getFloatTimeDomainData = samples => {
      window.reads++;
      samples.fill(.5);
    };
  });
  await page.locator('[value="live"]').check();
  await expect(page.locator("#input-level")).toHaveValue("1");
  await page.locator('[value="manual"]').check();
  await expectReleased(page, 1);
  expect(await page.evaluate(() => window.faultReported)).toBe(true);
  const reads = await page.evaluate(() => window.reads);
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  expect(await page.evaluate(() => window.reads)).toBe(reads);
  await expect(page.locator("#input-level")).toHaveValue("0");
});

for (const touch of [false, true]) {
  test.describe(touch ? "touch" : "mouse", () => {
    test.use({
      hasTouch: touch, isMobile: touch, reducedMotion: "no-preference",
      viewport: { width: touch ? 390 : 1440, height: 844 },
    });

    test("paper press ramps and releases, controls never pulse", async ({ page }) => {
      const cdp = await page.context().newCDPSession(page);
      const input = page.locator("#input-level");
      const press = async target => {
        await target.evaluate(el => el.scrollIntoView({ block: "center", behavior: "instant" }));
        const box = await target.boundingBox();
        const point = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
        if (touch) {
          await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [point] });
        } else {
          await page.mouse.move(point.x, point.y);
          await page.mouse.down();
        }
        return point;
      };
      const release = () => touch
        ? cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] })
        : page.mouse.up();
      await press(page.locator("#simulation-heading"));
      await expect(input).toHaveValue("1");
      await release();
      await expect(input).toHaveValue("0");

      // Observe all intermediate frames, including a pulse that ends before pointerup.
      await input.evaluate(el => {
        window.peak = 0;
        function sample() {
          window.peak = Math.max(window.peak, el.valueAsNumber);
          requestAnimationFrame(sample);
        }
        sample();
      });
      for (const selector of [".knob:has(#base)", ".knob:has(#sensitivity)", ".knob:has(#attack)",
        ".knob:has(#release)", "#invert", 'input[value="manual"]']) {
        const { x, y } = await press(page.locator(selector));
        await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
        if (selector === ".knob:has(#base)") {
          if (touch) {
            await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x, y: y - 40 }] });
          } else {
            await page.mouse.move(x, y - 40);
          }
        }
        await release();
      }
      await expect(page.locator("#base")).toHaveValue("1");
      await expect(page.locator("#invert")).toBeChecked();
      expect(await page.evaluate(() => window.peak)).toBe(0);
    });
  });
}
