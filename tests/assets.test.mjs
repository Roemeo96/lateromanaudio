import { test } from "node:test";
import assert from "node:assert/strict";
import { readdir, readFile, stat } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { gzipSync } from "node:zlib";

const root = fileURLToPath(new URL("../dist/", import.meta.url));
const baseline = JSON.parse(await readFile(new URL("./assets.json", import.meta.url)));
const budgets = {
  total: 9_150_000, js: 1_200_000, css: 64_000, html: 100_000,
  entryGzip: 20_000, cssGzip: 16_000,
  "assets/section-particles.js": 105_000,
  "models/weltgeist.glb": 6_250_000,
  "models/environments/forest.hdr": 950_000,
};

test("recursive build inventory, baseline deltas and byte budgets", async t => {
  const sums = { total: 0, js: 0, css: 0, html: 0, entryGzip: 0, cssGzip: 0 };
  const seen = new Set();
  const violations = [];
  for (const file of (await readdir(root, { recursive: true })).sort()) {
    const path = file.replaceAll("\\", "/");
    const info = await stat(join(root, file));
    if (!info.isFile()) continue;
    const bytes = info.size;
    const key = path.replace(/^(assets\/.+)-[\w-]{8}\.(css|js)$/, "$1.$2");
    const delta = bytes - (baseline[key] ?? 0);
    t.diagnostic(path + " " + bytes + " B " + (key in baseline ? "delta " + delta : "NEW"));
    seen.add(key);
    sums.total += bytes;
    const ext = path.split(".").at(-1);
    if (["js", "css", "html"].includes(ext)) sums[ext] += bytes;
    if (key === "assets/index.js" || ext === "css") {
      sums[ext === "css" ? "cssGzip" : "entryGzip"] += gzipSync(await readFile(join(root, file))).length;
    }
    const limit = budgets[key] ?? Math.max(250_000, (baseline[key] ?? 0) * 1.05);
    if (bytes > limit) violations.push(path + " > " + limit);
  }
  for (const key of Object.keys(baseline)) if (!seen.has(key)) t.diagnostic("REMOVED " + key);
  t.diagnostic(JSON.stringify(sums));
  assert(sums.entryGzip > 0, "Missing index entry or changed Vite filename format");
  for (const [key, value] of Object.entries(sums)) {
    if (value > budgets[key]) violations.push(key + " " + value + " > " + budgets[key]);
  }
  assert.deepEqual(violations, []);
});
