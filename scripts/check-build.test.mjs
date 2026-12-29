import { readFile, readdir, stat } from "node:fs/promises";
import assert from "node:assert/strict";
import { test } from "node:test";
import { pages, guides } from "./pages.mjs";
import { assertPresentation, escapeHTML, jsonLD, localPath, render } from "./presentation.mjs";
import { productSchema } from "./product-schema.mjs";
import { product } from "../src/product.js";
import english from "../src/i18n/en.js";
import { processEnvelope, stepEnvelope } from "../src/envelope-follower.js";
import { calculateEnvelopeTarget, mapEnvelopeToPosition } from "../src/pedal-model.js";
import {
  fallMsFromPosition,
  fallPositionFromMs,
  riseMsFromPosition,
  risePositionFromMs,
} from "../src/potentiometer-mapping.js";

test("nonlinear Rise and Fall potentiometers preserve endpoints and inverse mappings", () => {
  assert.equal(riseMsFromPosition(0), 2000);
  assert.equal(riseMsFromPosition(1), 0);
  assert.equal(fallMsFromPosition(0), 10);
  assert.equal(fallMsFromPosition(1), 4000);
  for (const p of [0, .1, .25, .5, .75, .9, 1]) {
    assert(Math.abs(risePositionFromMs(riseMsFromPosition(p)) - p) < 1e-12);
    assert(Math.abs(fallPositionFromMs(fallMsFromPosition(p)) - p) < 1e-12);
  }
  assert.equal(fallMsFromPosition(.5), 200);
});

test("envelope follower uses independent exponential Rise and Fall constants", () => {
  const transient = [...Array(5).fill(1), ...Array(95).fill(0)];
  const peakAtShortRise = Math.max(...processEnvelope(transient, 100, 20, 1000));
  const peakAtLongRise = Math.max(...processEnvelope(transient, 100, 400, 1000));
  assert(peakAtShortRise > peakAtLongRise);

  const shortFall = stepEnvelope(1, 0, 300, 10, 300);
  const longFall = stepEnvelope(1, 0, 300, 10, 1200);
  assert(longFall > shortFall);

  const sustainedShort = processEnvelope([1, 1, 1, 1, 1], 10, 10, 100, 0).at(-1);
  const sustainedLong = processEnvelope([1, 1, 1, 1, 1], 10, 400, 100, 0).at(-1);
  assert(sustainedShort > sustainedLong);
  assert.equal(processEnvelope(Array(2000).fill(1), 1000, 100, 100, 0).at(-1), 1);
  assert.equal(stepEnvelope(.2, .8, 0, 0, 10), .8);
});

test("final mapped output is normalized consistently and saturated to hardware limits", () => {
  for (const base of [0, 2.5, 5]) {
    for (const invert of [false, true]) {
      for (const envelope of [0, .35, 1, 2]) {
        const output = mapEnvelopeToPosition(envelope, { base, invert });
        assert(output >= 0 && output <= 5);
        assert.equal(output / 5, mapEnvelopeToPosition(envelope, { base, invert }) / 5);
      }
    }
  }
  assert.equal(mapEnvelopeToPosition(0, { base: 1 }), 1);
  assert.equal(mapEnvelopeToPosition(1, { base: 1 }), 5);
  assert.equal(mapEnvelopeToPosition(0, { base: 1, invert: true }), 4);
});

test("follower results are independent of frame batching", () => {
  const values = [1, 0, 0, 1, 0, 0, 0, 1];
  const rate = 20;
  const batch = processEnvelope(values, rate, 100, 400);
  let envelope = 0;
  const stepped = values.map(value => {
    envelope = stepEnvelope(envelope, value, 1000 / rate, 100, 400);
    return envelope;
  });
  batch.forEach((value, index) => assert(Math.abs(value - stepped[index]) < 0.000001));
});

test("input amplitude precedes sensitivity gain and zero input decays through Fall", () => {
  const inputLevel = .35;
  const target = calculateEnvelopeTarget(inputLevel, 4);
  assert(target < calculateEnvelopeTarget(inputLevel, 8));

  const held = stepEnvelope(.8, 0, 100, 100, 400);
  assert(held > 0 && held < .8);
  assert.equal(calculateEnvelopeTarget(0, 10), 0);
});

const dist = new URL("../dist/", import.meta.url);
const origin = new URL(english.seo.canonical).origin;
const locations = pages.map(page => page === "index" ? "/" : `/${page}.html`);
const htmlByPath = new Map(await Promise.all(locations.map(async path => [
  path,
  await readFile(new URL(path === "/" ? "index.html" : path.slice(1), dist), "utf8"),
])));

