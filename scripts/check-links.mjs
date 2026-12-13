/**
 * Validates every internal link and asset reference in the static export resolves to a file,
 * using the same base path the site is built with. Run after `npm run build:pages`.
 *   node scripts/check-links.mjs out apfae_demo
 * (Base path is given without a leading slash so Git Bash on Windows doesn't rewrite it.)
 */
import { readFile, readdir, stat } from "node:fs/promises";
import { existsSync } from "node:fs";
import { join } from "node:path";

const [root = "out", baseArg = ""] = process.argv.slice(2);
const base = baseArg ? "/" + baseArg.replace(/^.*[\/]/, "") : "";
const htmlFiles = [];
async function walk(d) {
  for (const n of await readdir(d)) {
    const f = join(d, n);
    if ((await stat(f)).isDirectory()) await walk(f);
    else if (n.endsWith(".html")) htmlFiles.push(f);
  }
}
await walk(root);

const broken = new Map();
let checked = 0;
for (const file of htmlFiles) {
  const html = await readFile(file, "utf8");
  for (const m of html.matchAll(/\s(?:href|src)="([^"#?]+)[^"]*"/g)) {
    const url = m[1];
    if (!url.startsWith("/") || url.startsWith("//")) continue;
    if (base && !url.startsWith(base + "/") && url !== base) {
      broken.set(url, [...(broken.get(url) ?? []), `${file} (missing base path)`]);
      continue;
    }
    const rel = decodeURIComponent(url.slice(base.length)) || "/";
    const target = join(root, rel);
    const ok = rel.endsWith("/") ? existsSync(join(target, "index.html")) : existsSync(target) || existsSync(join(target, "index.html"));
    checked++;
    if (!ok) broken.set(url, [...(broken.get(url) ?? []), file]);
  }
}
console.log(`check-links: ${htmlFiles.length} pages, ${checked} internal references`);
if (broken.size) {
  for (const [u, files] of broken) console.error(`BROKEN ${u}\n   in ${[...new Set(files)].slice(0, 3).join("\n      ")}`);
  process.exit(1);
}
console.log("check-links: all internal links resolve");
