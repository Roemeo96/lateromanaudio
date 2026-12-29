import { readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { presentationHeaders } from "../../scripts/headers.mjs";

export const testConfig = { mode: "test", currency: "EUR", publicApiKey: "mock".repeat(12) };

// Only this isolated page gets an SDK adapter, CSP delta and synthetic SRI hashes.
export async function mockCheckout(page, { config = testConfig, timeout = false, block } = {}) {
  const origin = "http://127.0.0.1:4297";
  const cdn = "https://cdn.snipcart.com";
  const assets = {
    js: timeout ? "/* ready never fires */" : `
      window.cartClicks = 0;
      window.Snipcart = { api: { session: { setLanguage(lang) { window.cartLang = lang; } } } };
      document.addEventListener("click", e => {
        if (e.target.closest(".snipcart-checkout")) window.cartClicks++;
        const add = e.target.closest(".snipcart-add-item");
        if (add) window.mockItem = { ...add.dataset };
      });
      document.dispatchEvent(new Event("snipcart.ready"));
      document.dispatchEvent(new Event("snipcart.ready"));
    `,
    css: "/* mock checkout */",
  };
  const requests = [];
  let adapter = await readFile(new URL("../../src/snipcart.js", import.meta.url), "utf8");
  for (const [ext, body] of Object.entries(assets)) {
    const hash = createHash("sha384").update(body).digest("base64");
    adapter = adapter.replace(new RegExp(ext + ': "sha384-[^"]+'), ext + ': "sha384-' + hash);
    await page.route(cdn + "/themes/v3.9.1/default/snipcart." + ext, route => {
      requests.push(ext);
      return route.fulfill({
        headers: { "access-control-allow-origin": origin },
        contentType: ext === "js" ? "application/javascript" : "text/css", body,
      });
    });
  }
  await page.route("**/__checkout.js", route => route.fulfill({ contentType: "application/javascript", body: adapter }));
  await page.route(origin + "/", async route => {
    const response = await route.fetch();
    const policy = presentationHeaders["Content-Security-Policy"]
      .replace("script-src 'self'", "script-src 'self' " + cdn + "/themes/v3.9.1/default/snipcart.js")
      .replace("style-src-elem 'self'", "style-src-elem 'self' " + cdn + "/themes/v3.9.1/default/snipcart.css");
    await route.fulfill({ response, headers: { ...response.headers(), "content-security-policy": policy } });
  });
  await page.goto("/");
  await page.evaluate(async ({ config, block }) => {
    const { initializeCheckout } = await import("/__checkout.js");
    const cart = document.querySelector(".site-header-cart");
    cart.classList.add("snipcart-checkout");
    // Simulate a resource error without permitting any external traffic.
    if (block) {
      const method = block === "css" ? "prepend" : "append";
      const head = document.head;
      const original = head[method].bind(head);
      head[method] = el => {
        if ((el.src || el.href || "").endsWith("snipcart." + block)) {
          queueMicrotask(() => el.dispatchEvent(new Event("error")));
        } else original(el);
      };
    }
    initializeCheckout(config);
    initializeCheckout(config);
  }, { config, block });
  return requests;
}
