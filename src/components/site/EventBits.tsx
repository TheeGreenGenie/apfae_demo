"use client";

import Image from "next/image";
import Link from "next/link";
import type { AfroEvent } from "@/lib/content-model/types";
import { formatEventDate, getDisplayState, sortEvents } from "@/lib/content-model/lifecycle";
import { useDemoNow } from "@/lib/demo-clock";
import { contact } from "@/lib/brand/socials";
import festLogo from "@/assets/fest-dc-logo.webp";
import { Rail } from "./Rail";

export function useEventState(event: AfroEvent) {
  return getDisplayState(event, useDemoNow());
}

export function StatusBadges({ event, onDark = false }: { event: AfroEvent; onDark?: boolean }) {
  const s = useEventState(event);
  return (
    <span className="evo-badges">
      <span className={onDark ? "badge badge-on-dark" : "badge"}>{s.badge}</span>
      {event.dataStatus === "provisional" && <span className="badge badge-warn">Details pending</span>}
      {event.dataStatus === "concept" && <span className="badge badge-warn">Concept</span>}
    </span>
  );
}

export function TicketButton({ event, className = "evo-cta", fallback }: { event: AfroEvent; className?: string; fallback?: React.ReactNode }) {
  const s = useEventState(event);
  if (!s.ticketCta) return <>{fallback ?? null}</>;
  return (
    <a className={className} href={s.ticketCta.url} target="_blank" rel="noopener noreferrer">
      {s.ticketCta.label}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

export function EventCard({ event: e, base }: { event: AfroEvent; base: string }) {
  return (
    <article className="evo-card">
      {e.posterUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={e.posterUrl} alt="" loading="lazy" className="evo-card-img" />
      ) : e.series === "Afro Plus Fest" ? (
        <div className="evo-card-img evo-card-img-fallback">
          <Image src={festLogo} alt="" sizes="300px" className="evo-card-logo" />
        </div>
      ) : (
        <div className="evo-card-img evo-card-img-fallback" aria-hidden="true">{e.title.slice(0, 1)}</div>
      )}
      <div className="evo-card-body">
        <p className="evo-card-date">{formatEventDate(e)}</p>
        <h3><Link href={`${base}events/${e.slug}/`} className="evo-card-link">{e.title}</Link></h3>
        {e.venue && <p className="muted">{e.venue.name}</p>}
        <p><StatusBadges event={e} /></p>
      </div>
    </article>
  );
}

interface CollectionProps {
  events: AfroEvent[];
  base: string;
  which: "current" | "past";
  layout: "rail" | "grid";
  label: string;
  /** Serializable filters (functions can't cross the server→client boundary). */
  series?: string;
  notSeries?: string;
  /** Static extras appended after the event cards (e.g. poster figures). */
  extra?: React.ReactNode;
  hideWhenEmpty?: boolean;
}

/** Lists events for the demo-clock "now": upcoming/live vs past, with a real empty state. */
export function EventCollection({ events, base, which, layout, label, series, notSeries, extra, hideWhenEmpty }: CollectionProps) {
  const now = useDemoNow();
  const list = sortEvents(events, now).filter(
    (x) =>
      x.state.listing === which &&
      (series === undefined || x.event.series === series) &&
      (notSeries === undefined || x.event.series !== notSeries),
  );
  if (!list.length && !extra) {
    if (hideWhenEmpty) return null;
    return (
      <section className="evo-empty" aria-label={label}>
        <h2>{label}</h2>
        <p>{which === "current" ? "Nothing on the calendar right now. Join the mailing list to hear first when the next event drops." : "No past events to show yet."}</p>
        {which === "current" && (
          <a className="evo-cta" href={contact.mailingList} target="_blank" rel="noopener noreferrer">
            Join the mailing list<span className="sr-only"> (opens in a new tab)</span>
          </a>
        )}
      </section>
    );
  }
  const cards = list.map((x) => (
    <li key={x.event.id}><EventCard event={x.event} base={base} /></li>
  ));
  if (layout === "rail") return <Rail label={label}>{cards}{extra}</Rail>;
  return (
    <section aria-label={label}>
      <ul className="evo-grid">{cards}{extra}</ul>
    </section>
  );
}
