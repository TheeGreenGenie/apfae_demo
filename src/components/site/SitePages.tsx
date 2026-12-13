import Image from "next/image";
import Link from "next/link";
import type { AfroEvent, Performance } from "@/lib/content-model/types";
import { formatClock, formatDay } from "@/lib/content-model/lifecycle";
import { demoEvents } from "@/lib/demo-data/events";
import { aboutCopy, pillars } from "@/lib/content/site-copy";
import { linkMatching, toFaq, toSections, wix } from "@/lib/content/wix";
import { contact, publishedSocials } from "@/lib/brand/socials";
import { festEvent } from "@/lib/site";
import sponsorsRaw from "../../../data/festival-snapshot/sponsors.json";
import poster2025 from "@/assets/fest-2025-lineup.webp";
import poster2026 from "@/assets/fest-2026-lineup.webp";
import { Sections, Items } from "./Prose";
import { FaqList } from "./FaqList";
import { EventCollection, StatusBadges, TicketButton } from "./EventBits";

export interface SitePage {
  title: string;
  lead?: string;
  /** Shown above migrated festival-guide content. */
  edition?: boolean;
  body: React.ReactNode;
}

const ext = { target: "_blank", rel: "noopener noreferrer" } as const;
const NewTab = () => <span className="sr-only"> (opens in a new tab)</span>;

export const LINKS = {
  parking: linkMatching(wix.essentials!, /seatgeek/) ?? "https://seatgeek.com/afro-plus-festival-tickets/parking",
  hotels: linkMatching(wix.travel!, /crewfare/) ?? "https://crewfare.com/events/afro-plus-festival-26",
  metro: "https://www.wmata.com/",
  lockers: "https://secure.mobilecharginglockers.com/event/afro-plus-fest-locker-rental-2026",
  vipTables: "https://pci.jotform.com/form/261938473745066",
  festivalApp: "https://theafroplusfest.app/",
};

const press = (wix.fest!.links ?? []).filter((l) => /essence|rap-up|uproxx|grungecake/.test(l));
const pressName = (url: string) =>
  url.includes("essence") ? "Essence" : url.includes("rap-up") ? "Rap-Up" : url.includes("uproxx") ? "Uproxx" : "GRUNGECAKE";

/** Contact addresses as published on the current site. They conflict between pages; see notice. */
const CONTACTS = [
  { label: "General information", email: "info@theafroplus.com", source: "Contact page & FAQ" },
  { label: "Partnerships & sponsorship", email: "partnerships@theafroplus.com", source: "2026 FAQ" },
  { label: "Partnerships", email: "hello@theafroplus.com", source: "Contact page" },
  { label: "PR", email: "pr@theafroplus.com", source: "Contact page" },
  { label: "Media", email: "media@theafroplus.com", source: "Contact page" },
  { label: "Accredited media & verified press", email: "marketing@theafroplus.com", source: "2026 FAQ" },
  { label: "Vendors", email: "vendors@theafroplus.com", source: "Contact page" },
];

function ContactConflict() {
  return (
    <p className="notice">
      <strong>For the team:</strong> the current site lists different addresses on different pages (for example, partnerships at both{" "}
      <code>hello@</code> and <code>partnerships@</code>, and press at <code>pr@</code>, <code>media@</code> and <code>marketing@</code>).
      Confirm one address per purpose before launch.
    </p>
  );
}

