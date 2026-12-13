/**
 * Post-build fix for Next.js 16 static export: segment prefetch payloads are written as nested
 * folders (`__next.website/evolution/__PAGE__.txt`) but the client requests flat dotted names
 * (`__next.website.evolution.__PAGE__.txt`). Copy each to its flat name so prefetches succeed on
 * a plain static host (GitHub Pages) instead of 404-ing and falling back to full page loads.
 */
import { copyFile, readdir, stat } from "node:fs/promises";
import { join, relative, sep } from "node:path";

const root = process.argv[2] ?? "out";
let copied = 0;

async function walk(dir) {
  for (const name of await readdir(dir)) {
    const full = join(dir, name);
    if (!(await stat(full)).isDirectory()) continue;
    if (name.startsWith("__next.")) await flatten(dir, full);
    else await walk(full);
  }
}

async function flatten(parent, segDir) {
  const files = [];
  const collect = async (d) => {
    for (const n of await readdir(d)) {
      const f = join(d, n);
      if ((await stat(f)).isDirectory()) await collect(f);
      else files.push(f);
    }
  };
  await collect(segDir);
  // Sibling files like `__next.website/evolution.txt` live inside the folder too.
  for (const f of files) {
    const rel = relative(parent, f).split(sep).join(".");
    await copyFile(f, join(parent, rel));
    copied++;
  }
}

await walk(root);
console.log(`flatten-rsc-segments: wrote ${copied} flat segment files`);
