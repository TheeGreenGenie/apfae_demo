"use client";

import Link from "next/link";
import type { AfroEvent } from "@/lib/content-model/types";
import { formatEventDate, getDisplayState, sortEvents } from "@/lib/content-model/lifecycle";
import { useDemoNow } from "@/lib/demo-clock";
import { eventTheme } from "@/lib/app/festival-data";
import { TicketButton } from "@/components/site/EventBits";

/** The single most relevant event right now: live first, else the soonest upcoming. */
export function FeaturedEvent({ events, base }: { events: AfroEvent[]; base: string }) {
  const now = useDemoNow();
  const sorted = sortEvents(events, now);
  const pick = sorted.find((x) => x.state.phase === "live" && x.state.listing === "current") ?? sorted.find((x) => x.state.listing === "current");
  if (!pick) {
    return (
      <section className="rev-featured rev-featured-empty">
        <p className="rev-kicker">Next up</p>
        <h2>New dates dropping soon</h2>
        <p>Join the mailing list to be first in line.</p>
      </section>
    );
  }
  const e = pick.event;
  const t = eventTheme(e.slug, e.series);
  const live = getDisplayState(e, now).phase === "live";
  return (
    <section className="rev-featured" style={{ "--ev-accent": t.accent, "--ev-glow": t.glow } as React.CSSProperties} aria-labelledby="feat-h">
      {e.posterUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={e.posterUrl} alt="" />
      )}
      <div>
        <p className="rev-kicker">{live ? "● Happening now" : "Next up"}</p>
        <h2 id="feat-h">{e.title}</h2>
        <p className="rev-featured-date">{formatEventDate(e)}{e.venue ? ` · ${e.venue.name}` : ""}</p>
        <div className="evo-hero-actions">
          <TicketButton event={e} className="evo-cta evo-cta-gold" />
          <Link className="evo-cta evo-cta-ghost" href={`${base}events/${e.slug}/`}>Event details</Link>
        </div>
      </div>
    </section>
  );
}