function Lineup({ lineup, timeZone }: { lineup: Performance[]; timeZone: string }) {
  const day = (iso?: string) => (iso ? formatDay(iso, timeZone) : "Time TBA");
  const time = (iso?: string) => (iso ? formatClock(iso, timeZone) : "");
  const days = new Map<string, Performance[]>();
  for (const p of lineup) days.set(day(p.start), [...(days.get(day(p.start)) ?? []), p]);
  return (
    <div className="evo-days">
      {[...days].map(([d, sets]) => (
        <section key={d}>
          <h3>{d}</h3>
          <ul className="evo-sets">
            {sets.map((p) => (
              <li key={p.name + p.start}>
                <span className="evo-set-time">{time(p.start)}</span>
                <strong>{p.name}</strong>
                {p.stage && <span className="muted">{p.stage}</span>}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

function FestFacts({ fest }: { fest: AfroEvent }) {
  return (
    <div className="evo-factbar">
      <div><span className="evo-eyebrow">When</span><strong>{fest.dateLabel ?? "Dates TBA"}</strong></div>
      <div><span className="evo-eyebrow">Where</span><strong>{fest.venue?.name ?? "TBA"}</strong></div>
      <div><span className="evo-eyebrow">Status</span><StatusBadges event={fest} /></div>
      <div><TicketButton event={fest} /></div>
    </div>
  );
}

export function sitePage(path: string, base: string): SitePage | null {
  const fest = festEvent();
  const fest2026 = demoEvents.find((e) => e.slug === "afro-plus-fest-2026");
  const faq = toFaq(wix.faq2026!);

  switch (path) {
    case "fest/":
      return {
        title: fest?.title ?? "Afro+ Fest",
        lead: "A celebration of global Black music and culture. Afrobeats, Dancehall, Hip-Hop, Amapiano and diaspora culture, over Labor Day Weekend in the DMV.",
        body: (
          <>
            {fest && <FestFacts fest={fest} />}
            <div className="evo-tiles">
              <Link href={`${base}fest/lineup/`} className="evo-tile"><strong>Lineup</strong><span>2027 lineup to be announced · see the 2026 set times</span></Link>
              <Link href={`${base}fest/guide/`} className="evo-tile"><strong>Festival guide</strong><span>Hours, entry, bag policy, ID, parking</span></Link>
              <Link href={`${base}fest/faq/`} className="evo-tile"><strong>FAQ</strong><span>{faq.reduce((n, g) => n + g.entries.length, 0)} answers, searchable</span></Link>
              <Link href={`${base}fest/app/`} className="evo-tile"><strong>Festival app</strong><span>Schedule, map and live updates on the day</span></Link>
            </div>
            <section className="evo-prose">
              <h2>About the festival</h2>
              {wix.sponsor!.blocks.slice(6, 8).map((b) => <p key={b.text.slice(0, 20)}>{b.text}</p>)}
              <h2>Afro+ Week</h2>
              <p>Afro Plus Fest isn&apos;t just one day. It&apos;s an entire week of celebration, from pre-parties to after-parties and exclusive events the day after.</p>
              <p className="muted">GA+, Silver VIP, and Gold VIP ticket holders have previously received complimentary access to select Afro+ Week events. 2027 details to be confirmed.</p>
              {press.length > 0 && (
                <>
                  <h2>In the press</h2>
                  <ul>{press.map((u) => <li key={u}><a href={u} {...ext}>{pressName(u)}: Afro+ Fest 2025 coverage<NewTab /></a></li>)}</ul>
                </>
              )}
            </section>
          </>
        ),
      };

    case "fest/lineup/":
      return {
        title: "Lineup",
        lead: "The Afro+ Fest 2027 lineup hasn't been announced yet. Here's how 2026 played out.",
        body: (
          <>
            {fest && <p><TicketButton event={fest} /></p>}
            {fest2026?.lineup && (
              <section>
                <h2>Afro+ Fest 2026: set times</h2>
                <p className="muted">From the festival app. Times in Eastern Time.</p>
                <Lineup lineup={fest2026.lineup} timeZone={fest2026.timeZone} />
              </section>
            )}
          </>
        ),
      };

    case "fest/tickets/":
      return {
        title: "Tickets & updates",
        body: fest ? (
          <div className="evo-prose">
            <FestFacts fest={fest} />
            <p>Tickets for Afro+ Fest 2027 aren&apos;t on sale yet. Sign up to hear first when each ticket batch drops; batches sell out, and the site will show which batch is live, sold out, or coming next.</p>
            <h2>VIP tables</h2>
            <p>Table reservations were handled through a reservation form in 2026. <a href={LINKS.vipTables} {...ext}>2026 VIP table reservation form<NewTab /></a></p>
            <h2>Ticket questions</h2>
            {faq.filter((g) => /ticket|payment/i.test(g.category)).flatMap((g) => g.entries).map((e) => (
              <details key={e.q}><summary>{e.q}</summary><div className="evo-faq-a"><Items items={e.a} /></div></details>
            ))}
          </div>
        ) : null,
      };

    case "fest/app/":
      return {
        title: "Festival app",
        lead: "Everything you need on the day: schedule, map, parking, live updates and your saved artists.",
        body: (
          <div className="evo-prose">
            <p><a className="evo-cta" href={LINKS.festivalApp} {...ext}>Open theafroplusfest.app<NewTab /></a></p>
            <p>Two redesigned versions of the app are part of this demo:</p>
            <ul>
              <li><Link href="/app/evolution/">App Evolution</Link>: the current app, completed and easier to use.</li>
              <li><Link href="/app/revamp/">App Revamp</Link>: a multi-event companion with live and archive modes.</li>
            </ul>
          </div>
        ),
      };

    case "fest/guide/":
      return { title: "Essentials & hours", edition: true, body: <Sections sections={toSections(wix.essentials!, { skipFirstHeading: false })} /> };
    case "fest/guide/travel/":
      return {
        title: "Travel, hotels & parking",
        edition: true,
        body: (
          <>
            <p className="evo-actions-row">
              <a className="evo-cta" href={LINKS.parking} {...ext}>Buy parking<NewTab /></a>
              <a className="evo-cta evo-cta-ghost-dark" href={LINKS.hotels} {...ext}>Book a hotel<NewTab /></a>
              <a className="evo-cta evo-cta-ghost-dark" href={LINKS.metro} {...ext}>Metro routes (WMATA)<NewTab /></a>
            </p>
            <Sections sections={toSections(wix.travel!, { skipFirstHeading: false })} />
          </>
        ),
      };
    case "fest/guide/accessibility/":
      return { title: "Accessibility", edition: true, body: <Sections sections={toSections(wix.accessibility!, { skipFirstHeading: true })} /> };
    case "fest/guide/safety/":
      return { title: "Health & safety", edition: true, body: <Sections sections={toSections(wix.health!, { skipFirstHeading: true })} /> };
    case "fest/guide/amenities/":
      return {
        title: "Amenities & lockers",
        edition: true,
        body: (
          <>
            <p><a className="evo-cta" href={LINKS.lockers} {...ext}>Rent a locker (2026)<NewTab /></a></p>
            <Sections sections={toSections(wix.amenities!, { skipFirstHeading: true })} />
          </>
        ),
      };
    case "fest/guide/wristbands/":
      return { title: "Wristbands & entry", edition: true, body: <Sections sections={toSections(wix.wristbands!, { skipFirstHeading: true })} /> };

    case "fest/faq/":
      return {
        title: "Festival FAQ",
        edition: true,
        lead: "Five overlapping FAQ and guide pages on the current site, consolidated into one. Where they disagreed, the newest (2026) answer is kept.",
        body: <FaqList groups={faq} />,
      };

    case "fest/history/":
      return {
        title: "Past festivals",
        body: (
          <div className="evo-history">
            <article className="evo-edition">
              <Image src={poster2026} alt="Afro+ Fest 2026 lineup poster: Davido, Tems, Wizkid, Lil Baby, Latto, Sexyy Red, Chief Keef and more." sizes="(min-width: 900px) 320px, 90vw" />
              <div>
                <h2>Afro+ Fest 2026</h2>
                <p><strong>September 4–6, 2026</strong> · Northwest Stadium Festival Grounds, Landover, MD</p>
                <p>Three days, two stages (Afro+ Legacy Stage and Fan UP Unity Stage), {fest2026?.lineup?.length ?? 0} acts.</p>
                <p><Link href={`${base}events/afro-plus-fest-2026/`}>Full 2026 lineup</Link></p>
              </div>
            </article>
            <article className="evo-edition">
              <Image src={poster2025} alt="Afro+ Fest 2025 lineup poster: Gunna, Asake, Machel Montano, Shenseea, Uncle Waffles, Shatta Wale and more." sizes="(min-width: 900px) 320px, 90vw" />
              <div>
                <h2>Afro+ Fest 2025</h2>
                <p><strong>August 31, 2025</strong> · RFK Festival Grounds, Washington, DC · presented by Events DC</p>
                <p>The first Afro+ Fest, headlined by Gunna and Asake.</p>
                {press.length > 0 && <ul>{press.map((u) => <li key={u}><a href={u} {...ext}>{pressName(u)}<NewTab /></a></li>)}</ul>}
              </div>
            </article>
          </div>
        ),
      };

    case "events/":
      return {
        title: "Upcoming events",
        body: <EventCollection events={demoEvents} base={base} which="current" layout="grid" label="Upcoming events" />,
      };

    case "events/history/":
      return {
        title: "Event history",
        lead: "Afro Plus has been throwing events across the DMV and beyond for nearly a decade.",
        body: (
          <>
            <EventCollection events={demoEvents} base={base} which="past" layout="grid" label="Past events" />
            <section className="evo-prose">
              <h2>Earlier events</h2>
              <p className="muted">From the current site&apos;s gallery and event pages; recaps and photos to be supplied by the team.</p>
              <ul>
                <li><strong>Lagos Island DC</strong> · September 30, 2023</li>
                <li><strong>Black Stars Brunch</strong> · March 10, 2023</li>
                <li><strong>Lagos Weekend DC</strong> · Lagos Island DC II and the Nigerian Independence Brunch, at Karma DC</li>
                <li><strong>Afro+Piano DC</strong> · Amapiano stage and Afro+ stage at Karma DC</li>
                <li><strong>Afro+ Houston</strong> · Afro Plus Tech after-party and Afro+ Lituation, November 15–16</li>
                <li><strong>Afro+ Week 2025</strong> · official pre-parties and after-parties, Labor Day Weekend</li>
              </ul>
            </section>
          </>
        ),
      };

    case "sponsors/":
      return {
        title: "Partner with Afro+ Fest",
        lead: wix.sponsor!.blocks[5]?.text,
        body: (
          <div className="evo-prose">
            {wix.sponsor!.blocks.slice(6, 9).map((b) => <p key={b.text.slice(0, 20)}>{b.text}</p>)}
            <p className="evo-actions-row">
              <a className="evo-cta" href="mailto:partnerships@theafroplus.com?subject=Afro%2B%20Fest%202027%20partnership">Email partnerships</a>
            </p>
            <h2>2026 partners</h2>
            <ul>{(sponsorsRaw as { name: string; tier: string; published: boolean }[]).filter((s) => s.published).map((s) => <li key={s.name}>{s.name} <span className="muted">({s.tier})</span></li>)}</ul>
            <p className="notice"><strong>For the team:</strong> add a sponsorship deck download, partner tiers, and past activation photos. The current sponsor form is a Wix form with no confirmation of where submissions go.</p>
            <ContactConflict />
          </div>
        ),
      };

    case "vendors/":
      return {
        title: "Vendors",
        lead: "Food, fashion, art, and culture vendors are a big part of every Afro+ event.",
        body: (
          <div className="evo-prose">
            <div className="evo-closed" role="status">
              <strong>Vendor applications for Afro+ Fest 2027 aren&apos;t open yet.</strong>
              <p>Join the mailing list to hear when they open, or email the vendor team.</p>
              <p className="evo-actions-row">
                <a className="evo-cta" href={contact.mailingList} {...ext}>Get notified<NewTab /></a>
                <a className="evo-cta evo-cta-ghost-dark" href="mailto:vendors@theafroplus.com">vendors@theafroplus.com</a>
              </p>
            </div>
            <p className="notice"><strong>For the team:</strong> the current vendor page has no text, only three Google Forms, and all three require a Google sign-in (HTTP 401 for the public), so most prospective vendors cannot apply. The new page shows an honest closed state until a public form is ready.</p>
          </div>
        ),
      };

    case "about/":
      return { title: "Our story", body: <div className="evo-prose">{aboutCopy.map((p) => <p key={p.slice(0, 20)}>{p}</p>)}</div> };

    case "about/pillars/":
      return {
        title: "The 4 pillars of Afro+",
        body: (
          <ul className="evo-pillar-list">
            {pillars.map((p) => (
              <li key={p.title}>
                <h2>{p.title}{!p.titleConfirmed && <span className="badge badge-warn">Heading to confirm</span>}</h2>
                <p>{p.body}</p>
                <p className="muted">{p.examples}</p>
              </li>
            ))}
          </ul>
        ),
      };

    case "about/gallery/":
      return {
        title: "Gallery & recaps",
        body: (
          <div className="evo-prose">
            <div className="evo-gallery">
              <Image src={poster2026} alt="Afro+ Fest 2026 lineup poster" sizes="300px" />
              <Image src={poster2025} alt="Afro+ Fest 2025 lineup poster" sizes="300px" />
            </div>
            <p>Photo galleries from Lagos Island DC, Black Stars Brunch, community service days and each Afro+ Fest live on the current site and on <a href="https://www.instagram.com/theafroplus" {...ext}>Instagram<NewTab /></a>.</p>
            <p className="notice"><strong>For the team:</strong> send original gallery photos and recap videos; the demo doesn&apos;t copy Wix-hosted galleries.</p>
          </div>
        ),
      };

    case "about/join/":
      return {
        title: "Join the team",
        body: (
          <div className="evo-prose">
            <div className="evo-closed" role="status">
              <strong>Applications for the 2027 team aren&apos;t open yet.</strong>
              <p>Follow along for volunteer, street-team and staff calls.</p>
              <p><a className="evo-cta" href={contact.mailingList} {...ext}>Get notified<NewTab /></a></p>
            </div>
            <p className="notice"><strong>For the team:</strong> the current &ldquo;Join the team&rdquo; page links a Google Form titled &ldquo;Join Afro Plus Fest 2026&rdquo; that is no longer accepting responses, plus an Airtable form; it should show a closed state like this one.</p>
          </div>
        ),
      };

    case "about/press/":
      return {
        title: "Press & media",
        body: (
          <div className="evo-prose">
            <p>Accredited media outlets and verified press: <a href="mailto:marketing@theafroplus.com">marketing@theafroplus.com</a></p>
            {press.length > 0 && (<><h2>Coverage</h2><ul>{press.map((u) => <li key={u}><a href={u} {...ext}>{pressName(u)}<NewTab /></a></li>)}</ul></>)}
            <ContactConflict />
          </div>
        ),
      };

    case "contact/":
      return {
        title: "Contact",
        body: (
          <div className="evo-prose">
            <dl className="evo-contacts">
              {CONTACTS.map((c) => (
                <div key={c.email}><dt>{c.label}</dt><dd><a href={`mailto:${c.email}`}>{c.email}</a> <span className="muted">({c.source})</span></dd></div>
              ))}
            </dl>
            <h2>Social</h2>
            <ul>{publishedSocials.map((s) => <li key={s.label}><a href={s.url} {...ext}>{s.label} {s.handle}<NewTab /></a></li>)}</ul>
            <ContactConflict />
          </div>
        ),
      };
  }
  return null;
}
