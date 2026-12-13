import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { EventCard } from "@/components/site/EventCard";
import { formatEventDate, getDisplayState } from "@/lib/content-model/lifecycle";
import { demoEvents } from "@/lib/demo-data/events";
import { aboutCopy, legacySources, pillars } from "@/lib/content/site-copy";
import { contact, publishedSocials } from "@/lib/brand/socials";
import { allNavPaths, mainNav } from "@/lib/navigation";
import { EVO_BASE, buildNow, currentEvents, pastEvents } from "@/lib/site";

export const dynamicParams = false;

const toPath = (slug: string[]) => `${slug.join("/")}/`;

export function generateStaticParams() {
  const nav = allNavPaths().map((p) => p.replace(/\/$/, "").split("/"));
  const events = demoEvents.map((e) => ["events", e.slug]);
  const seen = new Set<string>();
  return [...nav, ...events]
    .filter((s) => {
      const k = s.join("/");
      return seen.has(k) ? false : (seen.add(k), true);
    })
    .map((slug) => ({ slug }));
}

function titleFor(path: string): string {
  for (const g of mainNav) {
    if (g.path === path && !g.children) return g.label;
    for (const c of g.children ?? []) for (const l of c.links) if (l.path === path) return l.label;
  }
  return path === "contact/" ? "Contact" : "Afro Plus";
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string[] }> }): Promise<Metadata> {
  const { slug } = await params;
  const ev = slug[0] === "events" && slug[1] ? demoEvents.find((e) => e.slug === slug[1]) : undefined;
  return { title: ev ? ev.title : titleFor(toPath(slug)) };
}

export default async function Page({ params }: { params: Promise<{ slug: string[] }> }) {
  const { slug } = await params;
  const path = toPath(slug);
  const now = buildNow();
  const b = EVO_BASE;

  // Event detail pages
  if (slug[0] === "events" && slug.length === 2 && slug[1] !== "history") {
    const e = demoEvents.find((x) => x.slug === slug[1]);
    if (!e) notFound();
    const s = getDisplayState(e, now);
    return (
      <main className="evo-main evo-container evo-page">
        <nav aria-label="Breadcrumb" className="evo-crumbs"><Link href={`${b}events/`}>Events</Link> / {e.title}</nav>
        <div className="evo-event">
          {e.posterUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={e.posterUrl} alt={`${e.title} artwork`} className="evo-event-art" />
          )}
          <div>
            <h1>{e.title}</h1>
            <p className="evo-badges">
              <span className="badge">{s.badge}</span>
              {e.dataStatus === "provisional" && <span className="badge badge-warn">Details pending</span>}
            </p>
            <dl className="evo-facts">
              <div><dt>When</dt><dd>{formatEventDate(e)}</dd></div>
              {e.venue && <div><dt>Where</dt><dd>{e.venue.name}{e.venue.address ? `, ${e.venue.address}` : ""}</dd></div>}
            </dl>
            {e.summary && <p>{e.summary}</p>}
            <div className="evo-hero-actions">
              {s.ticketCta && (
                <a className="evo-cta" href={s.ticketCta.url} target="_blank" rel="noopener noreferrer">
                  {s.ticketCta.label}<span className="sr-only"> (opens in a new tab)</span>
                </a>
              )}
              {e.tickets?.infoUrl && s.listing !== "past" && (
                <a className="evo-cta evo-cta-ghost-dark" href={e.tickets.infoUrl} target="_blank" rel="noopener noreferrer">
                  More info<span className="sr-only"> (opens in a new tab)</span>
                </a>
              )}
            </div>
          </div>
        </div>
        {e.itinerary && e.itinerary.length > 0 && (
          <section><h2>The weekend</h2><ul className="evo-list">{e.itinerary.map((i) => <li key={i}>{i}</li>)}</ul></section>
        )}
        {e.lineup && e.lineup.length > 0 && (
          <section>
            <h2>Lineup</h2>
            <ul className="evo-lineup">
              {e.lineup.map((p) => (
                <li key={p.name + (p.start ?? "")}>
                  <strong>{p.name}</strong>
                  {p.stage && <span className="muted"> · {p.stage}</span>}
                </li>
              ))}
            </ul>
          </section>
        )}
        {e.reviewNote && <p className="notice"><strong>Reviewer note (from the festival app data):</strong> {e.reviewNote}</p>}
      </main>
    );
  }

  const title = titleFor(path);
  let body: React.ReactNode;

  if (path === "events/" || path === "events/history/") {
    const list = path === "events/" ? currentEvents(now) : pastEvents(now);
    body = list.length ? (
      <ul className="evo-grid">{list.map((x) => <li key={x.event.id}><EventCard {...x} base={b} /></li>)}</ul>
    ) : (
      <div className="evo-empty"><p>No upcoming events right now. Join the mailing list to hear first.</p>
        <a className="evo-cta" href={contact.mailingList} target="_blank" rel="noopener noreferrer">Join the mailing list</a></div>
    );
  } else if (path === "about/") {
    body = <div className="evo-prose">{aboutCopy.map((p) => <p key={p.slice(0, 20)}>{p}</p>)}</div>;
  } else if (path === "about/pillars/") {
    body = (
      <ul className="evo-pillar-list">
        {pillars.map((p) => (
          <li key={p.title}>
            <h2>{p.title}{!p.titleConfirmed && <span className="badge badge-warn">Heading to confirm</span>}</h2>
            <p>{p.body}</p>
            <p className="muted">{p.examples}</p>
          </li>
        ))}
      </ul>
    );
  } else if (path === "contact/") {
    body = (
      <div className="evo-prose">
        <p>General enquiries: <a href={`mailto:${contact.email}`}>{contact.email}</a></p>
        <p>Sponsorship and vendor enquiries have their own pages: <Link href={`${b}sponsors/`}>Sponsors</Link> · <Link href={`${b}vendors/`}>Vendors</Link>.</p>
        <ul className="evo-list">{publishedSocials.map((s) => <li key={s.label}><a href={s.url} target="_blank" rel="noopener noreferrer">{s.label} {s.handle}</a></li>)}</ul>
        <p className="notice">Dedicated media, partnership, and vendor addresses to be confirmed by the team (plan §13).</p>
      </div>
    );
  } else {
    body = null;
  }

  const sources = legacySources[path];
  return (
    <main className="evo-main evo-container evo-page">
      <h1>{title}</h1>
      {body ?? (
        <p className="notice">
          This page is in the new structure; its content is still being migrated from the current site.
        </p>
      )}
      {sources && (
        <aside className="evo-migration" aria-label="Migration notes for reviewers">
          <p><strong>Replaces these current-site pages:</strong></p>
          <ul>
            {sources.map((s) => (
              <li key={s}><a href={`https://www.theafroplus.com${s}`} target="_blank" rel="noopener noreferrer"><code>{s}</code></a></li>
            ))}
          </ul>
        </aside>
      )}
    </main>
  );
}
