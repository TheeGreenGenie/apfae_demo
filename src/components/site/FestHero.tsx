"use client";

import Image from "next/image";
import Link from "next/link";
import type { AfroEvent } from "@/lib/content-model/types";
import { formatEventDate, getDisplayState, sortEvents } from "@/lib/content-model/lifecycle";
import { useDemoNow } from "@/lib/demo-clock";
import festLogo from "@/assets/fest-dc-logo.webp";
import { StatusBadges, TicketButton } from "./EventBits";

/** Features the festival that matters right now: a live edition first, otherwise the next one. */
export function pickFeaturedFest(fests: AfroEvent[], now: Date): AfroEvent | undefined {
  // sortEvents puts current editions first, soonest first.
  const sorted = sortEvents(fests, now);
  return (
    sorted.find((x) => x.state.phase === "live" && x.state.listing === "current")?.event ??
    sorted.find((x) => x.state.listing === "current")?.event ??
    fests[0]
  );
}

export function FestHero({ fests, base, appUrl }: { fests: AfroEvent[]; base: string; appUrl: string }) {
  const now = useDemoNow();
  const fest = pickFeaturedFest(fests, now);
  if (!fest) return null;
  const live = getDisplayState(fest, now).phase === "live";
  return (
    <section className="evo-hero" aria-labelledby="hero-h">
      <div className="evo-hero-inner">
        <Image src={festLogo} alt="Afro+ Fest Washington DC, presented by Events DC" className="evo-hero-logo" priority sizes="(min-width: 900px) 420px, 80vw" />
        <div>
          <p className="evo-eyebrow">{live ? "Happening now · Labor Day Weekend" : "Labor Day Weekend · Washington, DC"}</p>
          <h1 id="hero-h">{fest.title}</h1>
          <p className="evo-hero-date">{formatEventDate(fest)}</p>
          <p><StatusBadges event={fest} onDark /></p>
          <div className="evo-hero-actions">
            {live ? (
              <a className="evo-cta evo-cta-gold" href={appUrl} target="_blank" rel="noopener noreferrer">
                Open the festival app<span className="sr-only"> (opens in a new tab)</span>
              </a>
            ) : (
              <TicketButton event={fest} className="evo-cta evo-cta-gold" />
            )}
            <Link className="evo-cta evo-cta-ghost" href={live ? `${base}fest/lineup/` : `${base}fest/guide/`}>
              {live ? "Set times" : "Festival guide"}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
