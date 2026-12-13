import Image from "next/image";
import Link from "next/link";
import { EventCollection } from "@/components/site/EventBits";
import { FeaturedEvent } from "@/components/revamp/FeaturedEvent";
import { demoEvents } from "@/lib/demo-data/events";
import { pillars } from "@/lib/content/site-copy";
import { contact, publishedSocials } from "@/lib/brand/socials";
import { festivalData } from "@/lib/app/festival-data";
import { REV_BASE } from "@/lib/site";
import hub from "../../../../data/festival-snapshot/afro_hub_sections.json";
import poster2026 from "@/assets/fest-2026-lineup.webp";

/** Official Afro+ copy from the festival app's hub sections, used verbatim. */
const copy = (key: string) => (hub as { key: string; eyebrow: string | null; heading: string; body: string | null; button_label: string | null; external_url: string | null }[]).find((h) => h.key === key);

const ext = { target: "_blank", rel: "noopener noreferrer" } as const;

export default function RevampHome() {
  const b = REV_BASE;
  const hero = copy("hero");
  const returns = copy("dc-returns");
  const london = copy("london-2028");
  const relive = copy("relive-2026");
  const faces = festivalData("44444444-4444-4444-4444-444444444444")?.sets.filter((s) => s.imageUrl).sort((a, c) => a.tier - c.tier).slice(0, 10) ?? [];

  return (
    <main>
      <section className="rev-hero" aria-labelledby="rev-h1">
        <div className="rev-orbs" aria-hidden="true"><span /><span /><span /></div>
        <div className="rev-hero-inner">
          <p className="rev-kicker">{hero?.eyebrow ?? "The Afro Plus"}</p>
          <h1 id="rev-h1">{hero?.heading ?? "Everything Afro+ starts here."}</h1>
          <p className="rev-hero-body">{hero?.body}</p>
          <div className="evo-hero-actions">
            <Link className="evo-cta evo-cta-gold" href={`${b}events/`}>Explore events</Link>
            <Link className="evo-cta evo-cta-ghost" href={`${b}fest/`}>Afro+ Fest</Link>
          </div>
        </div>
        <div className="rev-ticker" aria-hidden="true">
          <div>{Array.from({ length: 2 }).map((_, i) => <span key={i}>Festivals ✦ Nightlife ✦ Culture ✦ Music ✦ Experiences ✦ Travel ✦ Community ✦ </span>)}</div>
        </div>
      </section>

      <div className="evo-container">
        <FeaturedEvent events={demoEvents} base={b} />
        <EventCollection events={demoEvents} base={b} which="current" layout="rail" label="Coming up" />

        <section className="rev-campaigns" aria-label="Campaigns">
          {returns && (
            <a className="rev-campaign rev-campaign-dc" href={returns.external_url ?? contact.mailingList} {...ext}>
              <span className="rev-kicker">{returns.eyebrow}</span>
              <strong>{returns.heading}</strong>
              <span>{returns.body}</span>
              <span className="rev-campaign-cta">{returns.button_label} →<span className="sr-only"> (opens in a new tab)</span></span>
            </a>
          )}
          {london && (
            <a className="rev-campaign rev-campaign-ldn" href={london.external_url ?? contact.mailingList} {...ext}>
              <span className="rev-kicker">{london.eyebrow}</span>
              <strong>{london.heading}</strong>
              <span>{london.body}</span>
              <span className="rev-campaign-cta">{london.button_label} →<span className="sr-only"> (opens in a new tab)</span></span>
            </a>
          )}
        </section>

        {relive && (
          <section className="rev-relive" aria-labelledby="relive-h">
            <div>
              <h2 id="relive-h">{relive.heading}</h2>
              <p>{relive.body}</p>
              <Link className="evo-cta evo-cta-gold" href={`${b}events/history/`}>Explore the archive</Link>
            </div>
            <ul className="rev-faces" aria-label="Afro+ Fest 2026 artists">
              {faces.map((f) => (
                <li key={f.id}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={f.imageUrl} alt="" loading="lazy" />
                  <span>{f.artist}</span>
                </li>
              ))}
              <li className="rev-faces-poster"><Image src={poster2026} alt="Afro+ Fest 2026 lineup poster" sizes="200px" /></li>
            </ul>
          </section>
        )}

        <section className="rev-pillars" aria-labelledby="p-h">
          <h2 id="p-h">More than events</h2>
          <ol>
            {pillars.map((p, i) => (
              <li key={p.title}>
                <span className="rev-pillar-n">0{i + 1}</span>
                <h3>{p.title}</h3>
                <p>{p.body}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="rev-involve" aria-labelledby="gi-h">
          <h2 id="gi-h">More ways to join Afro+</h2>
          <div>
            <Link href={`${b}sponsors/`}><strong>Sponsor</strong><span>Put your brand in front of the diaspora</span></Link>
            <Link href={`${b}vendors/`}><strong>Vend</strong><span>Food, fashion, art and culture</span></Link>
            <Link href={`${b}about/join/`}><strong>Join the team</strong><span>Volunteer, street team and staff</span></Link>
          </div>
        </section>

        <section className="rev-social" aria-labelledby="soc-h">
          <h2 id="soc-h">Follow Afro+ <span>@theafroplus</span></h2>
          <ul>{publishedSocials.map((s) => <li key={s.label}><a href={s.url} {...ext}>{s.label}<span className="sr-only"> (opens in a new tab)</span></a></li>)}</ul>
        </section>
      </div>
    </main>
  );
}
