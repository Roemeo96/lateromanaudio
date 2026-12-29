// Offline conversion of the pinned Blender export only. See tests/MODEL.md.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import assert from "node:assert/strict";

const [, , source, output, variants] = process.argv;
if (!output) throw Error("Usage: node scripts/optimize-model.mjs ORIGINALS NEW_DIRECTORY [--variants]");
const hash = data => createHash("sha256").update(data).digest("hex");
const glb = readFileSync(join(source, "weltgeist.glb"));
const hdr = readFileSync(join(source, "forest.hdr"));
assert.equal(hash(glb), "a848075b30c64dad1430f3bcc087a1a995f34d76abd0831dc61545907f86d61a");
assert.equal(hash(hdr), "84e0bfc59e678cb6ddde60c2f441b9a2265e9d7d33b162a5a3e3248b6b0f81dc");
mkdirSync(output);
const length = glb.readUInt32LE(12);
const original = JSON.parse(glb.toString("utf8", 20, 20 + length));
const binary = glb.subarray(28 + length);
const blocks = original.bufferViews.map(({ byteOffset = 0, byteLength }) =>
  binary.subarray(byteOffset, byteOffset + byteLength));
const png = original.images.map(image => blocks[image.bufferView]);
const magick = (input, ...args) => execFileSync("magick", args, { input, maxBuffer: 96 * 1024 ** 2 });
const write = (file, data) => {
  writeFileSync(join(output, file), data, { flag: "wx" });
  console.log(file, data.length);
};

function texture(input, size = 0, quality = 100) {
  // Raw tangent-space channels, no gamma conversion. Box averaging matches
  // a 2:1 mip reduction. Only the enclosure normal is ever resampled.
  const transform = size ? ["-set", "colorspace", "RGB", "-filter", size === 3072 ? "Triangle" : "Box",
    "-resize", size + "x" + size, "-set", "colorspace", "sRGB"] : [];
  const result = magick(input, "png:-", ...transform, "-strip", "-quality", String(quality),
    "-define", "webp:lossless=true", "-define", "webp:method=5", "webp:-");
  assert.equal(result.toString("ascii", 12, 16), "VP8L");
  if (quality === 100) {
    const raw = ["-depth", "8", "rgba:-"];
    assert.equal(hash(magick(input, "png:-", ...transform, ...raw)), hash(magick(result, "webp:-", ...raw)));
  }
  return result;
}

function pack(images) {
  const doc = structuredClone(original);
  const chunks = [];
  let offset = 0;
  doc.bufferViews = [];
  doc.accessors = [];
  const seen = new Map();
  function append(data, target) {
    const index = doc.bufferViews.length;
    doc.bufferViews.push({ buffer: 0, byteOffset: offset, byteLength: data.length, target });
    const padding = (4 - data.length % 4) % 4;
    chunks.push(data, Buffer.alloc(padding));
    offset += data.length + padding;
    return index;
  }
  // The source has a single tightly packed view per accessor, no skin or morph data.
  // Share only byte-identical attributes with identical interpretation.
  const remap = original.accessors.map(({ bufferView, ...accessor }) => {
    const data = blocks[bufferView];
    const { target } = original.bufferViews[bufferView];
    const key = JSON.stringify([accessor, target, hash(data)]);
    if (!seen.has(key)) {
      seen.set(key, doc.accessors.length);
      doc.accessors.push({ ...accessor, bufferView: append(data, target) });
    }
    return seen.get(key);
  });
  for (const mesh of doc.meshes) for (const primitive of mesh.primitives) {
    primitive.indices = remap[primitive.indices];
    for (const name in primitive.attributes) primitive.attributes[name] = remap[primitive.attributes[name]];
  }
  assert.equal(doc.accessors.length, 121);
  doc.images.forEach((image, i) => {
    image.bufferView = append(images[i]);
    image.mimeType = "image/webp";
  });
  assert.deepEqual(doc.textures[4], doc.textures[2]);
  doc.materials[25].normalTexture.index = 2;
  doc.textures.pop();
  doc.textures = doc.textures.map(({ sampler, source }) => ({ sampler, extensions: { EXT_texture_webp: { source } } }));
  doc.extensionsUsed.push("EXT_texture_webp");
  doc.extensionsRequired = ["EXT_texture_webp"];
  doc.buffers[0].byteLength = offset;
  const json = Buffer.from(JSON.stringify(doc));
  const padded = Math.ceil(json.length / 4) * 4;
  const header = Buffer.alloc(20 + padded + 8, 32);
  header.write("glTF");
  header.writeUInt32LE(2, 4);
  header.writeUInt32LE(header.length + offset, 8);
  header.writeUInt32LE(padded, 12);
  header.write("JSON", 16);
  json.copy(header, 20);
  header.writeUInt32LE(offset, 20 + padded);
  header.write("BIN\0", 24 + padded);
  return Buffer.concat([header, ...chunks]);
}

const fixed = [texture(png[0]), texture(png[1]), null, texture(png[3])];
function model(name, size, quality) {
  const images = [...fixed];
  images[2] = texture(png[2], size, quality);
  console.log("WebP bytes", images.map(v => v.length));
  write(name + ".glb", pack(images));
}
model("weltgeist", 2048, 75);
write("forest.hdr", magick(hdr, "hdr:-", "-scale", "720x360", "hdr:-"));
if (variants === "--variants") {
  model("full", 0, 100);
  model("small", 1024, 100);
  model("medium", 3072, 75);
  model("exact2k", 2048, 100);
  write("half.hdr", magick(hdr, "hdr:-", "-scale", "512x256", "hdr:-"));
}
