/**
 * Turns text extracted from the current Wix pages (scripts/scrape-wix-content.mjs) into clean,
 * structured sections, so guide content is migrated verbatim instead of retyped.
 */
import essentials from "../../../data/wix-content/copy-of-travel.json";
import travel from "../../../data/wix-content/travel.json";
import accessibility from "../../../data/wix-content/copy-of-guide-page3.json";
import health from "../../../data/wix-content/copy-of-guide-page2.json";
import amenities from "../../../data/wix-content/copy-of-guide-page.json";
import wristbands from "../../../data/wix-content/copy-of-guide-page4.json";
import faq2026 from "../../../data/wix-content/copy-of-guide-page5.json";
import fest from "../../../data/wix-content/afroplusfest.json";
import sponsor from "../../../data/wix-content/contact-8-1.json";
import contactPage from "../../../data/wix-content/contact.json";
import weekPage from "../../../data/wix-content/eventsweek.json";

export interface WixPage {
  route: string;
  title: string;
  blocks: { tag: string; text: string }[];
  links: string[];
}

export const wix = {
  essentials, travel, accessibility, health, amenities, wristbands, faq2026, fest, sponsor, contactPage, weekPage,
} as Record<string, WixPage>;

export type Item = { kind: "p"; text: string } | { kind: "ul"; items: string[] } | { kind: "h"; text: string };
export interface Section { heading?: string; items: Item[] }

const NAV = /^(ABOUT|PILLARS OF AFRO\+|SPONSOR SIGN UP|Contact|More|GET IN TOUCH)$/;
/** Wix "button" text that only made sense next to a graphic link; links are added back by pages. */
const FILLER = /^(click here.*|CLICK HERE TO PURCHASE|SINGLE DAY NOW AVAILABLE|To play, press and hold.*|Social Media)$/i;

export function tidy(text: string): string {
  let t = text.replace(/\s*\/\s*$/, "").replace(/×|&times;/g, "×").trim();
  // Shouting headings become title case; keep short acronyms (ADA, RFID, VIP).
  if (t.length > 4 && t === t.toUpperCase() && /[A-Z]{3}/.test(t)) {
    t = t.toLowerCase().replace(/(^|[\s(/&+-])([a-z])/g, (_m, a: string, b: string) => a + b.toUpperCase())
      .replace(/\b(Ada|Rfid|Vip|Ga|Dc|Dmv|Faq|Id|Pm|Am)\b/g, (w) => w.toUpperCase())
      .replace(/\b(And|Of|The|For|To|In|At|A)\b/g, (w, _p, i: number) => (i === 0 ? w : w.toLowerCase()));
  }
  return t;
}

/** A short line without sentence punctuation that introduces content is treated as a sub-heading. */
function looksLikeHeading(text: string): boolean {
  return text.length <= 42 && !/[.!?:,]$/.test(text) && text.split(/\s+/).length <= 6 && !/\d{3}/.test(text) && !text.includes("\n");
}

export function toSections(page: WixPage, opts: { skipFirstHeading?: boolean } = {}): Section[] {
  const sections: Section[] = [];
  let cur: Section = { items: [] };
  let skipped = !opts.skipFirstHeading;
  const push = () => { if (cur.heading || cur.items.length) sections.push(cur); };

  page.blocks.forEach((b, i) => {
    const text = tidy(b.text);
    if (!text || NAV.test(b.text.trim()) || FILLER.test(text)) return;
    const next = page.blocks[i + 1];
    if (b.tag === "h1" || b.tag === "h2") {
      if (!skipped) { skipped = true; return; }
      push();
      cur = { heading: text, items: [] };
    } else if (b.tag === "li") {
      const last = cur.items[cur.items.length - 1];
      if (last?.kind === "ul") last.items.push(text);
      else cur.items.push({ kind: "ul", items: [text] });
    } else if (b.tag.startsWith("h") || (b.tag === "p" && looksLikeHeading(text) && next)) {
      cur.items.push({ kind: "h", text });
    } else {
      cur.items.push({ kind: "p", text });
    }
  });
  push();
  // Wix pages often style sub-headings as plain paragraphs. When a section holds several,
  // promote them so each topic becomes its own section (keeps a sane heading outline).
  return sections.flatMap((s) => {
    if (s.items.filter((i) => i.kind === "h").length < 2) return [s];
    const out: Section[] = [{ heading: s.heading, items: [] }];
    for (const item of s.items) {
      if (item.kind === "h") out.push({ heading: item.text, items: [] });
      else out[out.length - 1]!.items.push(item);
    }
    return out.filter((x) => x.items.length || (x.heading && x === out[0] && out.length === 1));
  });
}

export interface FaqEntry { q: string; a: Item[] }
export interface FaqGroup { category: string; entries: FaqEntry[] }

/** Parses "question heading followed by answer blocks" pages into grouped Q&A. */
export function toFaq(page: WixPage): FaqGroup[] {
  const groups: FaqGroup[] = [];
  let group: FaqGroup = { category: "Venue & dates", entries: [] };
  let entry: FaqEntry | null = null;
  const addTo = (item: Item) => {
    if (!entry) return;
    const last = entry.a[entry.a.length - 1];
    if (item.kind === "ul" && last?.kind === "ul") last.items.push(...item.items);
    else entry.a.push(item);
  };

  for (const b of page.blocks) {
    const raw = b.text.trim();
    if (NAV.test(raw) || FILLER.test(raw)) continue;
    const [first = "", ...rest] = raw.split("\n");
    const firstLine = tidy(first);
    if (/^AFRO PLUS FEST \d{4}-FAQ GUIDE$/i.test(raw) || /^contact us$/i.test(raw)) continue;
    if (b.tag.startsWith("h") && firstLine.endsWith("?")) {
      entry = { q: firstLine, a: [] };
      group.entries.push(entry);
      if (rest.length) addTo({ kind: "p", text: rest.join("\n") });
    } else if (b.tag === "p" && looksLikeHeading(firstLine) && !rest.length) {
      if (group.entries.length) groups.push(group);
      group = { category: firstLine, entries: [] };
      entry = null;
    } else if (b.tag === "li") {
      addTo({ kind: "ul", items: [tidy(raw)] });
    } else {
      addTo({ kind: "p", text: tidy(raw) });
    }
  }
  if (group.entries.length) groups.push(group);
  // Drop questions whose answer did not survive extraction (shown as images on Wix).
  return groups.map((g) => ({ ...g, entries: g.entries.filter((e) => e.a.length) })).filter((g) => g.entries.length);
}

/** First external link on a page that matches, for re-attaching CTA buttons. */
export const linkMatching = (page: WixPage, re: RegExp) =>
  page.links.map((l) => l.replace(/&amp;/g, "&")).find((l) => re.test(l));
