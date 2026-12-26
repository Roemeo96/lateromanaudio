import { readFile, readdir, stat } from "node:fs/promises";
import assert from "node:assert/strict";
import { test } from "node:test";
import { pages } from "./pages.mjs";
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
  const url = new URL(ref.replaceAll("&amp;", "&"), origin + path);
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

    if (!noindex) {
      assert.equal(meta.find(tag => tag.property === "og:url")?.content, canonical);
      const image = meta.find(tag => tag.property === "og:image")?.content;
      assert(image?.startsWith(origin + "/"), path);
      await checkLocalReference(image, path);
    }

    for (const [, ref] of html.matchAll(/\s(?:href|src|data-item-url|data-item-image)="([^"]+)"/g)) {
      await checkLocalReference(ref, path);
    }
    if (path !== "/") assert.doesNotMatch(html, /<script\b[^>]*\bsrc=/i);
  }
});

test("checkout attributes and structured data agree with the product source", () => {
  const html = htmlByPath.get("/");
  const offer = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  const button = attributes(html.match(/<button[^>]*id="weltgeist-add-to-cart"[^>]*>/)[0]);
  const quantity = attributes(html.match(/<input[^>]*id="weltgeist-quantity"[^>]*>/)[0]);
  assert.equal(offer.name, product.name);
  assert.equal(offer.name, button["data-item-name"]);
  assert.equal(offer.offers.price, product.price);
  assert.equal(offer.offers.price, button["data-item-price"]);
  assert.equal(offer.offers.priceCurrency, product.currency);
  assert.equal(offer.offers.availability, product.availability.structuredData);
  assert.equal(new URL(offer.image).pathname, button["data-item-image"]);
  assert.equal(Number(quantity.min), product.quantity.min);
  assert.equal(Number(quantity.max), product.quantity.max);
  assert.equal(quantity.min, button["data-item-min-quantity"]);
  assert.equal(quantity.max, button["data-item-max-quantity"]);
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

