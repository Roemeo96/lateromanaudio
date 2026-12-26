import { readFile, writeFile } from "node:fs/promises";
import english from "../src/i18n/en.js";
import { product } from "../src/product.js";
import { pages } from "./pages.mjs";

const projectRoot = new URL("../", import.meta.url);
const templates = new URL("templates/", projectRoot);

async function readTemplate(name) {
  return readFile(new URL(name + ".html", templates), "utf8");
}

function render(template, values) {
  return template.replace(/\{\{\s*([\w.-]+)\s*\}\}/g, (_, key) => {
    const value = key.split(".").reduce((object, part) => object?.[part], values);

    if (value === undefined) {
      throw new Error(`Missing template value: ${key}`);
    }

    return String(value);
  });
}

const [header, navigation, footer, social, logo, demoCard, demoSlide, demoThumbnail] = await Promise.all([
  "header", "landing-navigation", "footer", "footer-social", "stacked-logo", "demo-card", "demo-slide", "demo-thumbnail",
].map(name => readTemplate("partials/" + name)));

const symbol = await readTemplate("partials/logo-symbol");
const landingSymbol = render(symbol, {
  logo: { symbol: "logo-symbol", barGroup: "logo-bar-group" },
}).trimEnd();
const [placeholderSlide, placeholderThumbnail] = await Promise.all([
  readTemplate("partials/demo-slide-placeholder"),
  readTemplate("partials/demo-thumbnail-placeholder"),
]);
const videos = english.demo.videos;
for (const video of videos) {
  if (video.src && !video.poster) throw new Error("Missing demo poster for " + video.heading);
}
const hasDemos = videos.some(video => video.src);

const footerLinks = [
  ["index", english.links.home, english.footer.home],
  ["imprint", "/imprint.html", english.footer.imprint],
  ["privacy", "/privacy.html", english.footer.privacy],
];

function renderDemos(template, fallback = template) {
  return videos.map((video, index) => render(video.src ? template : fallback, {
    placeholder: english.demo.placeholder,
    video,
    number: String(index + 1).padStart(2, "0"),
    inactive: index === 0 ? "" : " inert",
    active: index === 0,
  }).trimEnd()).join("\n");
}

const demoIntro = render(await readTemplate("partials/demo-preview"), english);
const demoContent = render(await readTemplate("partials/demo-carousel"), {
  demo: english.demo,
  demoCards: renderDemos(demoCard),
  demoSlides: renderDemos(demoSlide, placeholderSlide),
  demoThumbnails: renderDemos(demoThumbnail, placeholderThumbnail),
  demoIndicators: renderDemos(
    '              <button type="button" aria-label="{{number}} {{video.heading}}" aria-pressed="{{active}}"></button>'
  ),
});

const canPurchase = product.availability.available;
const discovery = hasDemos ? english.hero.hear : english.hero.explore;
const destination = hasDemos ? "#demos" : "#features";
const discoverLink = '<a class="shop-action" href="' + destination + '">' + discovery + '</a>';
const buyLink = '<a class="shop-action" href="#pedal">' + english.nav.buy + ' ' + product.name + '</a>';
const demoLink = '<a class="controls-simulation-link" href="#demos">' + (hasDemos ? english.hero.hear : english.demo.heading) + '</a>';
const productView = {
  controlsHidden: canPurchase ? "" : "hidden",
  discoveryAction: canPurchase ? demoLink : discoverLink,
  finalAction: canPurchase ? buyLink : discoverLink,
  purchaseDisabled: canPurchase ? "" : "disabled",
  stickyAction: canPurchase
    ? '<button type="button" class="sticky-purchase">' + english.purchase.addToCart + '</button>'
    : '<a class="sticky-purchase" href="#pedal">' + product.availability.label + '</a>',
  ...product,
  uppercaseName: product.name.toUpperCase(),
  riseMaxSeconds: product.timing.riseMaxMs / 1000,
  fallMaxSeconds: product.timing.fallMaxMs / 1000,
  tagline: product.tagline,
  displayPrice: new Intl.NumberFormat(english.lang, {
    style: "currency",
    currency: product.currency,
  }).format(Number(product.price)),
  imageUrl: new URL(product.image, english.seo.canonical).href,
  offerUrl: new URL("#pedal", english.seo.canonical).href,
};

