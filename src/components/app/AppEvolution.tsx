"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { AfroEvent } from "@/lib/content-model/types";
import { formatClock, formatDay, formatEventDate, formatInstant, getDisplayState, sortEvents } from "@/lib/content-model/lifecycle";
import { useDemoNow } from "@/lib/demo-clock";
import {
  PLACE_LABELS, directionsLinks, festivalData, findConflicts, nowNext, setStatus, visibleUpdates,
  type FestivalData, type Place, type PlaceCategory, type SetItem,
} from "@/lib/app/festival-data";
import { useSaved } from "@/lib/app/saved";
import { useOnline, useQueryState } from "./hooks";
import { Sheet } from "./Sheet";
import { CATEGORY_COLORS, VenueMap } from "./VenueMap";

type Tab = "home" | "schedule" | "map" | "explore" | "info";
const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: "home", label: "Home", icon: "M3 10.5L12 3l9 7.5V21h-6v-6H9v6H3z" },
  { id: "schedule", label: "Schedule", icon: "M4 5h16v15H4zM4 9h16M8 3v4M16 3v4" },
  { id: "map", label: "Map", icon: "M9 4l6 2 6-2v15l-6 2-6-2-6 2V6zM9 4v15M15 6v15" },
  { id: "explore", label: "Explore", icon: "M12 3a9 9 0 100 18 9 9 0 000-18zm3.5 5.5l-2 5-5 2 2-5z" },
  { id: "info", label: "Info", icon: "M12 3a9 9 0 100 18 9 9 0 000-18zM12 11v6M12 7.5v.5" },
];

const STATUS_TEXT = { live: "Live now", next: "Up next", soon: "Starting soon", later: "", done: "Ended" } as const;

function Icon({ d, size = 22 }: { d: string; size?: number }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" strokeLinecap="round"><path d={d} /></svg>
  );
}

const ext = { target: "_blank", rel: "noopener noreferrer" } as const;

/** "at 9:17 PM" today, otherwise "Sunday at 4:50 PM". */
export function whenLabel(iso: string, now: Date, tz: string): string {
  const sameDay = formatDay(iso, tz) === formatDay(now.toISOString(), tz);
  return sameDay ? `at ${formatClock(iso, tz)}` : `${formatDay(iso, tz).split(",")[0]} at ${formatClock(iso, tz)}`;
}

/** Default event: whatever is live, else the next upcoming, else the most recent. */
function defaultEvent(events: AfroEvent[], now: Date): AfroEvent | undefined {
  const sorted = sortEvents(events, now);
  return (
    sorted.find((x) => x.state.phase === "live" && x.state.listing === "current")?.event ??
    sorted.find((x) => x.state.listing === "current")?.event ??
    sorted[0]?.event
  );
}

export function AppEvolution({ events }: { events: AfroEvent[] }) {
  const now = useDemoNow();
  const online = useOnline();
  const [tab, setTab] = useQueryState("tab", "home");
  const [slug, setSlug] = useQueryState("event", "");
  const [switcherOpen, setSwitcherOpen] = useState(false);

  const event = events.find((e) => e.slug === slug) ?? defaultEvent(events, now);
  const data = event ? festivalData(event.id) : null;
  const state = event ? getDisplayState(event, now) : null;
  const active = (TABS.find((t) => t.id === tab)?.id ?? "home") as Tab;

  return (
    <div className="ae">
      <header className="ae-top">
        <div className="ae-brand" aria-hidden="true">AFRO<span>+</span></div>
        <button type="button" className="ae-switch" onClick={() => setSwitcherOpen(true)} aria-haspopup="dialog">
          <span className="ae-switch-label">Event</span>
          <span className="ae-switch-title">{event?.title ?? "Choose an event"}</span>
          <Icon d="M6 9l6 6 6-6" size={18} />
        </button>
        {state && <span className={`ae-pill ae-pill-${state.phase}`}>{state.phase === "live" ? "● Live" : state.badge}</span>}
      </header>

      {!online && (
        <p className="ae-offline" role="status">You&apos;re offline. Showing saved event info; updates will refresh when you reconnect.</p>
      )}

      <div className="ae-body">
        <nav className="ae-tabs" aria-label="App sections">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              className="ae-tab"
              aria-current={active === t.id ? "page" : undefined}
              onClick={() => setTab(t.id)}
            >
              <Icon d={t.icon} />
              <span>{t.label}</span>
            </button>
          ))}
        </nav>

        <main className="ae-main" id="app-main">
          {!event ? (
            <Empty title="No events yet">Events will appear here as soon as they&apos;re announced.</Empty>
          ) : active === "home" ? (
            <Home event={event} data={data} now={now} go={setTab} />
          ) : active === "schedule" ? (
            <Schedule event={event} data={data} now={now} />
          ) : active === "map" ? (
            <MapTab event={event} data={data} />
          ) : active === "explore" ? (
            <Explore event={event} data={data} />
          ) : (
            <Info event={event} data={data} now={now} />
          )}
          <p className="ae-freshness">
            Demo data: snapshot of the festival app&apos;s public data. A live app refreshes every 60 seconds.
          </p>
        </main>
      </div>

      <EventSwitcher
        open={switcherOpen}
        onClose={() => setSwitcherOpen(false)}
        events={events}
        now={now}
        current={event}
        onPick={(e) => {
          setSlug(e.slug);
          setTab("home");
          setSwitcherOpen(false);
        }}
      />
    </div>
  );
}