function attributes(tag) {
  return Object.fromEntries([...tag.matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)]
    .map(([, name, double, single]) => [name, double ?? single]));
}

const idsByPath = new Map([...htmlByPath].map(([path, html]) => [
  path,
  [...html.matchAll(/\sid="([^"]+)"/g)].map(([, id]) => id),
]));

async function checkLocalReference(ref, path) {
  assert(ref.trim() && ref !== "#", path + ": empty reference");
  const url = new URL(ref.replaceAll("&amp;", "&"), origin + path);
  if ([new URL(origin).hostname, "www." + new URL(origin).hostname].includes(url.hostname)) {
    assert.equal(url.origin, origin, ref);
  }
  if (url.origin !== origin) return;

  if (htmlByPath.has(url.pathname)) {
    if (url.hash) assert(idsByPath.get(url.pathname).includes(decodeURIComponent(url.hash.slice(1))), `${path}: ${ref}`);
    return;
  }

  assert(url.pathname !== "/index.html", `${path}: link to noncanonical index.html`);
  const asset = new URL(url.pathname.slice(1), dist);
  const info = await stat(asset).catch(() => null);
  assert(info?.isFile() && info.size > 0, `${path}: missing ${ref}`);
}

test("all published pages have consistent metadata and valid local references", async () => {
  assert.equal(origin, "https://lateromanaudio.de");
  const titleSet = new Set();
  const descriptionSet = new Set();
  const sitemap = await readFile(new URL("sitemap.xml", dist), "utf8");
  const robots = await readFile(new URL("robots.txt", dist), "utf8");
  assert(robots.includes(`Sitemap: ${origin}/sitemap.xml`));
  assert.equal((await readFile(new URL("CNAME", dist), "utf8")).trim(), new URL(origin).hostname);

  for (const [path, html] of htmlByPath) {
    assert.match(html, /<html lang="en">/);
    assert.doesNotMatch(html, /\bhreflang=|\{\{[\w.-]+\}\}/i);
    assert.equal([...html.matchAll(/<h1(?:\s|>)/gi)].length, 1, path);
    assert.equal(new Set(idsByPath.get(path)).size, idsByPath.get(path).length, `${path}: duplicate IDs`);

    const meta = [...html.matchAll(/<meta\b[^>]+>/gi)].map(([tag]) => attributes(tag));
    const links = [...html.matchAll(/<link\b[^>]+>/gi)].map(([tag]) => attributes(tag));
    assert.equal(links.filter(tag => tag.rel === "canonical").length, 1, path);
    assert.equal(meta.filter(tag => tag.name === "description").length, 1, path);
    assert.equal([...html.matchAll(/<title>/g)].length, 1, path);
    const title = html.match(/<title>([^<]+)<\/title>/)?.[1].trim();
    const description = meta.find(tag => tag.name === "description")?.content;
    const canonical = links.find(tag => tag.rel === "canonical")?.href;
    assert(title && !titleSet.has(title), path);
    assert(description && !descriptionSet.has(description), path);
    assert.equal(canonical, origin + path);
    assert(links.some(tag => tag.rel === "icon" && tag.href), path);
    titleSet.add(title);
    descriptionSet.add(description);

    const noindex = meta.some(tag => tag.name === "robots" && tag.content.includes("noindex"));
    assert.equal(noindex, path === "/imprint.html" || path === "/privacy.html", path);
    assert.equal(sitemap.includes(`<loc>${canonical}</loc>`), !noindex, path);

    const field = key => meta.find(tag => (tag.property ?? tag.name) === key)?.content;
    assert.equal(field("og:url"), canonical);
    for (const prefix of ["og:", "twitter:"]) {
      assert.equal(field(prefix + "title"), title);
      assert.equal(field(prefix + "description"), description);
    }
    if (!noindex) {
      const image = meta.find(tag => tag.property === "og:image")?.content;
      assert(image?.startsWith(origin + "/"), path);
      assert.equal(field("twitter:image"), image);
      assert(field("og:image:alt") && field("og:image:alt") === field("twitter:image:alt"));
      await checkLocalReference(image, path);
    }

    for (const [, ref] of html.matchAll(/\s(?:href|src|poster|environment-image|data-item-url|data-item-image)="([^"]*)"/g)) {
      await checkLocalReference(ref, path);
    }
    if (path === "/weltgeist-manual.html") {
      const scripts = [...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/gi)];
      assert.deepEqual(scripts.map(match => match[1]), ["/assets/manual-print.js"]);
    } else if (path !== "/") assert.doesNotMatch(html, /<script\b[^>]*\bsrc=/i);
  }
});

