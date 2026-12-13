export interface Concept {
  href: string;
  title: string;
  property: string;
  blurb: string;
  fixes: string[];
  tryThis: { label: string; href: string }[];
  phone?: boolean;
}

const LIVE = "at=2026-09-05T21:00:00-04:00";

export const concepts: Concept[] = [
  {
    href: "/website/evolution/",
    title: "Website — Evolution",
    property: "theafroplus.com",
    blurb: "Today's site, cleaned up: one navigation everywhere, guide content you can find, and event states that are never stale.",
    fixes: [
      "Desktop and mobile menus that disagree, plus Wix's own social links in the footer",
      "Five overlapping guide/FAQ pages with conflicting answers",
      "Sold-out or past events still showing “Buy tickets”",
      "Sponsors and vendors buried; vendor forms the public can't open",
    ],
    tryThis: [
      { label: "Search the consolidated FAQ for “parking”", href: "/website/evolution/fest/faq/" },
      { label: "Open the menu on a phone-sized window", href: "/website/evolution/" },
      { label: "Set the demo clock to “Fest 2026 · Saturday” and watch the home page change", href: `/website/evolution/?${LIVE}` },
    ],
  },
  {
    href: "/website/revamp/",
    title: "Website — Revamp",
    property: "theafroplus.com",
    blurb: "A new, immersive brand home: logo entrance, campaign storytelling, themed event pages and a year-by-year archive.",
    fixes: [
      "No home for Afro+'s history: past events disappear",
      "Every event page looks the same regardless of its creative",
      "London and the 2027 return have no clear call to action",
    ],
    tryThis: [
      { label: "Open the Accra II Miami event page", href: "/website/revamp/events/accra-ii-miami-2027/" },
      { label: "Browse the archive by year", href: "/website/revamp/events/history/" },
      { label: "Reload the home page in a new tab to see the logo entrance", href: "/website/revamp/" },
    ],
  },
  {
    href: "/app/evolution/",
    title: "App — Evolution",
    property: "theafroplusfest.app",
    blurb: "The current festival app, completed: event switcher, Now & Next, My Schedule, map with list, parking and honest empty states.",
    fixes: [
      "Unfinished routes (/history, /lineup, /preview) and features that look done but aren't",
      "Single-event design although Afro+ runs events all year",
      "Map-only information that's hard to use one-handed or with a screen reader",
    ],
    tryThis: [
      { label: "See live mode on Saturday night of Fest 2026", href: `/app/evolution/?${LIVE}&event=afro-plus-fest-2026` },
      { label: "Star a few artists, then open My schedule", href: `/app/evolution/?${LIVE}&event=afro-plus-fest-2026&tab=schedule` },
      { label: "Filter parking for accessible lots", href: `/app/evolution/?${LIVE}&event=afro-plus-fest-2026&tab=info` },
    ],
    phone: true,
  },
  {
    href: "/app/revamp/",
    title: "App — Revamp",
    property: "theafroplusfest.app",
    blurb: "A multi-event companion: themed event hubs that switch between pre-event, live and relive modes, with a personal itinerary.",
    fixes: [
      "Nothing to do in the app before or after an event",
      "No way to plan around clashing sets or share a plan with friends",
      "Safety alerts mixed in with promotions",
    ],
    tryThis: [
      { label: "Open the Accra II Miami hub (pre-event mode)", href: "/app/revamp/?event=accra-ii-miami-2027" },
      { label: "Pick clashing sets on the timeline", href: `/app/revamp/?${LIVE}&tab=schedule` },
      { label: "Share your itinerary from My Afro+", href: "/app/revamp/?tab=me" },
    ],
    phone: true,
  },
];
