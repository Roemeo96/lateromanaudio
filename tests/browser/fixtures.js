import { test as base, expect } from "@playwright/test";

export { expect };
export const test = base.extend({
  realViewer: [false, { option: true }],
  page: async ({ page, baseURL, realViewer }, use) => {
    const errors = [];
    await page.exposeFunction("recordPolicyViolation", directive => errors.push("CSP: " + directive));
    await page.addInitScript(() => document.addEventListener("securitypolicyviolation", event => {
      window.recordPolicyViolation(event.effectiveDirective);
    }));
    page.on("pageerror", e => errors.push(e.stack ?? e.message));
    page.on("console", msg => {
      if (msg.type() === "error") errors.push(msg.text());
    });
    page.on("response", r => {
      if (r.status() >= 400) errors.push(r.status() + " " + r.url());
    });
    page.on("requestfailed", r => errors.push(r.failure().errorText + " " + r.url()));
    await page.context().route(/^https?:/, route => {
      if (new URL(route.request().url()).origin === baseURL) return route.continue();
      errors.push("Unexpected external request " + route.request().url());
      return route.abort();
    });
    await page.addInitScript(enableViewer => {
      // Keep scroll tests independent of GPU support and model download.
      if (!enableViewer) {
        const original = HTMLCanvasElement.prototype.getContext;
        HTMLCanvasElement.prototype.getContext = function(type, ...args) {
          return type === "webgl2" ? null : original.call(this, type, ...args);
        };
      }
      navigator.mediaDevices.getUserMedia = async () => {
        throw new DOMException("Test permission denied", "NotAllowedError");
      };
    }, realViewer);
    await use(page);
    expect(errors, "Browser errors and failed requests").toEqual([]);
  },
});