const pageDescriptions = {
  index: english.seo.description,
  "weltgeist-manual": `Setup, controls and example signal chains for the ${product.name} expression pedal by Late Roman Audio.`,
  imprint: "Publisher and contact information for Late Roman Audio.",
  privacy: "How Late Roman Audio handles personal data when you visit the website or use the shop.",
};

const pageTitles = {
  index: english.seo.title,
  "weltgeist-manual": `${product.name} | Manual`,
  imprint: "Imprint | Late Roman Audio",
  privacy: "Privacy Policy | Late Roman Audio",
};

const metadataTemplate = await readTemplate("partials/page-meta");
const socialTemplate = await readTemplate("partials/social-meta");

function escapeAttribute(value) {
  const entities = { "&": "&amp;", '"': "&quot;", "<": "&lt;", ">": "&gt;" };
  return value.replace(/[&"<>]/g, character => entities[character]);
}

const productStructuredData = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "Product",
  name: product.name,
  image: productView.imageUrl,
  description: english.seo.productDescription,
  brand: { "@type": "Brand", name: "Late Roman Audio" },
  offers: {
    "@type": "Offer",
    url: productView.offerUrl,
    priceCurrency: product.currency,
    price: product.price,
    availability: product.availability.structuredData,
  },
}, null, 2).replaceAll("<", "\\u003c");

for (const page of pages) {
  const isLanding = page === "index";
  const isManual = page === "weltgeist-manual";
  const siteHeader = render(header, {
    ...english,
    headerClass: isLanding ? " has-mobile-menu" : "",
    headerNavigation: isLanding ? "\n\n" + render(navigation, { ...english, product: productView }).trimEnd() : "",
  }).trimEnd();

  const siteFooter = render(footer, {
    ...english,
    footerLabel: isLanding || isManual ? english.footer.ariaLabel : english.footer.legalAriaLabel,
    footerLinks: footerLinks
      .filter(([name]) => name !== page)
      .map(([, href, text]) => `      <a href="${href}">${text}</a>`)
      .join("\n\n"),
    footerSocial: isLanding ? "\n\n" + render(social, english).trimEnd() : "",
  }).trimEnd();

  const stackedLogo = render(logo, {
    logoSymbol: isManual ? render(symbol, {
      logo: { symbol: "manual-logo-symbol", barGroup: "manual-logo-bar-group" },
    }).trimEnd() : landingSymbol,
    logo: {
      container: isManual ? "manual-logo" : "landing-logo",
      text: isManual ? "manual-logo-text" : "text-logo",
    },
  }).trimEnd();

  const metadata = {
    title: escapeAttribute(pageTitles[page]),
    description: escapeAttribute(pageDescriptions[page]),
    canonical: new URL(isLanding ? "/" : page + ".html", english.seo.canonical).href,
    imageUrl: productView.imageUrl,
    imageAlt: escapeAttribute(english.purchase.imageAlt),
  };
  const pageMetadata = render(metadataTemplate, {
    ...metadata,
    socialMetadata: isLanding || isManual ? "\n" + render(socialTemplate, metadata).trimEnd() : "",
  }).trimEnd();

  const html = render(await readTemplate(page), {
    ...english, product: productView, productStructuredData, pageMetadata, siteHeader, siteFooter, stackedLogo, demoContent,
    demoIntro,
  });
  const file = page + ".html";
  await writeFile(new URL(file, projectRoot), html, "utf8");
  console.log(`Generated ${file}`);
}
