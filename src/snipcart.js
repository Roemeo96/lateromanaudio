// Dormant test-mode adapter. The presentation entry deliberately does not import it.
// https://docs.snipcart.com/v3/setup/installation
const version = "3.9.1";
const base = "https://cdn.snipcart.com/themes/v" + version + "/default/snipcart.";
const integrity = {
  js: "sha384-n2xx6j+PqRrvT/sfCKPHDrr4ITXhueFjcjAojPlj0T2o5ZlOI+fhIJmefvM69uZ1",
  css: "sha384-Le6d9wYYVdcNJfif6Dpo/wu0GUsFPThlk0ZyTTN/uf3o+0Q9f18FoG0Yim7VFQZ2",
};

let initialized = false;
export function initializeCheckout(config) {
  if (initialized) return;
  const status = document.getElementById("checkout-load-status");
  if (!status) throw Error("Missing checkout status");
  initialized = true;
  let state = "idle";
  let timer;
  let pending;
  let styled = false;
  let ready = false;

  function fail() {
    clearTimeout(timer);
    state = "failed";
    pending = null;
    status.textContent = "The shopping cart could not load. Reload the page to try again.";
  }

  function complete() {
    if (state !== "loading" || !ready || !styled) return;
    clearTimeout(timer);
    state = "ready";
    status.textContent = "";
    const trigger = pending;
    pending = null;
    // Allow SDK handlers to finish registering before replaying exactly once.
    setTimeout(() => {
      if (trigger.isConnected && !trigger.disabled) trigger.click();
    }, 0);
  }

  function load() {
    if (config?.mode !== "test" || config.currency !== "EUR" ||
        typeof config.publicApiKey !== "string" || !/^[A-Za-z0-9+/=_-]{24,160}$/.test(config.publicApiKey) ||
        window.Snipcart || window.SnipcartSettings || document.getElementById("snipcart")) {
      fail();
      return;
    }
    state = "loading";
    status.textContent = "Loading shopping cart...";
    timer = setTimeout(fail, 12000);
    window.SnipcartSettings = {
      version, publicApiKey: config.publicApiKey, currency: config.currency.toLowerCase(),
      loadStrategy: "manual", modalStyle: "side",
    };
    const root = document.createElement("div");
    root.id = "snipcart";
    root.hidden = true;
    document.body.append(root);

    document.addEventListener("snipcart.ready", async () => {
      if (state !== "loading") return;
      try {
        await window.Snipcart.api.session.setLanguage(document.documentElement.lang);
        ready = true;
        complete();
      } catch {
        fail();
      }
    }, { once: true });

    const css = document.createElement("link");
    css.rel = "stylesheet";
    css.integrity = integrity.css;
    css.crossOrigin = "anonymous";
    css.href = base + "css";
    css.onload = () => { styled = true; complete(); };
    css.onerror = fail;
    const script = document.createElement("script");
    script.async = true;
    script.integrity = integrity.js;
    script.crossOrigin = "anonymous";
    script.src = base + "js";
    script.onerror = fail;
    document.head.prepend(css);
    document.head.append(script);
  }

  for (const action of document.querySelectorAll("button.sticky-purchase")) {
    action.addEventListener("click", () => document.querySelector(".snipcart-add-item")?.click());
  }

  document.addEventListener("click", event => {
    const trigger = event.target.closest(".snipcart-checkout, .snipcart-add-item");
    if (!trigger) return;
    if (trigger.matches(".snipcart-add-item")) {
      const quantity = document.getElementById("weltgeist-quantity");
      if (!quantity?.value || !quantity.checkValidity()) {
        event.preventDefault();
        event.stopImmediatePropagation();
        quantity?.reportValidity();
        return;
      }
      trigger.dataset.itemQuantity = quantity.value;
    }
    if (state === "ready") return;
    event.preventDefault();
    event.stopImmediatePropagation();
    if (state !== "idle" || trigger.disabled) return;
    pending = trigger;
    load();
  }, true);
}
