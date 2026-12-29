import { readFile } from "node:fs/promises";
const lock = JSON.parse(await readFile("package-lock.json", "utf8"));
if (lock.lockfileVersion !== 3 || !lock.packages?.[""]) throw Error("Unexpected lock structure");
for (const [path, entry] of Object.entries(lock.packages)) {
  if (!path) continue;
  const url = new URL(entry.resolved);
  if (url.origin !== "https://registry.npmjs.org" || url.username || url.password ||
      !/^sha512-[A-Za-z0-9+/]{86}==$/.test(entry.integrity)) {
    throw Error("Unexpected dependency source or missing SHA-512 integrity");
  }
}
console.log("Verified registry and integrity metadata for", Object.keys(lock.packages).length - 1, "lock entries");
