import Image from "next/image";
import Link from "next/link";
import { EventCollection } from "@/components/site/EventBits";
import { FestHero } from "@/components/site/FestHero";
import { demoEvents } from "@/lib/demo-data/events";
import { pillars } from "@/lib/content/site-copy";
import { EVO_BASE } from "@/lib/site";
import poster2025 from "@/assets/fest-2025-lineup.webp";
import poster2026 from "@/assets/fest-2026-lineup.webp";

const FEST_SERIES = "Afro Plus Fest";

export default function EvolutionHome() {
  const b = EVO_BASE;

  return (
    <main className="evo-main">
      {/* Fest is permanent, so it always leads; the CTA follows its real sales state (and the demo clock). */}
      <FestHero fests={demoEvents.filter((e) => e.series === FEST_SERIES)} base={b} appUrl="https://theafroplusfest.app/" />

      <div className="evo-container">
        <EventCollection events={demoEvents} base={b} which="current" layout="rail" label="Upcoming events" />

        <section className="evo-split" aria-label="Work with Afro Plus">
          <Link href={`${b}sponsors/`} className="evo-split-card evo-split-sponsor">
            <span className="evo-eyebrow">Sponsors & partners</span>
            <span className="evo-split-title">Partner with Afro+ Fest</span>
            <span>Reach the diaspora at Afro+ Fest and year-round Afro+ events.</span>
          </Link>
          <Link href={`${b}vendors/`} className="evo-split-card evo-split-vendor">
            <span className="evo-eyebrow">Vendors</span>
            <span className="evo-split-title">Vend at Afro+ events</span>
            <span>Food, fashion, art, and culture vendors: see what&apos;s open and get notified.</span>
          </Link>
        </section>

        <EventCollection
          events={demoEvents}
          base={b}
          which="past"
          layout="rail"
          label="Festival history"
          series={FEST_SERIES}
          extra={
            <>
              <li>
                <figure className="evo-card evo-poster">
                  <Image src={poster2026} alt="Afro+ Fest 2026 lineup: Davido, Tems, Wizkid, Lil Baby, Latto, Sexyy Red, Chief Keef and more. September 4–6, 2026, Northwest Stadium Complex." sizes="300px" />
                  <figcaption><strong>Afro+ Fest 2026</strong> · Northwest Stadium Complex</figcaption>
                </figure>
              </li>
              <li>
                <figure className="evo-card evo-poster">
                  <Image src={poster2025} alt="Afro+ Fest 2025 lineup: Gunna, Asake, Machel Montano, Shenseea, Uncle Waffles, Shatta Wale and more. August 31, 2025, RFK Festival Grounds." sizes="300px" />
                  <figcaption><strong>Afro+ Fest 2025</strong> · RFK Festival Grounds</figcaption>
                </figure>
              </li>
            </>
          }
        />

        <EventCollection events={demoEvents} base={b} which="past" layout="rail" label="Recent events" notSeries={FEST_SERIES} hideWhenEmpty />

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
