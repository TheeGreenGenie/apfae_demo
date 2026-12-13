import Image from "next/image";
import Link from "next/link";
import { Rail } from "@/components/site/Rail";
import { EventCard } from "@/components/site/EventCard";
import { formatEventDate, getDisplayState } from "@/lib/content-model/lifecycle";
import { pillars } from "@/lib/content/site-copy";
import { contact } from "@/lib/brand/socials";
import { EVO_BASE, buildNow, currentEvents, festEvent, pastEvents } from "@/lib/site";
import festLogo from "@/assets/fest-dc-logo.webp";
import poster2025 from "@/assets/fest-2025-lineup.webp";
import poster2024 from "@/assets/fest-2024-lineup.webp";

export default function EvolutionHome() {
  const now = buildNow();
  const fest = festEvent();
  const festState = fest ? getDisplayState(fest, now) : null;
  const upcoming = currentEvents(now);
  const past = pastEvents(now);
  const b = EVO_BASE;

  return (
    <main className="evo-main">
      {/* Fest is permanent, so it always leads; the CTA follows its real sales state. */}
      <section className="evo-hero" aria-labelledby="hero-h">
        <div className="evo-hero-inner">
          <Image src={festLogo} alt="Afro+ Fest Washington DC, presented by Events DC" className="evo-hero-logo" priority sizes="(min-width: 900px) 420px, 80vw" />
          <div>
            <p className="evo-eyebrow">Labor Day Weekend · Washington, DC</p>
            <h1 id="hero-h">{fest?.title ?? "Afro+ Fest"}</h1>
            {fest && <p className="evo-hero-date">{formatEventDate(fest)}</p>}
            {festState && <p><span className="badge badge-on-dark">{festState.badge}</span></p>}
            <div className="evo-hero-actions">
              {festState?.ticketCta && (
                <a className="evo-cta evo-cta-gold" href={festState.ticketCta.url} target="_blank" rel="noopener noreferrer">
                  {festState.ticketCta.label}<span className="sr-only"> (opens in a new tab)</span>
                </a>
              )}
              <Link className="evo-cta evo-cta-ghost" href={`${b}fest/guide/`}>Festival guide</Link>
            </div>
          </div>
        </div>
      </section>

      <div className="evo-container">
        {upcoming.length > 0 ? (
          <Rail label="Upcoming events">
            {upcoming.map((x) => (
              <li key={x.event.id}><EventCard {...x} base={b} /></li>
            ))}
          </Rail>
        ) : (
          <section className="evo-empty">
            <h2>Upcoming events</h2>
            <p>No events are on sale right now. Join the mailing list to hear first when the next one drops.</p>
            <a className="evo-cta" href={contact.mailingList} target="_blank" rel="noopener noreferrer">Join the mailing list</a>
          </section>
        )}

        <section className="evo-split" aria-label="Work with Afro Plus">
          <Link href={`${b}sponsors/`} className="evo-split-card evo-split-sponsor">
            <span className="evo-eyebrow">Sponsors & partners</span>
            <span className="evo-split-title">Partner with Afro+ Fest</span>
            <span>Reach the diaspora at Afro+ Fest and year-round Afro+ events.</span>
          </Link>
          <Link href={`${b}vendors/`} className="evo-split-card evo-split-vendor">
            <span className="evo-eyebrow">Vendors</span>
            <span className="evo-split-title">Vend at Afro+ events</span>
            <span>Food, fashion, art, and culture vendors: see requirements and apply.</span>
          </Link>
        </section>

        <Rail label="Festival history">
          {past.filter((x) => x.event.series === "Afro Plus Fest").map((x) => (
            <li key={x.event.id}><EventCard {...x} base={b} /></li>
          ))}
          <li>
            <figure className="evo-card evo-poster">
              <Image src={poster2025} alt="Afro+ Fest 2025 lineup: Gunna, Asake, Machel Montano, Shenseea, Uncle Waffles, Shatta Wale and more. August 31, 2025, RFK Festival Grounds." sizes="300px" />
              <figcaption><strong>Afro+ Fest 2025</strong> · RFK Festival Grounds</figcaption>
            </figure>
          </li>
          <li>
            <figure className="evo-card evo-poster">
              <Image src={poster2024} alt="Afro+ Fest 2024 lineup: Davido, Tems, Wizkid, Lil Baby, Latto, Sexyy Red, Chief Keef and more. September 4–6, 2024, Northwest Stadium Complex." sizes="300px" />
              <figcaption><strong>Afro+ Fest 2024</strong> · Northwest Stadium Complex</figcaption>
            </figure>
          </li>
        </Rail>

        {past.some((x) => x.event.series !== "Afro Plus Fest") && (
          <Rail label="Recent events">
            {past.filter((x) => x.event.series !== "Afro Plus Fest").map((x) => (
              <li key={x.event.id}><EventCard {...x} base={b} /></li>
            ))}
          </Rail>
        )}

        <section className="evo-pillars" aria-labelledby="pillars-h">
          <h2 id="pillars-h">The 4 pillars of Afro+</h2>
          <ul>
            {pillars.map((p) => (
              <li key={p.title}>
                <h3>{p.title}</h3>
                <p>{p.body}</p>
              </li>
            ))}
          </ul>
          <Link href={`${b}about/pillars/`}>More about the pillars</Link>
        </section>
      </div>
    </main>
  );
}
