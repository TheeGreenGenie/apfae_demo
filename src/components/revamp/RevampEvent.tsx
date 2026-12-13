import Image from "next/image";
import Link from "next/link";
import type { AfroEvent } from "@/lib/content-model/types";
import { formatEventDate, parseInstant } from "@/lib/content-model/lifecycle";
import { eventTheme } from "@/lib/app/festival-data";
import { demoEvents } from "@/lib/demo-data/events";
import { StatusBadges, TicketButton, EventCard } from "@/components/site/EventBits";
import accraArt from "@/assets/accra-ii-miami-keyart.webp";
import { ShareButton } from "./ShareButton";

/** Event structured data. Past events keep their real (past) dates; nothing is labelled upcoming. */
function JsonLd({ e }: { e: AfroEvent }) {
  if (!e.schedule || e.visibility === "draft" || e.visibility === "preview") return null;
  const data = {
    "@context": "https://schema.org",
    "@type": "Event",
    name: e.title,
    startDate: new Date(parseInstant(e.schedule.start)).toISOString(),
    endDate: new Date(parseInstant(e.schedule.end)).toISOString(),
    eventStatus: e.override === "cancelled" ? "https://schema.org/EventCancelled" : e.override === "postponed" ? "https://schema.org/EventPostponed" : "https://schema.org/EventScheduled",
    location: e.venue ? { "@type": "Place", name: e.venue.name, address: e.venue.address ?? e.venue.name } : undefined,
    organizer: { "@type": "Organization", name: "Afro Plus", url: "https://www.theafroplus.com" },
    image: e.posterUrl ? [e.posterUrl] : undefined,
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />;
}

function Related({ e, base }: { e: AfroEvent; base: string }) {
  const others = demoEvents.filter((x) => x.id !== e.id).slice(0, 6);
  return (
    <section className="rev-related" aria-labelledby="rel-h">
      <h2 id="rel-h">More from Afro+</h2>
      <ul className="evo-grid">{others.map((x) => <li key={x.id}><EventCard event={x} base={base} /></li>)}</ul>
    </section>
  );
}

export function RevampEvent({ event: e, base }: { event: AfroEvent; base: string }) {
  if (e.slug === "accra-ii-miami-2027") return <AccraIIMiami event={e} base={base} />;
  const t = eventTheme(e.slug, e.series);
  return (
    <main className="rev-event" style={{ "--ev-accent": t.accent, "--ev-accent2": t.accent2, "--ev-glow": t.glow } as React.CSSProperties}>
      <JsonLd e={e} />
      <section className="rev-event-hero">
        {e.posterUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={e.posterUrl} alt={`${e.title} artwork`} className="rev-event-poster" />
        )}
        <div className="rev-event-info">
          <nav aria-label="Breadcrumb" className="evo-crumbs"><Link href={`${base}events/`}>Events</Link> / {e.title}</nav>
          <h1>{e.title}</h1>
          <p><StatusBadges event={e} onDark /></p>
          <dl className="rev-facts">
            <div><dt>When</dt><dd>{formatEventDate(e)} <small>({e.timeZone.replace("_", " ")} time)</small></dd></div>
            {e.venue && (
              <div><dt>Where</dt><dd>{e.venue.name}{e.venue.address ? `, ${e.venue.address}` : ""}{" "}
                <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${e.venue.name} ${e.venue.address ?? ""}`)}`} target="_blank" rel="noopener noreferrer">Directions<span className="sr-only"> (opens in a new tab)</span></a>
              </dd></div>
            )}
          </dl>
          {e.summary && <p className="rev-summary">{e.summary}</p>}
          <div className="evo-hero-actions">
            <TicketButton event={e} className="evo-cta evo-cta-gold" />
            {e.tickets?.infoUrl && <a className="evo-cta evo-cta-ghost" href={e.tickets.infoUrl} target="_blank" rel="noopener noreferrer">More info<span className="sr-only"> (opens in a new tab)</span></a>}
            <ShareButton title={e.title} />
          </div>
          {e.tickets?.provider === "posh" && (
            <p className="rev-rsvp">Posh &ldquo;going&rdquo; count appears here once the Posh integration is connected (needs organizer API access).</p>
          )}
        </div>
      </section>
      <div className="evo-container">
        {e.lineup && e.lineup.length > 0 && (
          <section className="rev-lineup" aria-labelledby="lu">
            <h2 id="lu">Lineup</h2>
            <ul>
              {e.lineup.map((p) => (
                <li key={p.name + (p.start ?? "")}>
                  {p.imageUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={p.imageUrl} alt="" loading="lazy" />
                  )}
                  <span>{p.name}</span>
                  {p.stage && <small>{p.stage}</small>}
                </li>
              ))}
            </ul>
          </section>
        )}
        {e.reviewNote && <p className="notice"><strong>Reviewer note (from the festival app data):</strong> {e.reviewNote}</p>}
        <Related e={e} base={base} />
      </div>
    </main>
  );
}

