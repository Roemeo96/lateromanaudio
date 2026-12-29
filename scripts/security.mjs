import { readdir, readFile, lstat } from "node:fs/promises";
import { join } from "node:path";
import { spawn } from "node:child_process";
import { createInterface } from "node:readline";

const markers = {
  privateKey: /-----BEGIN (?:[A-Z0-9 ]+ )?PRIVATE KEY-----/,
  token: /(?:gh[pousr]_[\w]{30,}|github_pat_\w{50,}|npm_[\w]{32,}|(?:AKIA|ASIA)[A-Z0-9]{16}|(?:sk|rk)_(?:live|test)_[a-zA-Z0-9]{16,}|AIza[\w-]{35})/,
  assignment: /\b(?:private[_-]?(?:api[_-]?)?key|secret[_-]?(?:api[_-]?)?key|client[_-]?secret|password|api[_-]?secret|access[_-]?token|snipcart[_-]?secret[_-]?api[_-]?key|_authToken)["']?\s*[:=]\s*["']?[\w./+=-]{16,}/i,
  credentialURL: /https?:\/\/[^/\s:]+:[^/\s@]{6,}@/,
};
const publicSetting = /publicApiKey\s*:\s*["'][\w+/=-]+["']/;
const hits = new Map();
function inspect(text, scope) {
  for (const [type, pattern] of Object.entries(markers)) {
    if (pattern.test(text)) hits.set(scope + "/" + type, (hits.get(scope + "/" + type) || 0) + 1);
  }
}
async function scan(dir, scope) {
  for (const name of await readdir(dir)) {
    if (scope === "worktree" && [".git","node_modules","test-results","dist",".vite"].includes(name)) continue;
    const file = join(dir, name);
    const stat = await lstat(file);
    if (scope === "build" && name.startsWith(".")) throw Error("Hidden build entry");
    if (stat.isSymbolicLink()) throw Error("Unexpected symbolic link in " + scope);
    if (stat.isDirectory()) { await scan(file, scope); continue; }
    if (!stat.isFile() || (scope === "build" && stat.nlink !== 1)) throw Error("Unexpected build entry");
    if (scope === "build") {
      const path = file.replaceAll("\\", "/");
      if (path.startsWith("dist/images/") && !path.endsWith(".webp")) throw Error("Unexpected image asset");
      if (path.startsWith("dist/models/") && !["dist/models/weltgeist.glb", "dist/models/environments/forest.hdr"].includes(path)) {
        throw Error("Unexpected model asset");
      }
    }
    if (/\.(?:pfx|p12|key|pem)$|^\.env(?:\.|$)/i.test(name)) hits.set(scope + "/credential-file", 1);
    const content = (await readFile(file)).toString("latin1");
    inspect(content, scope);
    if (scope === "build" && (publicSetting.test(content) || /cdn\.snipcart\.com|snipcart-add-item|data-item-id|SnipcartSettings/i.test(content))) {
      hits.set("build/checkout", 1);
    }
  }
}

await scan("dist", "build");
if (process.argv.includes("--repository")) {
  await scan(".", "worktree");
  const git = spawn("git", ["-c", "safe.directory=" + process.cwd().replaceAll("\\", "/"),
    "log", "--all", "--no-ext-diff", "--no-textconv", "--format=%B", "-p", "--root", "--full-history", "--diff-merges=first-parent"]);
  const done = new Promise(resolve => git.on("close", resolve));
  let publicKeys = 0;
  for await (const line of createInterface({ input: git.stdout })) {
    inspect(line, "history");
    if (publicSetting.test(line)) publicKeys++;
  }
  if (await done !== 0) throw Error("History inspection incomplete");
  console.log("Historical public-key setting lines (including removals):", publicKeys);
}
if (hits.size) {
  console.error("Review required (values redacted)", Object.fromEntries(hits));
  process.exitCode = 1;
} else console.log("No matching private credentials or presentation checkout markers.");
