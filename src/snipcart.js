import { productCurrency } from "./product.js";

export function initializeCheckout() {
  window.SnipcartSettings = {
    publicApiKey: 'MTNhNWRhYzUtMDA0Ny00YWYzLThmYTQtMzc3NTI3Mjk0ZTFlNjM5MjA5OTYwOTkzNTE5MjA4',
    loadStrategy: "manual",
    modalStyle: "side",
    currency: productCurrency.toLowerCase()
  };

  // Snipcart's embedded loader keeps the SDK deferred until the first shop action.
  (function(){var c,d;(d=(c=window.SnipcartSettings).version)!=null||(c.version="3.0");var s,S;(S=(s=window.SnipcartSettings).timeoutDuration)!=null||(s.timeoutDuration=2750);var l,p;(p=(l=window.SnipcartSettings).domain)!=null||(l.domain="cdn.snipcart.com");var w,u;(u=(w=window.SnipcartSettings).protocol)!=null||(w.protocol="https");var m,g;(g=(m=window.SnipcartSettings).loadCSS)!=null||(m.loadCSS=!0);var y=window.SnipcartSettings.version.includes("v3.0.0-ci")||window.SnipcartSettings.version!="3.0"&&window.SnipcartSettings.version.localeCompare("3.4.0",void 0,{numeric:!0,sensitivity:"base"})===-1,f=["focus","mouseover","touchmove","scroll","keydown"];window.LoadSnipcart=o;document.readyState==="loading"?document.addEventListener("DOMContentLoaded",r):r();function r(){window.SnipcartSettings.loadStrategy?window.SnipcartSettings.loadStrategy==="on-user-interaction"&&(f.forEach(function(t){return document.addEventListener(t,o)}),setTimeout(o,window.SnipcartSettings.timeoutDuration)):o()}var a=!1;function o(){if(a)return;a=!0;let t=document.getElementsByTagName("head")[0],n=document.querySelector("#snipcart"),i=document.querySelector('src[src^="'.concat(window.SnipcartSettings.protocol,"://").concat(window.SnipcartSettings.domain,'"][src$="snipcart.js"]')),e=document.querySelector('link[href^="'.concat(window.SnipcartSettings.protocol,"://").concat(window.SnipcartSettings.domain,'"][href$="snipcart.css"]'));n||(n=document.createElement("div"),n.id="snipcart",n.setAttribute("hidden","true"),document.body.appendChild(n)),h(n),i||(i=document.createElement("script"),i.src="".concat(window.SnipcartSettings.protocol,"://").concat(window.SnipcartSettings.domain,"/themes/v").concat(window.SnipcartSettings.version,"/default/snipcart.js"),i.async=!0,t.appendChild(i)),!e&&window.SnipcartSettings.loadCSS&&(e=document.createElement("link"),e.rel="stylesheet",e.type="text/css",e.href="".concat(window.SnipcartSettings.protocol,"://").concat(window.SnipcartSettings.domain,"/themes/v").concat(window.SnipcartSettings.version,"/default/snipcart.css"),t.prepend(e)),f.forEach(function(v){return document.removeEventListener(v,o)})}function h(t){!y||(t.dataset.apiKey=window.SnipcartSettings.publicApiKey,window.SnipcartSettings.addProductBehavior&&(t.dataset.configAddProductBehavior=window.SnipcartSettings.addProductBehavior),window.SnipcartSettings.modalStyle&&(t.dataset.configModalStyle=window.SnipcartSettings.modalStyle),window.SnipcartSettings.currency&&(t.dataset.currency=window.SnipcartSettings.currency),window.SnipcartSettings.templatesUrl&&(t.dataset.templatesUrl=window.SnipcartSettings.templatesUrl))}})();



  let snipcartReady = false;
  let snipcartLoading = false;
  let pendingShopInteraction = null;
  let loadTimeout;
  let assetsFailed = false;
  const status = document.querySelector("#checkout-load-status");

  function showLoadFailure() {
    window.clearTimeout(loadTimeout);
    pendingShopInteraction = null;
    status.textContent = "The shopping cart could not load. Reload the page to try again.";
  }

  document.addEventListener("error", event => {
    const url = event.target?.src || event.target?.href;
    if (typeof url !== "string" ||
        !url.startsWith("https://cdn.snipcart.com/") ||
        !/\/snipcart\.(js|css)$/.test(url)) return;
    assetsFailed = true;
    showLoadFailure();
  }, true);

  document.addEventListener(
    'snipcart.ready',
    () => {
      if (assetsFailed) return;

      window.clearTimeout(loadTimeout);
      status.textContent = "";
      window.Snipcart.api.session.setLanguage(
        document.documentElement.lang,
      );

      snipcartReady = true;
      snipcartLoading = false;

      if (!pendingShopInteraction) {
        return;
      }

      const element =
        pendingShopInteraction;

      pendingShopInteraction = null;

      // Let Snipcart finish registering its click handlers after snipcart.ready.
      window.setTimeout(() => element.click(), 0);
    },
  );

  document.addEventListener(
    'click',
    event => {
      const shopTrigger =
        event.target.closest(
          '.snipcart-add-item, .snipcart-checkout',
        );

      if (
        !shopTrigger
        || snipcartReady
      ) {
        return;
      }

      event.preventDefault();
      event.stopImmediatePropagation();

      if (snipcartLoading || assetsFailed) return;

      pendingShopInteraction = shopTrigger;
      status.textContent = "Loading shopping cart...";
      loadTimeout = window.setTimeout(showLoadFailure, 12000);

      snipcartLoading = true;

      window.LoadSnipcart();
    },
    true,
  );
}