function readProduct() {
  const scripts = [...htmlByPath.get("/").matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  assert.equal(scripts.length, 1);
  return JSON.parse(scripts[0][1]);
}

test("checkout attributes and structured data agree with the product source", () => {
  const html = htmlByPath.get("/");
  const data = readProduct();
  const button = attributes(html.match(/<button[^>]*id="weltgeist-add-to-cart"[^>]*>/)[0]);
  const quantity = attributes(html.match(/<input[^>]*id="weltgeist-quantity"[^>]*>/)[0]);
  assert.equal(data.name, product.name);
  assert.equal(data.url, origin + "/");
  assert.equal(data["@id"], origin + "/#" + product.id);
  assert(html.includes('<p class="pedal-purchase-status">' + product.availability.label + '</p>'));
  if (product.availability.available) {
    assert.equal(data.name, button["data-item-name"]);
    assert.equal(product.price, button["data-item-price"]);
    assert.equal(new URL(data.image[0]).pathname, button["data-item-image"]);
    assert.equal(quantity.min, button["data-item-min-quantity"]);
    assert.equal(quantity.max, button["data-item-max-quantity"]);
    assert.equal(data.offers.price, button["data-item-price"]);
    assert.equal(data.offers.priceCurrency, product.currency);
    assert.equal(data.offers.availability, "https://schema.org/InStock");
  } else {
    assert(!("offers" in data));
    assert.doesNotMatch(html, /data-item-|snipcart-add-item|snipcart-checkout/i);
    assert.doesNotMatch(html, /schema\.org\/(?:PreOrder|InStock|OutOfStock)/);
  }
  assert.equal(Number(quantity.min), product.quantity.min);
  assert.equal(Number(quantity.max), product.quantity.max);
});

test("announcements omit offers and the sales branch uses configured price and currency", () => {
  const build = available => productSchema({ ...product, availability: { available } }, english.seo);
  assert(!("offers" in build(false)));
  const { offers } = build(true);
  assert.equal(offers["@type"], "Offer");
  assert.equal(offers.url, origin + "/#pedal");
  assert.equal(offers.price, product.price);
  assert.equal(offers.priceCurrency, product.currency);
  assert.equal(offers.availability, "https://schema.org/InStock");
});

test("product identity, manufacturer, manual, images and specifications match the page", async () => {
  const data = readProduct();
  assert.equal(data["@context"], "https://schema.org");
  assert.equal(data["@type"], "Product");
  assert.equal(data.url, origin + "/");
  assert.equal(data["@id"], origin + "/#weltgeist");
  assert.equal(data.category, "Expression Pedal");
  assert.equal(data.description, english.seo.description);
  assert.equal(data.brand["@type"], "Brand");
  assert.equal(data.manufacturer["@type"], "Organization");
  assert.equal(data.brand.name, "Late Roman Audio");
  assert.equal(data.manufacturer.name, data.brand.name);
  assert.notEqual(data.brand["@id"], data.manufacturer["@id"]);
  assert.equal(data.subjectOf.publisher["@id"], data.manufacturer["@id"]);
  assert.equal(data.subjectOf.url, origin + "/weltgeist-manual.html");
  await checkLocalReference(data.subjectOf["@id"], "/");
  assert.deepEqual(data.image, [product.image,...Object.values(product.photos)].map(path => origin + path));
  for (const image of data.image) await checkLocalReference(image, "/");
  assert.equal(data.weight.unitCode, "GRM");
  assert.equal(data.weight.value + " g", product.specifications.weight.value);
  const specs = Object.values(product.specifications).filter(s => s.label && s !== product.specifications.weight);
  assert.deepEqual(data.additionalProperty, specs.map(s => ({ "@type":"PropertyValue", name:s.label, value:s.value })));
});

test("guide metadata identifies the article, publisher and referenced product", () => {
  for (const [slug, guide] of Object.entries(guides)) {
    const path = "/" + slug + ".html";
    const html = htmlByPath.get(path);
    const data = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
    assert.equal(data["@context"], "https://schema.org");
    assert.equal(data["@type"], "TechArticle");
    assert.equal(data["@id"], origin + path + "#article");
    assert.equal(data.mainEntityOfPage, origin + path);
    assert.equal(data.url, origin + path);
    assert.equal(data.headline, guide.heading);
    assert.equal(data.description, guide.description);
    assert.equal(data.inLanguage, "en");
    assert.deepEqual(data.publisher, readProduct().manufacturer);
    assert.equal(data.mentions["@id"], readProduct()["@id"]);
    assert.match(html, /property="og:type" content="article"/);
    assert(!data.offers && !data.review);
  }
});

test("sitemap contains only indexable canonicals and robots permits search crawling", async () => {
  const xml = await readFile(new URL("sitemap.xml", dist), "utf8");
  const urls = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(m => m[1]);
  const expected = locations.filter(path => !["/imprint.html", "/privacy.html"].includes(path));
  assert.deepEqual(urls.sort(), expected.map(path => origin + path).sort());
  const robots = await readFile(new URL("robots.txt", dist), "utf8");
  assert.match(robots, /User-agent: \*\s+Allow: \/\s+Sitemap:/);
  assert.doesNotMatch(robots, /^Disallow:\s*\//im);
});

test("only production files are shipped and compiled CSS assets exist", async () => {
  const directories = new Set(["assets", "images", "models"]);
  const rootFiles = new Set([...pages.map(page => page + ".html"), "CNAME", "robots.txt", "sitemap.xml", "favicon.svg", "buried.png"]);
  for (const entry of await readdir(dist, { withFileTypes: true })) {
    assert((entry.isDirectory() ? directories : rootFiles).has(entry.name), entry.name);
  }

  const assets = new URL("assets/", dist);
  for (const file of await readdir(assets)) {
    assert.match(file, /\.(?:js|css)$/, file);
    if (!file.endsWith(".css")) continue;
    const css = await readFile(new URL(file, assets), "utf8");
    for (const [, path] of css.matchAll(/url\(["']?(\/[^)"']+)["']?\)/g)) {
      await checkLocalReference(path, "/");
    }
  }
});

test("shop actions reflect availability and published demos", () => {
  const html = htmlByPath.get("/");
  const videos = english.demo.videos.filter(video => video.src);
  const available = product.availability.available;
  assert.doesNotMatch(html, /class="hero-actions"|hero-benefit/);
  assert.equal(/id="weltgeist-add-to-cart"[^>]*\bdisabled/.test(html), !available);
  assert.equal(/class="pedal-purchase-controls"[^>]*\bhidden/.test(html), !available);
  const sticky = [...html.matchAll(/<(button|a) [^>]*class="sticky-purchase"[^>]*>/g)];
  assert.equal(sticky.length, 2);
  for (const [tag, type] of sticky) {
    assert.equal(type, available ? "button" : "a");
    if (!available) assert.equal(attributes(tag).href, "#pedal");
  }
  assert(html.includes('class="demo-carousel"'));
  const count = english.demo.videos.length;
  for (const name of ["demo-slide", "demo-card-content", "demo-thumbnail"]) {
    assert.equal(html.split('class="' + name + '"').length - 1, count);
  }
  assert.equal(html.split('class="demo-media-placeholder"').length - 1, 2 * (count - videos.length));
  assert.equal((html.match(/<video\b/g) ?? []).length, videos.length);
  for (const [tag] of html.matchAll(/<video\b[^>]*>/g)) {
    assert.doesNotMatch(tag, /\bautoplay\b/);
    assert.equal(attributes(tag).preload, "none");
    assert(attributes(tag).poster);
  }
});


test("presentation lock rejects conflicting stock, price, URL and currency", () => {
  assertPresentation(product, origin + "/");
  for (const override of [{ availability: { available: true } }, { availability: { available: "false" } },
    { price: "0" }, { currency: "USD" }, { id: "" }, { quantity: { min: 0, max: 5 } }]) {
    assert.throws(() => assertPresentation({ ...product, ...override }, origin + "/"));
  }
  assert.throws(() => assertPresentation(product, "https://example.org/"));
});

test("template data stays text, JSON-LD stays data and assets are local", () => {
  const value = 'A & "B" </script>';
  assert.equal(escapeHTML(value), "A &amp; &quot;B&quot; &lt;/script&gt;");
  assert.equal(render("{{product.name}}", { product: { name: value } }), escapeHTML(value));
  assert.equal(JSON.parse(jsonLD({ value })).value, value);
  assert(!jsonLD({ value }).includes("<"));
  for (const ref of ["//example.org", "https://example.org/", "javascript:void(0)", "/../a", "/%2f", "/a b"]) {
    assert.throws(() => localPath(ref));
  }
});
