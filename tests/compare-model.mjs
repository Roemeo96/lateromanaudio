import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const [, , before, after] = process.argv;
const json = (dir, name) => JSON.parse(readFileSync(join(dir, name + ".json")));
const cameras = json(before, "cameras");
const actual = json(after, "cameras");
const views = ["perspective", "controls", "connections", "labels", "leds", "finish", "reset"];
for (const set of [cameras, actual]) assert.deepEqual(Object.keys(set), views);
const materials = json(before, "timings")[0].materials;
assert.equal(materials.length, 35);
for (const run of json(after, "timings")) assert.deepEqual(run.materials, materials);
let html = '<meta charset=utf-8><style>body{background:#bbb;font:18px sans-serif}div{position:relative}img+img{position:absolute;left:0;opacity:0}div:hover img+img{opacity:1}</style>Original · Maus über das Bild für die optimierte Fassung';
let failed = false;
for (const [view, camera] of Object.entries(cameras)) {
  assert(camera.every((v,i) => Math.abs(v - actual[view][i]) < 1e-6), view);
  html += '<h3>' + view + '</h3><div>';
  const images = [before, after].map(dir => readFileSync(join(dir, view + ".png")));
  assert(images[0].subarray(16,24).equals(images[1].subarray(16,24)));
  const [a,b] = images.map(input => {
    html += '<img src="data:image/png;base64,' + input.toString("base64") + '">';
    return execFileSync("magick", ["png:-","-depth","8","rgba:-"], {input, maxBuffer: 32e6});
  });
  html += '</div>';
  let count = 0, sum = 0, alpha = 0;
  const hist = new Uint32Array(256);
  for (let i=0; i<a.length; i+=4) {
    if (a[i+3] !== b[i+3]) alpha++;
    if (!a[i+3] && !b[i+3]) continue;
    for (let c=i;c<i+3;c++) {
      const d = Math.abs(a[c] - b[c]);
      hist[d]++;
      sum += d;
      count++;
    }
  }
  assert(count > 0);
  let p99 = 0, remaining = count * .99;
  while ((remaining -= hist[p99]) > 0) p99++;
  const mean = sum / count;
  console.log(view, "MAE", mean.toFixed(3), "p99", p99, "alpha pixels changed", alpha);
  const closeUp = ["labels", "leds", "finish"].includes(view);
  assert(Math.abs(camera[6] - (closeUp ? 12 : 30)) < 1e-6);
  if (mean > (closeUp ? 3 : 1) || p99 > (closeUp ? 14 : 4) || alpha) failed = true;
}
writeFileSync(join(after, "comparison.html"), html);
assert(!failed, "Review image differences");
