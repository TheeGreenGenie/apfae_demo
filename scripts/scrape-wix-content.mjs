/**
 * Read-only extraction of visible text from the current theafroplus.com (Wix) pages that the
 * new structure replaces. Output: data/wix-content/<route>.json, used to migrate copy verbatim.
 *   node scripts/scrape-wix-content.mjs
 */
import { mkdir, writeFile } from "node:fs/promises";

const ROUTES = [
  "afroplusfest", "copy-of-afro-fest", "team-3", "copy-of-travel", "travel", "hotelparking",
  "copy-of-guide-page3", "copy-of-guide-page2", "copy-of-guide", "copy-of-guide-page", "copy-of-guide-page4",
  "lockers", "faqs", "copy-of-guide2", "copy-of-guide-page5", "team-1", "eventsweek", "afroplusweek",
  "houston", "copy-of-afro-houston", "afropiano", "lagosdc", "lagos-island", "copy-of-lagos-island",
  "afrosponsor", "contact-8-1", "vendor", "vendors", "copy-of-about-1", "contact", "contact-8", "viptables",
];
const BOILERPLATE = /mailing list|all rights reserved|designed by|^sign up$|^submit$|^thanks for|^log in$|^home$|^menu$|skip to (main )?content|^subscribe$|^\W*$/i;

const decode = (s) =>
  s.replace(/<br\s*\/?>/gi, "\n").replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&#39;|&rsquo;|&lsquo;/g, "'")
    .replace(/&quot;|&ldquo;|&rdquo;/g, '"').replace(/&mdash;/g, "—").replace(/&ndash;/g, "–")
    .replace(/&hellip;/g, "…").replace(/&#x27;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
    .replace(/\u200b/g, "").replace(/[ \t]+/g, " ").replace(/\n\s*\n+/g, "\n").trim();

const out = new URL("../data/wix-content/", import.meta.url);
await mkdir(out, { recursive: true });

for (const route of ROUTES) {
  const res = await fetch(`https://www.theafroplus.com/${route}`, { headers: { "User-Agent": "Mozilla/5.0" } });
  const html = (await res.text()).replace(/<script[\s\S]*?<\/script>/gi, "").replace(/<style[\s\S]*?<\/style>/gi, "");
  const title = decode(html.match(/<title>([\s\S]*?)<\/title>/i)?.[1] ?? "").replace(/\s*\|\s*Afroplus$/, "");
  const soft404 = /404|page not found|this page isn.t available/i.test(title) || /We Couldn.t Find This Page/i.test(html);
  const blocks = [];
  const seen = new Set();
  for (const m of html.matchAll(/<(h[1-6]|p|li)\b[^>]*>([\s\S]*?)<\/\1>/gi)) {
    const text = decode(m[2]);
    if (!text || text.length < 2 || BOILERPLATE.test(text) || seen.has(text)) continue;
    seen.add(text);
    blocks.push({ tag: m[1].toLowerCase(), text });
  }
  const links = [...new Set([...html.matchAll(/href="(https?:\/\/[^"]+)"/g)].map((m) => m[1])
    .filter((u) => !/wixstatic|parastorage|wix\.com|theafroplus\.com|w3\.org|wixapps|google(apis|tagmanager)/.test(u)))];
  await writeFile(new URL(`${route}.json`, out), JSON.stringify({ route: `/${route}`, status: res.status, title, soft404, blocks, links }, null, 2) + "\n");
  console.log(`${route.padEnd(22)} ${res.status} ${soft404 ? "SOFT-404" : "        "} ${String(blocks.length).padStart(3)} blocks  ${title}`);
}
