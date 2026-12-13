import Link from "next/link";
import QRCode from "qrcode";
import { concepts } from "@/lib/concepts";
import { ticketScenarios } from "@/lib/demo-data/events";
import { SNAPSHOT_TAKEN_AT } from "@/lib/demo-data/festival-snapshot";
import { getDisplayState } from "@/lib/content-model/lifecycle";
import { EventList } from "@/components/EventList";
import { DemoFooter } from "@/components/DemoFooter";
import { DemoClock } from "@/components/DemoClock";
import { PhonePreview } from "@/components/PhonePreview";
import "./chooser.css";

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "";
const REPO = "https://github.com/TheeGreenGenie/apfae_demo";

async function qr(path: string) {
  if (!SITE) return null;
  return QRCode.toString(new URL(path.replace(/^\//, ""), SITE).toString(), { type: "svg", margin: 1, color: { dark: "#250d3e", light: "#ffffff" } });
}

export default async function Home() {
  const qrs = await Promise.all(concepts.map((c) => (c.phone ? qr(c.href) : Promise.resolve(null))));
  const scenarios = ticketScenarios.map((event) => ({ event, state: getDisplayState(event, new Date("2027-01-01T00:00:00Z")) }));

  return (
    <>
      <main className="chooser">
        <section className="chooser-hero">
          <p className="eyebrow">Afro Plus · Concept review · Prepared by Swipas International</p>
          <h1>Four directions for theafroplus.com and theafroplusfest.app</h1>
          <p className="lede">
            For each property: an <strong>evolution</strong> that fixes what&apos;s there today, and a <strong>revamp</strong> that
            shows where it could go. Built on real Afro Plus content and the festival app&apos;s public data.
          </p>
          <ol className="chooser-steps">
            <li><strong>Pick a concept</strong> below. The bar at the top of every page switches between them.</li>
            <li><strong>Use the demo clock</strong> to jump to before, during or after an event. Badges, ticket buttons and the apps all react.</li>
            <li><strong>Try the apps on your phone</strong> by scanning a QR code, or use the phone preview.</li>
          </ol>
          <div className="chooser-clock"><DemoClock /></div>
        </section>

        <ul className="chooser-cards">
          {concepts.map((c, i) => (
            <li key={c.href} className="chooser-card">
              <p className="eyebrow">{c.property}</p>
              <h2><Link href={c.href}>{c.title}</Link></h2>
              <p>{c.blurb}</p>
              <h3>What it fixes</h3>
              <ul>{c.fixes.map((f) => <li key={f}>{f}</li>)}</ul>
              <h3>Try this</h3>
              <ul className="chooser-try">{c.tryThis.map((t) => <li key={t.label}><Link href={t.href}>{t.label}</Link></li>)}</ul>
              <div className="chooser-actions">
                <Link className="chooser-btn" href={c.href}>Open {c.title}</Link>
                {c.phone && <PhonePreview src={c.href} title={c.title} />}
              </div>
              {qrs[i] && (
                <figure className="chooser-qr">
                  <div dangerouslySetInnerHTML={{ __html: qrs[i]! }} aria-hidden="true" />
                  <figcaption>Scan to open {c.title} on your phone</figcaption>
                </figure>
              )}
            </li>
          ))}
        </ul>

        <section className="chooser-section" aria-labelledby="found-h">
          <h2 id="found-h">What we found on the current sites</h2>
          <p>
            Migrating the content surfaced issues that can be fixed today, independent of any redesign. Examples: vendor application
            forms that require a Google sign-in, conflicting contact addresses, a broken TikTok link, and five FAQ pages that disagree.
          </p>
          <p><a href={`${REPO}/blob/main/docs/current-site-issues.md`} target="_blank" rel="noopener noreferrer">Full list of current-site issues<span className="sr-only"> (opens in a new tab)</span></a> · <a href={`${REPO}/blob/main/PROJECT_PLAN.md`} target="_blank" rel="noopener noreferrer">Project plan<span className="sr-only"> (opens in a new tab)</span></a></p>
        </section>

        <section className="chooser-section" aria-labelledby="tix-h">
          <h2 id="tix-h">How ticket batches display</h2>
          <p className="muted">Hypothetical states, not real sales. Batch names are set per event by the team.</p>
          <EventList items={scenarios} />
        </section>

        <section className="chooser-section" aria-labelledby="data-h">
          <h2 id="data-h">About the data</h2>
          <ul>
            <li>Events, set times, map, parking and updates: read-only snapshot of the festival app&apos;s public data, taken {SNAPSHOT_TAKEN_AT.slice(0, 10)}. Reviewers never hit the live system.</li>
            <li>Guide, FAQ, about and sponsor copy: migrated word-for-word from the current theafroplus.com.</li>
            <li>Anything not confirmed is labelled <em>Details pending</em> or <em>Concept</em>. Nothing here is an official announcement.</li>
            <li>For internal Afro Plus review only. Not indexed by search engines.</li>
          </ul>
        </section>
      </main>
      <DemoFooter />
    </>
  );
}