function Empty({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="ae-empty">
      <h2>{title}</h2>
      <p>{children}</p>
    </div>
  );
}

function EventSwitcher({ open, onClose, events, now, current, onPick }: {
  open: boolean; onClose: () => void; events: AfroEvent[]; now: Date; current?: AfroEvent; onPick: (e: AfroEvent) => void;
}) {
  const [filter, setFilter] = useState<"upcoming" | "live" | "past">("upcoming");
  const all = sortEvents(events, now);
  const lists = {
    live: all.filter((x) => x.state.phase === "live" && x.state.listing === "current"),
    upcoming: all.filter((x) => x.state.phase === "upcoming" && x.state.listing === "current"),
    past: all.filter((x) => x.state.listing === "past"),
  };
  const shown = lists[filter];
  return (
    <Sheet open={open} onClose={onClose} title="Afro+ events">
      <div className="ae-chips" role="group" aria-label="Filter events">
        {(["live", "upcoming", "past"] as const).map((f) => (
          <button key={f} type="button" className="ae-chip" aria-pressed={filter === f} onClick={() => setFilter(f)}>
            {f === "live" ? "Live" : f === "upcoming" ? "Upcoming" : "Past"} <span className="ae-count">{lists[f].length}</span>
          </button>
        ))}
      </div>
      {shown.length === 0 ? (
        <p className="ae-muted">{filter === "live" ? "Nothing is live right now." : filter === "upcoming" ? "No upcoming events." : "No past events."}</p>
      ) : (
        <ul className="ae-event-list">
          {shown.map(({ event: e, state: s }) => (
            <li key={e.id}>
              <button type="button" className="ae-event-row" aria-current={current?.id === e.id ? "true" : undefined} onClick={() => onPick(e)}>
                {e.posterUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={e.posterUrl} alt="" />
                ) : (
                  <span className="ae-event-ph" aria-hidden="true">A+</span>
                )}
                <span>
                  <strong>{e.title}</strong>
                  <small>{formatEventDate(e)}</small>
                  <small className="ae-badge">{s.badge}</small>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </Sheet>
  );
}

// ------------------------------------------------------------------------------------- Home

function Home({ event, data, now, go }: { event: AfroEvent; data: FestivalData | null; now: Date; go: (t: Tab) => void }) {
  const s = getDisplayState(event, now);
  const saved = useSaved();
  const updates = data ? visibleUpdates(data.updates, now) : [];
  const days = event.schedule ? Math.ceil((Date.parse(event.schedule.start) - now.getTime()) / 86_400_000) : null;

  return (
    <div className="ae-stack">
      <section className="ae-hero">
        {event.posterUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={event.posterUrl} alt="" className="ae-hero-img" />
        )}
        <div className="ae-hero-text">
          <h1>{event.title}</h1>
          <p>{formatEventDate(event)}{event.venue ? ` · ${event.venue.name}` : ""}</p>
          {s.phase === "upcoming" && days !== null && days > 0 && <p className="ae-countdown"><strong>{days}</strong> day{days === 1 ? "" : "s"} to go</p>}
          {s.ticketCta && <a className="ae-btn" href={s.ticketCta.url} {...ext}>{s.ticketCta.label}<span className="sr-only"> (opens in a new tab)</span></a>}
        </div>
      </section>

      {s.phase === "live" && data && (
        <section aria-labelledby="nn-h">
          <h2 id="nn-h" className="ae-h">Now &amp; next</h2>
          <div className="ae-nownext">
            {nowNext(data.sets, data.stages, now).map((x) => (
              <article key={x.stage} className="ae-card">
                <p className="ae-card-eyebrow">{x.stage}</p>
                {x.now ? (
                  <p className="ae-now"><span className="ae-live-dot" aria-hidden="true" />Now: <strong>{x.now.artist}</strong> <small>until {formatClock(x.now.end, data.timeZone)}</small></p>
                ) : (
                  <p className="ae-muted">Between sets</p>
                )}
                {x.next && <p>Next: <strong>{x.next.artist}</strong> {whenLabel(x.next.start, now, data.timeZone)}</p>}
              </article>
            ))}
          </div>
        </section>
      )}

      {data && updates.length > 0 && (
        <section aria-labelledby="up-h">
          <h2 id="up-h" className="ae-h">Updates</h2>
          <ul className="ae-updates">
            {updates.slice(0, 3).map((u) => (
              <li key={u.id} className={`ae-update ae-update-${u.priority}`}>
                <p className="ae-update-meta">
                  {u.priority !== "normal" && <strong className="ae-update-flag">{u.category === "safety" ? "Safety" : "Important"}</strong>}
                  <time dateTime={u.publishedAt}>{formatInstant(u.publishedAt, data.timeZone)}</time>
                  {u.pinned && <span>· Pinned</span>}
                </p>
                <h3>{u.title}</h3>
                <p>{u.message}</p>
              </li>
            ))}
          </ul>
          {updates.length > 3 && <button type="button" className="ae-link" onClick={() => go("info")}>All {updates.length} updates</button>}
        </section>
      )}

      {data ? (
        <section aria-label="Shortcuts" className="ae-tiles">
          <button type="button" className="ae-tile" onClick={() => go("schedule")}><strong>{s.phase === "ended" ? "Lineup" : "My schedule"}</strong><span>{saved.ids.length ? `${data.sets.filter((x) => saved.has(x.id)).length} saved sets` : "Save artists to plan"}</span></button>
          <button type="button" className="ae-tile" onClick={() => go("map")}><strong>Map</strong><span>{data.places.length} places</span></button>
          <button type="button" className="ae-tile" onClick={() => go("info")}><strong>Parking</strong><span>{data.parking.length} lots</span></button>
          <button type="button" className="ae-tile" onClick={() => go("explore")}><strong>Food &amp; market</strong><span>Vendors and bars</span></button>
        </section>
      ) : (
        <Empty title={s.phase === "ended" ? "This event has ended" : "More coming soon"}>
          {s.phase === "ended"
            ? "Thanks for coming out. Photos and recaps will appear here."
            : "Schedule, map and live updates appear here once the team publishes them."}
        </Empty>
      )}

      {event.itinerary && event.itinerary.length > 0 && (
        <section aria-labelledby="it-h">
          <h2 id="it-h" className="ae-h">The weekend</h2>
          <ul className="ae-list">{event.itinerary.map((i) => <li key={i}>{i}</li>)}</ul>
        </section>
      )}
      {!data && event.lineup && event.lineup.length > 0 && (
        <section aria-labelledby="lu-h">
          <h2 id="lu-h" className="ae-h">Lineup</h2>
          <p>{event.lineup.map((p) => p.name).join(" · ")}</p>
        </section>
      )}
      {!data && event.dataStatus === "provisional" && event.reviewNote && <p className="ae-note">{event.reviewNote}</p>}
    </div>
  );
}

// ------------------------------------------------------------------------------------- Schedule

function SetRow({ set, all, now, tz, saved, onToggle, conflict }: {
  set: SetItem; all: SetItem[]; now: Date; tz: string; saved: boolean; onToggle: () => void; conflict?: boolean;
}) {
  const st = setStatus(set, all, now);
  return (
    <li className={`ae-set ae-set-${st}`}>
      <div className="ae-set-time">
        <span>{formatClock(set.start, tz)}</span>
        <small>{formatClock(set.end, tz)}</small>
      </div>
      {set.imageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={set.imageUrl} alt="" className="ae-set-img" loading="lazy" />
      ) : (
        <span className="ae-set-img ae-set-ph" aria-hidden="true">{set.artist.slice(0, 1)}</span>
      )}
      <div className="ae-set-main">
        <strong>{set.artist}</strong>
        <small>{set.stage}</small>
        {STATUS_TEXT[st] && <small className={`ae-status ae-status-${st}`}>{STATUS_TEXT[st]}</small>}
        {conflict && <small className="ae-status ae-status-conflict">Clashes with another saved set</small>}
      </div>
      <button type="button" className="ae-save" aria-pressed={saved} onClick={onToggle}>
        <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24"><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z" fill={saved ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" /></svg>
        <span className="sr-only">{saved ? `Remove ${set.artist} from my schedule` : `Add ${set.artist} to my schedule`}</span>
      </button>
    </li>
  );
}

function Schedule({ event, data, now }: { event: AfroEvent; data: FestivalData | null; now: Date }) {
  const saved = useSaved();
  const [mine, setMine] = useQueryState("mine", "0");
  const [stage, setStage] = useQueryState("stage", "all");
  const tz = data?.timeZone ?? event.timeZone;
  const days = useMemo(() => (data ? [...new Set(data.sets.map((x) => formatDay(x.start, tz)))] : []), [data, tz]);
  const today = days.find((d) => d === formatDay(now.toISOString(), tz));
  const [dayParam, setDay] = useQueryState("day", "");
  const day = days.includes(dayParam) ? dayParam : today ?? days[0] ?? "";

  if (!data) return <Empty title="Schedule coming soon">Set times for {event.title} haven&apos;t been published yet. Save the date and check back.</Empty>;

  const mySets = data.sets.filter((x) => saved.has(x.id));
  const conflicts = findConflicts(mySets);
  const conflictIds = new Set(conflicts.flat().map((x) => x.id));
  const list = (mine === "1" ? mySets : data.sets).filter(
    (x) => formatDay(x.start, tz) === day && (stage === "all" || x.stage === stage),
  );

  return (
    <div className="ae-stack">
      <h1 className="ae-h1">Schedule</h1>
      <div className="ae-seg" role="group" aria-label="Show">
        <button type="button" aria-pressed={mine !== "1"} onClick={() => setMine("0")}>Full lineup</button>
        <button type="button" aria-pressed={mine === "1"} onClick={() => setMine("1")}>My schedule <span className="ae-count">{mySets.length}</span></button>
      </div>
      <div className="ae-chips" role="group" aria-label="Day">
        {days.map((d) => <button key={d} type="button" className="ae-chip" aria-pressed={d === day} onClick={() => setDay(d)}>{d}</button>)}
      </div>
      <div className="ae-chips" role="group" aria-label="Stage">
        <button type="button" className="ae-chip" aria-pressed={stage === "all"} onClick={() => setStage("all")}>All stages</button>
        {data.stages.map((s) => <button key={s} type="button" className="ae-chip" aria-pressed={stage === s} onClick={() => setStage(s)}>{s}</button>)}
      </div>
      {mine === "1" && conflicts.length > 0 && (
        <p className="ae-warn" role="status">{conflicts.length} clash{conflicts.length === 1 ? "" : "es"} in your schedule: {conflicts.map(([a, b]) => `${a.artist} / ${b.artist}`).join("; ")}</p>
      )}
      {list.length === 0 ? (
        <Empty title={mine === "1" ? "Nothing saved for this day" : "No sets"}>
          {mine === "1" ? "Tap the star on any set to add it to your schedule." : "Try another day or stage."}
        </Empty>
      ) : (
        <ul className="ae-sets">
          {list.map((x) => (
            <SetRow key={x.id} set={x} all={data.sets} now={now} tz={tz} saved={saved.has(x.id)} onToggle={() => saved.toggle(x.id)} conflict={mine === "1" && conflictIds.has(x.id)} />
          ))}
        </ul>
      )}
    </div>
  );
}

// ------------------------------------------------------------------------------------- Map

function PlaceSheet({ place, onClose }: { place: Place | null; onClose: () => void }) {
  const links = place ? directionsLinks(place) : null;
  return (
    <Sheet open={!!place} onClose={onClose} title={place?.name ?? ""}>
      {place && links && (
        <div className="ae-stack">
          <p><span className="ae-dot" style={{ background: CATEGORY_COLORS[place.category] }} aria-hidden="true" /> {PLACE_LABELS[place.category]}</p>
          {place.hours && <p><strong>Hours:</strong> {place.hours}</p>}
          {place.description && <p>{place.description}</p>}
          <div className="ae-btn-row">
            <a className="ae-btn" href={links.google} {...ext}>Google Maps<span className="sr-only"> (opens in a new tab)</span></a>
            <a className="ae-btn ae-btn-ghost" href={links.apple} {...ext}>Apple Maps<span className="sr-only"> (opens in a new tab)</span></a>
          </div>
        </div>
      )}
    </Sheet>
  );
}

function MapTab({ event, data }: { event: AfroEvent; data: FestivalData | null }) {
  const [cat, setCat] = useQueryState("cat", "all");
  const [selected, setSelected] = useState<Place | null>(null);
  if (!data) return <Empty title="Map coming soon">The site map for {event.title} will appear here when the venue layout is final.</Empty>;
  const cats = [...new Set(data.places.map((p) => p.category))] as PlaceCategory[];
  const shown = data.places.filter((p) => cat === "all" || p.category === cat);
  return (
    <div className="ae-stack">
      <h1 className="ae-h1">Map</h1>
      <div className="ae-chips" role="group" aria-label="Show on map">
        <button type="button" className="ae-chip" aria-pressed={cat === "all"} onClick={() => setCat("all")}>Everything</button>
        {cats.map((c) => (
          <button key={c} type="button" className="ae-chip" aria-pressed={cat === c} onClick={() => setCat(c)}>
            <span className="ae-dot" style={{ background: CATEGORY_COLORS[c] }} aria-hidden="true" />{PLACE_LABELS[c]}
          </button>
        ))}
      </div>
      <div className="ae-map-layout">
        <div className="ae-map-wrap">
          <VenueMap places={shown} selectedId={selected?.id} onSelect={setSelected} label={`Venue map: ${shown.length} places`} />
          <p className="ae-muted ae-small">Schematic layout from the festival app&apos;s coordinates. Use the list for exact details.</p>
        </div>
        <ul className="ae-place-list" aria-label="Places">
          {shown.map((p) => (
            <li key={p.id}>
              <button type="button" className="ae-place" aria-pressed={selected?.id === p.id} onClick={() => setSelected(p)}>
                <span className="ae-dot" style={{ background: CATEGORY_COLORS[p.category] }} aria-hidden="true" />
                <span><strong>{p.name}</strong><small>{PLACE_LABELS[p.category]}{p.hours ? ` · ${p.hours}` : ""}</small></span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <PlaceSheet place={selected} onClose={() => setSelected(null)} />
    </div>
  );
}

// ------------------------------------------------------------------------------------- Explore

function Explore({ event, data }: { event: AfroEvent; data: FestivalData | null }) {
  const [kind, setKind] = useQueryState("kind", "food");
  const [selected, setSelected] = useState<Place | null>(null);
  if (!data) return <Empty title="Vendors coming soon">Food, market and activation partners for {event.title} will be listed here.</Empty>;
  const groups: Record<string, PlaceCategory[]> = { food: ["food", "drinks"], market: ["shopping"], activations: ["activation", "vip"] };
  const label: Record<string, string> = { food: "Food & drink", market: "Market & merch", activations: "Activations & lounges" };
  const list = data.places.filter((p) => (groups[kind] ?? groups.food!).includes(p.category));
  return (
    <div className="ae-stack">
      <h1 className="ae-h1">Explore</h1>
      <div className="ae-chips" role="group" aria-label="Category">
        {Object.keys(groups).map((k) => <button key={k} type="button" className="ae-chip" aria-pressed={kind === k} onClick={() => setKind(k)}>{label[k]}</button>)}
      </div>
      <ul className="ae-grid">
        {list.map((p) => (
          <li key={p.id}>
            <button type="button" className="ae-card ae-card-btn" onClick={() => setSelected(p)}>
              <p className="ae-card-eyebrow">{PLACE_LABELS[p.category]}</p>
              <strong>{p.name}</strong>
              {p.hours && <small>{p.hours}</small>}
              {p.description && <small className="ae-muted">{p.description}</small>}
            </button>
          </li>
        ))}
      </ul>
      {data.sponsors.length > 0 && (
        <section aria-labelledby="sp-h">
          <h2 id="sp-h" className="ae-h">Partners</h2>
          <ul className="ae-list">{data.sponsors.map((s) => <li key={s.name}>{s.name}</li>)}</ul>
        </section>
      )}
      <p className="ae-note">The full vendor directory isn&apos;t publicly readable in the source app, so this shows mapped vendor areas.</p>
      <PlaceSheet place={selected} onClose={() => setSelected(null)} />
    </div>
  );
}

// ------------------------------------------------------------------------------------- Info

function Info({ event, data, now }: { event: AfroEvent; data: FestivalData | null; now: Date }) {
  const [filter, setFilter] = useState<"all" | "accessible" | "tailgating" | "rv">("all");
  const updates = data ? visibleUpdates(data.updates, now) : [];
  const lots = data?.parking.filter((l) => filter === "all" || l[filter]) ?? [];
  return (
    <div className="ae-stack">
      <h1 className="ae-h1">Info</h1>
      <section className="ae-card ae-emergency" aria-labelledby="em-h">
        <h2 id="em-h">Need help?</h2>
        <p>In an emergency call <a href="tel:911">911</a>. On site, go to any medical tent or tell festival staff or security. No sign-in needed to see this.</p>
      </section>
      {data ? (
        <>
          <section aria-labelledby="pk-h">
            <h2 id="pk-h" className="ae-h">Parking</h2>
            {data.parkingInfo.body && <p>{data.parkingInfo.body}</p>}
            {data.parkingInfo.purchaseUrl && <p><a className="ae-btn" href={data.parkingInfo.purchaseUrl} {...ext}>Buy parking<span className="sr-only"> (opens in a new tab)</span></a></p>}
            <div className="ae-chips" role="group" aria-label="Filter lots">
              {(["all", "accessible", "tailgating", "rv"] as const).map((f) => (
                <button key={f} type="button" className="ae-chip" aria-pressed={filter === f} onClick={() => setFilter(f)}>
                  {f === "all" ? "All lots" : f === "accessible" ? "Accessible" : f === "tailgating" ? "Tailgating" : "Bus / RV"}
                </button>
              ))}
            </div>
            <ul className="ae-lots">
              {lots.map((l) => (
                <li key={l.code} className="ae-card">
                  <strong>{l.name}</strong>
                  <small>{l.walkMinutes ? `${l.walkMinutes} min walk · ` : ""}{l.pass} pass{l.accessible ? " · Accessible" : ""}{l.tailgating ? " · Tailgating" : ""}</small>
                  <small className="ae-muted">{l.description}</small>
                </li>
              ))}
            </ul>
            {data.parkingInfo.accessible && <p className="ae-note"><strong>Accessible parking:</strong> {data.parkingInfo.accessible}</p>}
          </section>
          <section aria-labelledby="all-up-h">
            <h2 id="all-up-h" className="ae-h">All updates</h2>
            {updates.length === 0 ? <p className="ae-muted">No updates yet.</p> : (
              <ul className="ae-updates">
                {updates.map((u) => (
                  <li key={u.id} className={`ae-update ae-update-${u.priority}`}>
                    <p className="ae-update-meta"><time dateTime={u.publishedAt}>{formatInstant(u.publishedAt, data.timeZone)}</time></p>
                    <h3>{u.title}</h3>
                    <p>{u.message}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      ) : (
        <Empty title="Event info coming soon">Parking, entry and accessibility details for {event.title} will appear here.</Empty>
      )}
      <section aria-labelledby="g-h">
        <h2 id="g-h" className="ae-h">Festival guide</h2>
        <ul className="ae-list">
          <li><Link href="/website/evolution/fest/guide/">Essentials &amp; hours</Link></li>
          <li><Link href="/website/evolution/fest/guide/accessibility/">Accessibility</Link></li>
          <li><Link href="/website/evolution/fest/faq/">FAQ</Link></li>
        </ul>
      </section>
    </div>
  );
}
