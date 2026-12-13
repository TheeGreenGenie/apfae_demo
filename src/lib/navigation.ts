/**
 * Website information architecture (draft for the navigation workshop, plan §7).
 * One source of truth: desktop menu, mobile drawer, and footer all render from this,
 * so they can never drift apart the way the current Wix desktop/mobile menus do.
 *
 * Principles:
 * - Afro+ Fest is permanent, so it is the first top-level item, not a sub-item of Events.
 * - Sponsors and Vendors are year-round revenue/recruitment funnels, so each is a direct
 *   top-level link (one click, no dropdown to open).
 * - Max five top-level items + one contextual CTA, so the bar fits at laptop widths.
 */

export interface NavLink {
  label: string;
  /** Path under the concept root, e.g. "fest/guide/" → /website/evolution/fest/guide/ */
  path: string;
  description?: string;
}

export interface NavGroup {
  label: string;
  path: string;
  /** Direct links have no children: one click, no dropdown. */
  children?: { heading?: string; links: NavLink[] }[];
}

export const mainNav: NavGroup[] = [
  {
    label: "Afro+ Fest",
    path: "fest/",
    children: [
      {
        heading: "Afro+ Fest 2027",
        links: [
          { label: "Fest 2027 overview", path: "fest/", description: "Washington, DC · September 3–6, 2027" },
          { label: "Lineup", path: "fest/lineup/" },
          { label: "Tickets & updates", path: "fest/tickets/" },
          { label: "Festival app", path: "fest/app/", description: "Schedule, map, and live updates" },
        ],
      },
      {
        heading: "Festival guide",
        links: [
          { label: "Essentials & hours", path: "fest/guide/" },
          { label: "Travel, hotels & parking", path: "fest/guide/travel/" },
          { label: "Accessibility", path: "fest/guide/accessibility/" },
          { label: "Health & safety", path: "fest/guide/safety/" },
          { label: "Amenities & lockers", path: "fest/guide/amenities/" },
          { label: "Wristbands & entry", path: "fest/guide/wristbands/" },
          { label: "FAQ", path: "fest/faq/" },
        ],
      },
      {
        heading: "Past festivals",
        links: [{ label: "Past festivals: 2025 & 2026", path: "fest/history/" }],
      },
    ],
  },
  {
    label: "Events",
    path: "events/",
    children: [
      {
        links: [
          { label: "Upcoming events", path: "events/" },
          { label: "Accra II Miami", path: "events/accra-ii-miami-2027/", description: "March 4–7, 2027 · Miami" },
          { label: "Event history", path: "events/history/", description: "Lagos Island, Afro+Piano, Houston, and more" },
        ],
      },
    ],
  },
  { label: "Sponsors", path: "sponsors/" },
  { label: "Vendors", path: "vendors/" },
  {
    label: "About",
    path: "about/",
    children: [
      {
        links: [
          { label: "Our story", path: "about/" },
          { label: "The 4 pillars of Afro+", path: "about/pillars/" },
          { label: "Gallery & recaps", path: "about/gallery/" },
          { label: "Join the team", path: "about/join/" },
          { label: "Press & media", path: "about/press/" },
          { label: "Contact", path: "contact/" },
        ],
      },
    ],
  },
];

/** Every unique path in the IA, used to pre-render pages and validate links. */
export function allNavPaths(): string[] {
  const set = new Set<string>(["contact/"]);
  for (const g of mainNav) {
    set.add(g.path);
    for (const col of g.children ?? []) for (const l of col.links) set.add(l.path);
  }
  return [...set];
}
