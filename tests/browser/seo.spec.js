import { test, expect } from "./fixtures.js";
import { product } from "../../src/product.js";
import { pages, guides } from "../../scripts/pages.mjs";

test.use({ javaScriptEnabled: false });

for (const [slug, guide] of Object.entries(guides)) {
  test(slug + " is readable and linked without scripts", async ({ page }) => {
    await page.goto("/");
    await page.locator('.technical-links a[href="/' + slug + '.html"]').click();
    await expect(page).toHaveURL(new URL("/" + slug + ".html", page.url()).href);
    const article = page.getByRole("article");
    await expect(article.locator("h1")).toHaveText(guide.heading);
    await expect(article.locator(".lead")).toBeVisible();
    const sibling = Object.keys(guides).find(name => name !== slug);
    await expect(article.locator('a[href="/' + sibling + '.html"]')).toBeVisible();
    await expect(article.locator('a[href="/weltgeist-manual.html#routing"]')).toBeVisible();
    await expect(article.locator('a[href="/#pedal"]')).toBeVisible();
    if (slug === "expression-pedal-compatibility") {
      await expect(article.getByRole("table")).toBeVisible();
      await expect(article).toContainText(product.specifications.compatibility.resistance);
    } else {
      await expect(article.locator('a[href="/#simulation"]')).toBeVisible();
    }
    for (const width of [320, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
      expect(await article.evaluate(el => [...el.querySelectorAll("h1,h2,p,table,li,dl")].every(node =>
        node.scrollWidth <= node.clientWidth + 1
      ))).toBe(true);
    }
  });
}

test("product, compatibility and manual are accessible without page JavaScript", async ({ page }) => {
  await page.goto("/");
  const heading = page.getByRole("heading", { level: 1 });
  await expect(heading).toBeVisible();
  await expect(heading).toHaveText(product.name + " " + product.tagline);
  await expect(page.locator("#pedal .pedal-purchase-status")).toHaveText(product.availability.label);
  await expect(page.locator("#pedal .pedal-purchase-price")).toHaveText(
    new Intl.NumberFormat("en", { style: "currency", currency: product.currency }).format(product.price)
  );
  await expect(page.locator("#introduction")).toContainText("playing dynamics into expression control");
  await page.getByText("Specifications", { exact: true }).click();
  for (const spec of Object.values(product.specifications).filter(s => s.label)) {
    const row = page.locator("#specifications .feature-row").filter({ hasText: spec.value });
    await expect(row.locator("dt")).toHaveText(spec.label);
    await expect(row.locator("dd")).toBeVisible();
  }
  await page.locator("#compatibility").click();
  await expect(page.getByText(product.specifications.compatibility.output)).toBeVisible();
  await expect(page.getByText(/example setups for guitar and bass/)).toBeVisible();
  await page.locator('.technical-links a[href="/weltgeist-manual.html"]').click();
  await expect(page).toHaveURL(/\/weltgeist-manual\.html$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveAccessibleName("Weltgeist Manual");
  await expect(page.locator(".connection a")).toHaveAttribute("href", /#compatibility$/);
  await expect(page.locator(".connection + p")).toContainText("TRS cable");
  await expect(page.locator(".cover")).toBeHidden();
  await expect(page.locator(".cover footer a")).toHaveAttribute("href", "/");
  for (const id of ["routing", "controls", "examples"]) {
    await page.locator('.manual-toc a[href="#' + id + '"]').press("Enter");
    await expect(page.locator("#" + id)).toBeFocused();
  }
  await page.locator(".site-header-brand").click();
  await expect(page).toHaveURL(/\/$/);
});

test("generated HTML has a logical heading outline and image alternatives", async ({ page }) => {
  for (const name of pages) {
    const path = name === "index" ? "/" : "/" + name + ".html";
    await page.goto(path, { waitUntil: "networkidle" });
    const levels = await page.locator("main :is(h1,h2,h3,h4,h5,h6)").evaluateAll(
      nodes => nodes.map(node => Number(node.tagName[1]))
    );
    expect(levels[0]).toBe(1);
    expect(levels.slice(1).every((level,i) => level > 1 && level <= levels[i] + 1)).toBe(true);
    await expect(page.locator("img:not([alt])")).toHaveCount(0);
    await expect(page.locator("img[src][alt='']:not(.pedal-divider, .panorama-window img)")).toHaveCount(0);
  }
});
