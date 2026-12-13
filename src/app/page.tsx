import Link from "next/link";
import { concepts } from "@/lib/concepts";
import { demoEvents, ticketScenarios } from "@/lib/demo-data/events";
import { SNAPSHOT_TAKEN_AT } from "@/lib/demo-data/festival-snapshot";
import { getDisplayState, sortEvents } from "@/lib/content-model/lifecycle";
import { EventList } from "@/components/EventList";
import { DemoFooter } from "@/components/DemoFooter";

export default function Home() {
  // Static export: states are computed at build time. A client-side demo clock comes in Phase 1/2.
  const now = new Date();
  const events = sortEvents(demoEvents, now, { includeDrafts: true });
  const scenarios = ticketScenarios.map((event) => ({ event, state: getDisplayState(event, now) }));

  return (
    <>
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
        <h2 id="data-h">Afro Plus events</h2>
        <p className="muted">
          From the festival app&apos;s public data (snapshot {SNAPSHOT_TAKEN_AT.slice(0, 10)}). Status is worked out
          from dates, so past events never show ticket buttons.
        </p>
        <EventList items={events} />
      </section>

      <section aria-labelledby="tix-h">
        <h2 id="tix-h">Ticket-state examples</h2>
        <p className="muted">Hypothetical states, not real sales: how batch releases and sell-outs will display.</p>
        <EventList items={scenarios} />
      </section>
    </main>
    <DemoFooter />
    </>
  );
}
