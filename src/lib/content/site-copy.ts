/** Copy migrated verbatim from theafroplus.com (fetched 2026-12-12) unless marked otherwise. */

export const aboutCopy = [
  "Afro Plus was founded by a group of first-generation Africans from across the diaspora who came together with a shared ambition to elevate the standard of events, community involvement, and networking across the diaspora in the DMV area. We aim to eventually expand our impact throughout the entire United States.",
  "Our organization was officially birthed and given the name Afro Plus in 2022, after we had been orchestrating various successful events and concerts including Heat Wave, Lagos Island DC, and many others for almost a decade. We've worked with artists such as Burna Boy, Tiwa Savage, Adekunle Gold, ASAKE, and TENI, to name a few.",
  "This rich history of nearly ten years of active engagement and celebration has positioned us as a pivotal force in the diaspora community. We strive to provide more than just events. Our mission extends into promoting cultural awareness, education, and community service, enhancing the connections and enriching the experiences of all those involved.",
];

export const footerBlurb =
  "Founded by first-generation Africans from across the diaspora to elevate events, community, and networking in the DMV.";

export interface Pillar {
  title: string;
  /** false = the live site shows this heading as an image; wording inferred, confirm with the team. */
  titleConfirmed: boolean;
  body: string;
  examples: string;
}

export const pillars: Pillar[] = [
  {
    title: "Culture & Arts",
    titleConfirmed: false,
    body: "Shedding light on the beauty and talent that derive from the diaspora. Creating an informative avenue for clarity and understanding on the cultures that make up the diaspora.",
    examples: "Showcasing fashion designers, artists such as architects, painters and magazine editors, etc.",
  },
  {
    title: "Education & Networking",
    titleConfirmed: true,
    body: "Building the generation's comprehension on finance, business, cultural understanding and higher education. Creating spaces where an exchange of knowledge can take place.",
    examples: "Financial literacy classes, college prep opportunities, networking happy hours, etc.",
  },
  {
    title: "Entertainment",
    titleConfirmed: false,
    body: "A shared place for enjoyment that brings the community together and showcases the musical capabilities of the diaspora. Challenging the social norms by breaking barriers and uniting all walks of life under a common love for music.",
    examples: "Concerts, parties, logistics for other people's events, etc.",
  },
  {
    title: "Community Service",
    titleConfirmed: false,
    body: "Providing aid to empower and better the lives of those in the community by volunteering, donating and supporting local efforts and organizations. Building relationships within communities and establishing greater social cohesion.",
    examples: "Distant Relatives project, mental health seminars, etc.",
  },
];

/** Where each new page's content comes from on the current Wix site (plan §12). Shown to reviewers. */
export const legacySources: Record<string, string[]> = {
  "fest/": ["/afroplusfest", "/copy-of-afro-fest", "/eventsweek", "/afroplusweek"],
  "fest/history/": ["/afroplusfest"],
  "about/gallery/": ["/team-1"],
  "fest/lineup/": ["/afroplusfest"],
  "fest/tickets/": ["/viptables"],
  "fest/guide/": ["/team-3", "/copy-of-travel"],
  "fest/guide/travel/": ["/travel", "/hotelparking"],
  "fest/guide/accessibility/": ["/copy-of-guide-page3"],
  "fest/guide/safety/": ["/copy-of-guide-page2"],
  "fest/guide/amenities/": ["/copy-of-guide", "/copy-of-guide-page", "/lockers"],
  "fest/guide/wristbands/": ["/copy-of-guide-page4"],
  "fest/faq/": ["/faqs", "/copy-of-guide2", "/copy-of-guide-page5", "/team-3"],
  "events/history/": ["/team-1", "/eventsweek", "/afroplusweek", "/houston", "/copy-of-afro-houston", "/afropiano", "/lagosdc", "/lagos-island", "/copy-of-lagos-island"],
  "sponsors/": ["/afrosponsor", "/contact-8-1"],
  "vendors/": ["/vendor", "/vendors"],
  "about/": ["/about"],
  "about/pillars/": ["/the-4-pillars-of-afro"],
  "about/join/": ["/copy-of-about-1"],
  "contact/": ["/contact", "/contact-8"],
};
