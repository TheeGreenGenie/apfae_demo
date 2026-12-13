import Link from "next/link";
import type { AfroEvent } from "@/lib/content-model/types";
import { formatEventDate } from "@/lib/content-model/lifecycle";
import { StatusBadges, TicketButton } from "./EventBits";

export function EventDetail({ event: e, base }: { event: AfroEvent; base: string }) {
  return (
    <main className="evo-main evo-container evo-page">
      <nav aria-label="Breadcrumb" className="evo-crumbs"><Link href={`${base}events/`}>Events</Link> / {e.title}</nav>
      <div className="evo-event">
        {e.posterUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={e.posterUrl} alt={`${e.title} artwork`} className="evo-event-art" />
        )}
        <div>
          <h1>{e.title}</h1>
          <p><StatusBadges event={e} /></p>
          <dl className="evo-facts">
            <div><dt>When</dt><dd>{formatEventDate(e)}</dd></div>
            {e.venue && <div><dt>Where</dt><dd>{e.venue.name}{e.venue.address ? `, ${e.venue.address}` : ""}</dd></div>}
          </dl>
          {e.summary && <p>{e.summary}</p>}
          <div className="evo-hero-actions">
            <TicketButton event={e} />
            {e.tickets?.infoUrl && (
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
              <li key={p.name + (p.start ?? "")}><strong>{p.name}</strong>{p.stage && <span className="muted"> · {p.stage}</span>}</li>
            ))}
          </ul>
        </section>
      )}
      {e.reviewNote && <p className="notice"><strong>Reviewer note (from the festival app data):</strong> {e.reviewNote}</p>}
    </main>
  );
}
