import { readFile, writeFile } from "node:fs/promises";
import english from "../src/i18n/en.js";
import { product } from "../src/product.js";
import { pages, guides } from "./pages.mjs";
import { productSchema } from "./product-schema.mjs";
import { assertPresentation, escapeHTML, jsonLD, localPath, render } from "./presentation.mjs";

assertPresentation(product, english.seo.canonical);
for (const path of [english.links.home, product.image, ...Object.values(product.photos)]) localPath(path);

const projectRoot = new URL("../", import.meta.url);
const templates = new URL("templates/", projectRoot);

async function readTemplate(name) {
  return readFile(new URL(name + ".html", templates), "utf8");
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
  for (const path of [video.src, video.poster, video.captions, video.transcript]) {
    if (path) localPath(path);
  }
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
    track: video.captions ? '<track kind="captions" srclang="en" label="English" src="' + video.captions + '">' : "",
    alternatives: [
      video.differences && "<p>" + escapeHTML(video.differences) + "</p>",
      video.transcript && '<a href="' + video.transcript + '">Read transcript</a>',
    ].filter(Boolean).join(""),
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

const destination = hasDemos ? "#demos" : "#features";
const discoverLink = '<a class="shop-action" href="' + destination + '">' +
  escapeHTML(hasDemos ? english.hero.hear : english.hero.explore) + '</a>';
const productView = {
  ...product,
  discoveryAction: discoverLink,
  finalAction: discoverLink,
  stickyAction: '<a class="sticky-purchase" href="#pedal">' + escapeHTML(product.availability.label) + '</a>',
  uppercaseName: product.name.toUpperCase(),
  riseMaxSeconds: product.timing.riseMaxMs / 1000,
  fallMaxSeconds: product.timing.fallMaxMs / 1000,
  displayPrice: new Intl.NumberFormat(english.lang, {
    style: "currency",
    currency: product.currency,
  }).format(Number(product.price)),
};

const pageDescriptions = {
  index: english.seo.description,
  "weltgeist-manual": `Learn how to connect the ${product.name} expression pedal, check compatibility and set its controls. Includes example signal chains for guitar and bass.`,
  imprint: "Publisher and contact information for Late Roman Audio.",
  privacy: "How Late Roman Audio handles personal data when you visit the website or use the shop.",
};

const pageTitles = {
  index: english.seo.title,
  "weltgeist-manual": `${product.name} Expression Pedal Manual | ${product.manufacturer}`,
  imprint: "Imprint | Late Roman Audio",
  privacy: "Privacy Policy | Late Roman Audio",
};

const metadataTemplate = await readTemplate("partials/page-meta");
const socialTemplate = await readTemplate("partials/social-meta");
const guideTemplate = await readTemplate("partials/guide");


const schema = productSchema(product, english.seo);
const productStructuredData = jsonLD(schema);

for (const page of pages) {
  const isLanding = page === "index";
  const isManual = page === "weltgeist-manual";
  const guide = guides[page];
  const siteHeader = render(header, {
    ...english,
    headerClass: isLanding ? " has-mobile-menu" : "",
    headerNavigation: isLanding ? "\n\n" + render(navigation, { ...english, product: productView }).trimEnd() : "",
  }).trimEnd();

  const siteFooter = render(footer, {
    ...english,
    footerLabel: isLanding || isManual || guide ? english.footer.ariaLabel : english.footer.legalAriaLabel,
    footerLinks: footerLinks
      .filter(([name]) => name !== page)
      .map(([, href, text]) => `      <a href="${href}">${escapeHTML(text)}</a>`)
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
    title: guide ? guide.title + " | " + product.manufacturer : pageTitles[page],
    description: guide?.description ?? pageDescriptions[page],
    socialType: guide ? "article" : "website",
    canonical: new URL(isLanding ? "/" : page + ".html", english.seo.canonical).href,
    imageUrl: new URL(product.photos.overview, english.seo.canonical).href,
    imageAlt: english.purchase.overviewAlt,
  };
  const pageMetadata = render(metadataTemplate, {
    ...metadata,
    socialMetadata: isLanding || isManual || guide ? "\n" + render(socialTemplate, metadata).trimEnd() : "",
  }).trimEnd();

  const content = await readTemplate(page);
  const guideData = guide && {
    heading: guide.heading,
    articleBody: render(content, { product: productView }),
    articleSchema: jsonLD({
      "@context": "https://schema.org",
      "@type": "TechArticle",
      "@id": metadata.canonical + "#article",
      url: metadata.canonical,
      mainEntityOfPage: metadata.canonical,
      headline: guide.heading,
      description: guide.description,
      inLanguage: english.lang,
      publisher: schema.manufacturer,
      mentions: { "@id": schema["@id"] },
    }),
  };
  const html = render(guide ? guideTemplate : content, {
    ...guideData,
    ...english, product: productView, productStructuredData, pageMetadata, siteHeader, siteFooter, stackedLogo, demoContent,
    demoIntro,
  });
  const file = page + ".html";
  await writeFile(new URL(file, projectRoot), html, "utf8");
  console.log(`Generated ${file}`);
}
