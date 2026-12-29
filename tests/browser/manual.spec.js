import { expect, test } from "@playwright/test";

test("manual shares the expression guide's reading width and typography", async ({ page }) => {
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const readStyles = async path => {
      await page.goto(path);
      return page.evaluate(() => {
        const styles = ["main header p", "main h1", ".lead", "main h2"].map(selector => {
          const el = document.querySelector(selector);
          const style = getComputedStyle(el);
          return [el.offsetWidth, style.font, style.letterSpacing, style.margin, style.textTransform];
        });
        return { styles, eyebrow: document.querySelector("main header p").textContent };
      });
    };
    const guide = await readStyles("/what-is-an-expression-pedal.html");
    expect(await readStyles("/weltgeist-manual.html")).toEqual(guide);
  }
});

test("manual prints four A6 sheets without browser navigation", async ({ page }) => {
  await page.goto("/weltgeist-manual.html");
  await page.evaluate(() => {
    window.print = () => document.body.dataset.printRequested = "yes";
  });
  await page.getByRole("button", { name: "Print manual" }).press("Enter");
  await expect(page.locator("body")).toHaveAttribute("data-print-requested", "yes");

  await page.emulateMedia({ media: "print" });
  await expect(page.locator(".site-header, .site-footer, .manual-web-header").filter({ visible: true })).toHaveCount(0);
  const sheets = page.locator(".page");
  await expect(sheets).toHaveCount(4);
  for (const sheet of await sheets.all()) {
    const box = await sheet.boundingBox();
    expect(box.width).toBeCloseTo(105 * 96 / 25.4, 0);
    expect(box.height).toBeCloseTo(148 * 96 / 25.4, 0);
    expect(await sheet.evaluate(el => el.scrollHeight <= el.clientHeight)).toBe(true);
  }
  const pdf = await page.pdf({ preferCSSPageSize: true, printBackground: true });
  expect(pdf.toString("latin1").match(/\/Type\s*\/Page\b/g)).toHaveLength(4);
});