// ------------------------------------------------------------------------- Accra II Miami

/**
 * Original "open-world weekend" art direction: mission cards, heat-map gradients, destination
 * markers and a boarding-pass ticket. Uses the event's own key art; no third-party game marks,
 * logos, maps, fonts or characters are reproduced.
 */
function AccraIIMiami({ event: e, base }: { event: AfroEvent; base: string }) {
  const missions = (e.itinerary ?? []).map((line, i) => {
    const [day, ...rest] = line.split(": ");
    return { n: String(i + 1).padStart(2, "0"), day: rest.length ? day! : "", title: rest.length ? rest.join(": ") : line };
  });
  const days = [...new Set(missions.map((m) => m.day))];
  return (
    <main className="a2m">
      <JsonLd e={e} />
      <section className="a2m-hero">
        <div className="a2m-sun" aria-hidden="true" />
        <div className="a2m-hero-inner">
          <div className="a2m-hero-text">
            <p className="a2m-kicker">Afro+ × Chale Boyz · Ghana at 70</p>
            <h1><span>Accra</span><span><span className="a2m-ii">II</span> Miami</span></h1>
            <p className="a2m-dates">March 4–7, 2027 · Miami, FL</p>
            <p><StatusBadges event={e} onDark /></p>
            <div className="evo-hero-actions">
              <TicketButton event={e} className="a2m-cta" />
              <a className="evo-cta evo-cta-ghost" href="#missions">See the weekend</a>
              <ShareButton title={e.title} />
            </div>
          </div>
          <Image src={accraArt} alt="Accra II Miami × Chale Boyz key art: Independence Arch, Ocean Drive and Ghana flags in a Miami collage" className="a2m-art" priority sizes="(min-width: 900px) 480px, 90vw" />
        </div>
      </section>

      <section className="a2m-route" aria-label="Route">
        <div className="a2m-stop"><strong>ACC</strong><span>Accra</span></div>
        <div className="a2m-path" aria-hidden="true"><span>✈</span></div>
        <div className="a2m-stop"><strong>MIA</strong><span>Miami</span></div>
      </section>

      <section id="missions" className="a2m-missions" aria-labelledby="m-h">
        <h2 id="m-h">Mission select</h2>
        <p className="a2m-sub">Four days, {missions.length} experiences. Venues and times unlock as the organizers confirm them.</p>
        {days.map((d) => (
          <div key={d} className="a2m-day">
            <h3>{d || "Weekend"}</h3>
            <ul>
              {missions.filter((m) => m.day === d).map((m) => (
                <li key={m.n} className="a2m-card">
                  <span className="a2m-card-n">Mission {m.n}</span>
                  <strong>{m.title}</strong>
                  <span className="a2m-card-loc"><svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24"><path d="M12 22s7-6.2 7-12a7 7 0 10-14 0c0 5.8 7 12 7 12z" fill="currentColor" /></svg> Miami · venue TBC</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      <section className="a2m-pass-wrap" aria-labelledby="p-h">
        <h2 id="p-h" className="sr-only">Tickets</h2>
        <div className="a2m-pass">
          <div className="a2m-pass-main">
            <p className="a2m-pass-label">Boarding pass · Afro+</p>
            <div className="a2m-pass-route"><strong>ACC</strong><span aria-hidden="true">✈</span><strong>MIA</strong></div>
            <dl>
              <div><dt>Dates</dt><dd>Mar 4–7, 2027</dd></div>
              <div><dt>Gate</dt><dd>Posh</dd></div>
              <div><dt>Class</dt><dd>All access TBC</dd></div>
            </dl>
          </div>
          <div className="a2m-pass-stub">
            <TicketButton event={e} className="a2m-cta" fallback={<span className="a2m-muted">Tickets not on sale</span>} />
            {e.tickets?.infoUrl && <a href={e.tickets.infoUrl} target="_blank" rel="noopener noreferrer">All links<span className="sr-only"> (opens in a new tab)</span></a>}
          </div>
        </div>
        <p className="a2m-muted">{e.reviewNote}</p>
      </section>
      <div className="evo-container"><Related e={e} base={base} /></div>
    </main>
  );
}
