import Link from "next/link";
import { concepts } from "@/lib/concepts";
import { demoEvents } from "@/lib/demo-data/events";
import { formatEventDate, sortEvents } from "@/lib/content-model/lifecycle";

export default function Home() {
  // Static export: states are computed at build time. A client-side demo clock comes in Phase 1/2.
  const now = new Date();
  const events = sortEvents(demoEvents, now, { includeDrafts: true });

  return (
    <main className="container">
      <p className="eyebrow">Afro Plus · Concept demonstration</p>
      <h1>Four directions for the Afro Plus digital ecosystem</h1>
      <p className="lede">
        Two concepts each for <strong>theafroplus.com</strong> and <strong>theafroplusfest.app</strong>: an
        evolution of what exists today, and a full revamp.
      </p>

      <ul className="cards">
        {concepts.map((c) => (
          <li key={c.href} className="card">
            <p className="eyebrow">{c.property}</p>
            <h2><Link href={c.href}>{c.title}</Link></h2>
            <p>{c.blurb}</p>
          </li>
        ))}
      </ul>

      <section aria-labelledby="data-h">
        <h2 id="data-h">Demo event data</h2>
        <p className="muted">Lifecycle states computed from shared fixtures. Unconfirmed records are labeled.</p>
        <ul className="events">
          {events.map(({ event: e, state: s }) => (
            <li key={e.id} className="event">
              <div>
                <strong>{e.title}</strong> <span className="badge">{s.badge}</span>{" "}
                {e.dataStatus !== "confirmed" && <span className="badge badge-warn">{e.dataStatus}</span>}
                {(e.visibility === "draft" || e.visibility === "preview") && <span className="badge badge-warn">{e.visibility}</span>}
              </div>
              <div className="muted">{formatEventDate(e)}{e.venue ? ` · ${e.venue.city}` : ""}</div>
              {s.ticketCta && (
                <a href={s.ticketCta.url} rel="noopener noreferrer" target="_blank">
                  {s.ticketCta.label}<span className="sr-only"> (opens in a new tab)</span>
                </a>
              )}
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
