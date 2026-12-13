/**
 * Browser smoke test over the static export: serves `out/` under the Pages base path, then for each
 * key route checks: loads, no JS/console errors, no failed requests, no horizontal overflow at phone
 * and desktop widths, and no serious/critical axe-core accessibility violations.
 *   node scripts/smoke.mjs out apfae_demo        (BROWSER_CHANNEL=chrome|msedge, default chrome)
 */
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join } from "node:path";
import { createRequire } from "node:module";
import { chromium } from "playwright-core";

const require = createRequire(import.meta.url);
const axeSource = await readFile(require.resolve("axe-core/axe.min.js"), "utf8");
const [root = "out", baseArg = ""] = process.argv.slice(2);
const base = baseArg ? "/" + baseArg.replace(/^.*[\/]/, "") : "";
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".txt": "text/plain", ".json": "application/json", ".woff2": "font/woff2" };

const server = createServer(async (req, res) => {
  let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (base && !p.startsWith(base)) { res.writeHead(404).end(); return; }
  p = p.slice(base.length) || "/";
  let file = join(root, p);
  try {
    if ((await stat(file)).isDirectory()) file = join(file, "index.html");
    res.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" }).end(await readFile(file));
  } catch {
    res.writeHead(404, { "content-type": "text/html" }).end(await readFile(join(root, "404.html")).catch(() => "404"));
  }
}).listen(0);
const origin = `http://localhost:${server.address().port}${base}`;

const LIVE = "at=2026-09-05T21:00:00-04:00";
const ROUTES = [
  "/",
  "/website/evolution/",
  "/website/evolution/fest/",
  "/website/evolution/fest/faq/",
  "/website/evolution/fest/guide/accessibility/",
  "/website/evolution/fest/lineup/",
  "/website/evolution/sponsors/",
  "/website/evolution/vendors/",
  "/website/evolution/events/accra-ii-miami-2027/",
  `/website/evolution/?${LIVE}`,
  "/website/revamp/",
  "/website/revamp/events/accra-ii-miami-2027/",
  "/website/revamp/events/history/",
  "/app/evolution/",
  `/app/evolution/?${LIVE}&event=afro-plus-fest-2026`,
  `/app/evolution/?${LIVE}&event=afro-plus-fest-2026&tab=schedule`,
  `/app/evolution/?${LIVE}&event=afro-plus-fest-2026&tab=map`,
  `/app/evolution/?${LIVE}&event=afro-plus-fest-2026&tab=info`,
  "/app/revamp/",
  `/app/revamp/?${LIVE}&event=afro-plus-fest-2026`,
  `/app/revamp/?${LIVE}&tab=schedule`,
  `/app/revamp/?${LIVE}&tab=map`,
  "/app/revamp/?tab=me",
  "/app/revamp/?event=accra-ii-miami-2027",
];
const VIEWPORTS = [
  { width: 375, height: 800, colorScheme: "light" },
  { width: 1280, height: 900, colorScheme: "light" },
  { width: 1280, height: 900, colorScheme: "dark" },
];

const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL ?? "chrome" });
const failures = [];
for (const vp of VIEWPORTS) {
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, colorScheme: vp.colorScheme, reducedMotion: "reduce" });
  for (const route of ROUTES) {
    const page = await ctx.newPage();
    const problems = [];
    page.on("pageerror", (e) => problems.push(`page error: ${e.message}`));
    page.on("console", (m) => m.type() === "error" && problems.push(`console: ${m.text()}`));
    page.on("response", (r) => r.status() >= 400 && r.url().startsWith(origin) && problems.push(`HTTP ${r.status()} ${r.url().slice(origin.length)}`));
    const res = await page.goto(origin + route, { waitUntil: "networkidle" });
    if (!res || res.status() !== 200) problems.push(`status ${res?.status()}`);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    if (overflow > 1) problems.push(`horizontal overflow ${overflow}px`);
    if (vp.width === 1280) {
      await page.addScriptTag({ content: axeSource });
      const result = await page.evaluate(() => window.axe.run(document, { resultTypes: ["violations"] }));
      for (const v of result.violations.filter((v) => v.impact === "serious" || v.impact === "critical")) {
        problems.push(`axe ${v.impact}: ${v.id} (${v.nodes.length}) ${v.nodes.slice(0, 2).map((n) => n.target.join(" ")).join(" | ")}`);
      }
    }
    if (problems.length) failures.push(`${vp.width}px ${vp.colorScheme} ${route}\n   ${problems.join("\n   ")}`);
    await page.close();
  }
  await ctx.close();
}
await browser.close();
server.close();
console.log(`smoke: ${ROUTES.length} routes × ${VIEWPORTS.length} viewports`);
if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}
console.log("smoke: all routes passed (load, errors, overflow, axe serious/critical)");
