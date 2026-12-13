"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { AfroEvent } from "@/lib/content-model/types";
import { formatClock, formatDay, formatEventDate, formatInstant, getDisplayState, sortEvents } from "@/lib/content-model/lifecycle";
import { useDemoNow } from "@/lib/demo-clock";
import {
  PLACE_LABELS, directionsLinks, eventTheme, festivalData, findConflicts, nowNext, setStatus, visibleUpdates, whenLabel,
  type FestivalData, type Place, type PlaceCategory, type SetItem,
} from "@/lib/app/festival-data";
import { useSaved } from "@/lib/app/saved";
import { useOnline, useQueryState } from "./hooks";
import { Sheet } from "./Sheet";
import { CATEGORY_COLORS, VenueMap } from "./VenueMap";

type Tab = "discover" | "schedule" | "map" | "me" | "more";
const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: "discover", label: "Discover", icon: "M12 3a9 9 0 100 18 9 9 0 000-18zm3.5 5.5l-2 5-5 2 2-5z" },
  { id: "schedule", label: "Schedule", icon: "M4 5h16v15H4zM4 9h16M8 3v4M16 3v4" },
  { id: "map", label: "Map", icon: "M9 4l6 2 6-2v15l-6 2-6-2-6 2V6zM9 4v15M15 6v15" },
  { id: "me", label: "My Afro+", icon: "M12 12a4 4 0 100-8 4 4 0 000 8zM4 21a8 8 0 0116 0" },
  { id: "more", label: "More", icon: "M5 12h.01M12 12h.01M19 12h.01" },
];
const ext = { target: "_blank", rel: "noopener noreferrer" } as const;
const NewTab = () => <span className="sr-only"> (opens in a new tab)</span>;
const FEST_2026 = "44444444-4444-4444-4444-444444444444";

function Icon({ d, size = 22 }: { d: string; size?: number }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinejoin="round" strokeLinecap="round"><path d={d} /></svg>;
}

const cityOf = (e: AfroEvent) => {
  const v = `${e.venue?.name ?? ""} ${e.venue?.address ?? ""}`;
  if (/miami/i.test(v)) return "Miami";
  if (/london/i.test(v)) return "London";
  if (/dc|washington|landover/i.test(v)) return "DMV";
  return "Other";
};

type Mode = "pre" | "live" | "relive";
const MODE_LABEL: Record<Mode, string> = { pre: "Pre-event", live: "Live mode", relive: "Relive" };
const modeOf = (e: AfroEvent, now: Date): Mode => {
  const s = getDisplayState(e, now);
  return s.phase === "live" ? "live" : s.listing === "past" ? "relive" : "pre";
};

/** The event with operational data the schedule/map/My Afro+ tabs should use. */
function dataEventFor(hub: AfroEvent | undefined, events: AfroEvent[]) {
  if (hub && festivalData(hub.id)) return hub;
  return events.find((e) => e.id === FEST_2026);
}

export function AppRevamp({ events }: { events: AfroEvent[] }) {
  const now = useDemoNow();
  const online = useOnline();
  const [tab, setTab] = useQueryState("tab", "discover");
  const [slug, setSlug] = useQueryState("event", "");
  const [helpOpen, setHelpOpen] = useState(false);
  const hub = events.find((e) => e.slug === slug);
  const theme = eventTheme(hub?.slug ?? "afro-plus-fest", hub?.series);
  const active = (TABS.find((t) => t.id === tab)?.id ?? "discover") as Tab;
  const dataEvent = dataEventFor(hub, events);
  const data = dataEvent ? festivalData(dataEvent.id) : null;

  const style = { "--ar-accent": theme.accent, "--ar-accent2": theme.accent2, "--ar-glow": theme.glow } as React.CSSProperties;

  return (
    <div className="ar" style={style}>
      <header className="ar-top">
        <button type="button" className="ar-logo" onClick={() => { setSlug(""); setTab("discover"); }}>
          AFRO<span>+</span><span className="sr-only"> home</span>
        </button>
        {hub && (
          <span className="ar-hub-chip">
            <span className={`ar-mode ar-mode-${modeOf(hub, now)}`}>{MODE_LABEL[modeOf(hub, now)]}</span>
            <span className="ar-hub-name">{hub.shortTitle ?? hub.title}</span>
          </span>
        )}
        <button type="button" className="ar-help" onClick={() => setHelpOpen(true)}>
          <Icon d="M12 3a9 9 0 100 18 9 9 0 000-18zM12 8v5M12 16v.5" size={20} />Help
        </button>
      </header>
      {!online && <p className="ar-offline" role="status">Offline · showing saved essentials. Times and alerts may be out of date.</p>}

      <main className="ar-main">
        {active === "discover" && (hub ? <Hub event={hub} now={now} onBack={() => setSlug("")} goTab={setTab} /> : <Discover events={events} now={now} open={(e) => setSlug(e.slug)} />)}
        {active === "schedule" && (data && dataEvent ? <Timeline event={dataEvent} data={data} now={now} /> : <NoData what="Schedule" />)}
        {active === "map" && (data && dataEvent ? <MapView data={data} /> : <NoData what="Map" />)}
        {active === "me" && <Me events={events} data={data} dataEvent={dataEvent} now={now} openEvent={(e) => { setSlug(e.slug); setTab("discover"); }} />}
        {active === "more" && <More />}
        <p className="ar-fresh">Data snapshot from the festival app · times shown in each event&apos;s local time zone</p>
      </main>

      <nav className="ar-nav" aria-label="App sections">
        {TABS.map((t) => (
          <button key={t.id} type="button" aria-current={active === t.id ? "page" : undefined} onClick={() => setTab(t.id)}>
            <Icon d={t.icon} />
            <span>{t.label}</span>
          </button>
        ))}
      </nav>

      <Sheet open={helpOpen} onClose={() => setHelpOpen(false)} title="Help & safety" className="ar-sheet">
        <div className="ar-stack">
          <p className="ar-emergency"><strong>Emergency:</strong> call <a href="tel:911">911</a>.</p>
          <p>On site, go to any <strong>medical tent</strong> or tell festival staff, security, or guest services. They can also help if you&apos;ve lost your group.</p>
          <p>Lost something? Email <a href="mailto:info@theafroplus.com">info@theafroplus.com</a>.</p>
          <p className="ar-muted">Safety information is always available without signing in, even offline.</p>
        </div>
      </Sheet>
    </div>
  );
}

function NoData({ what }: { what: string }) {
  return <div className="ar-empty"><h1>{what}</h1><p>Not published yet for this event. It appears here as soon as the team releases it.</p></div>;
}

// ------------------------------------------------------------------------------- Discover

function EventTile({ event, now, open, big = false }: { event: AfroEvent; now: Date; open: (e: AfroEvent) => void; big?: boolean }) {
  const s = getDisplayState(event, now);
  const t = eventTheme(event.slug, event.series);
  const saved = useSaved();
  const key = `event:${event.id}`;
  return (
    <article className={`ar-tile${big ? " ar-tile-big" : ""}`} style={{ "--t-accent": t.accent, "--t-glow": t.glow } as React.CSSProperties}>
      {event.posterUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={event.posterUrl} alt="" loading="lazy" />
      ) : (
        <div className="ar-tile-ph" aria-hidden="true">{event.shortTitle ?? event.title}</div>
      )}
      <div className="ar-tile-body">
        <p className="ar-tile-meta">
          <span className={`ar-state ar-state-${s.phase}`}>{s.phase === "live" ? "● Live now" : s.badge}</span>
          <span>{cityOf(event)}</span>
        </p>
        <h3><button type="button" className="ar-tile-link" onClick={() => open(event)}>{event.title}</button></h3>
        <p className="ar-muted">{formatEventDate(event)}</p>
      </div>
      <button type="button" className="ar-heart" aria-pressed={saved.has(key)} onClick={() => saved.toggle(key)}>
        <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z" fill={saved.has(key) ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8" /></svg>
        <span className="sr-only">{saved.has(key) ? `Unsave ${event.title}` : `Save ${event.title}`}</span>
      </button>
    </article>
  );
}

function Discover({ events, now, open }: { events: AfroEvent[]; now: Date; open: (e: AfroEvent) => void }) {
  const [when, setWhen] = useQueryState("when", "upcoming");
  const [city, setCity] = useQueryState("city", "all");
  const sorted = sortEvents(events, now);
  const featured = sorted.find((x) => x.state.phase === "live" && x.state.listing === "current") ?? sorted.find((x) => x.state.listing === "current");
  const cities = [...new Set(events.map(cityOf))];
  const list = sorted.filter((x) =>
    (when === "past" ? x.state.listing === "past" : x.state.listing === "current") && (city === "all" || cityOf(x.event) === city),
  );
  return (
    <div className="ar-stack">
      <h1 className="ar-h1">Discover</h1>
      {featured && (
        <section aria-label="Featured">
          <EventTile event={featured.event} now={now} open={open} big />
        </section>
      )}
      <div className="ar-filters">
        <div className="ar-seg" role="group" aria-label="When">
          {["upcoming", "past"].map((w) => <button key={w} type="button" aria-pressed={when === w} onClick={() => setWhen(w)}>{w === "upcoming" ? "Upcoming & live" : "Past"}</button>)}
        </div>
        <div className="ar-chips" role="group" aria-label="City">
          {["all", ...cities].map((c) => <button key={c} type="button" className="ar-chip" aria-pressed={city === c} onClick={() => setCity(c)}>{c === "all" ? "All cities" : c}</button>)}
        </div>
      </div>
      {list.length === 0 ? (
        <div className="ar-empty"><p>No {when === "past" ? "past" : "upcoming"} events{city !== "all" ? ` in ${city}` : ""}. Try another filter.</p></div>
      ) : (
        <ul className="ar-tiles">{list.map((x) => <li key={x.event.id}><EventTile event={x.event} now={now} open={open} /></li>)}</ul>
      )}
    </div>
  );
}

// ------------------------------------------------------------------------------- Event hub

function Countdown({ to, now }: { to: string; now: Date }) {
  const ms = Math.max(0, Date.parse(to) - now.getTime());
  const d = Math.floor(ms / 86_400_000);
  const h = Math.floor((ms % 86_400_000) / 3_600_000);
  return (
    <p className="ar-countdown" aria-label={`${d} days and ${h} hours to go`}>
      <span><strong>{d}</strong>days</span><span><strong>{h}</strong>hours</span>
    </p>
  );
}

const CHECKLIST = [
  { id: "tickets", label: "Get tickets or join the list" },
  { id: "travel", label: "Plan travel or book a hotel" },
  { id: "parking", label: "Sort parking or rideshare" },
  { id: "artists", label: "Save the artists you want to see" },
  { id: "crew", label: "Share your plan with your crew" },
];

function Hub({ event, now, onBack, goTab }: { event: AfroEvent; now: Date; onBack: () => void; goTab: (t: Tab) => void }) {
  const mode = modeOf(event, now);
  const s = getDisplayState(event, now);
  const data = festivalData(event.id);
  const saved = useSaved();
  const updates = data ? visibleUpdates(data.updates, now) : [];
  const [severity, setSeverity] = useState<"all" | "important">("all");
  const mine = data ? data.sets.filter((x) => saved.has(x.id)) : [];
  const nextMine = mine.filter((x) => Date.parse(x.start) > now.getTime()).sort((a, b) => Date.parse(a.start) - Date.parse(b.start))[0];
  const minsToNext = nextMine ? Math.round((Date.parse(nextMine.start) - now.getTime()) / 60_000) : null;

  return (
    <div className="ar-stack">
      <button type="button" className="ar-back" onClick={onBack}>← All events</button>
      <section className="ar-hub-hero">
        {event.posterUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={event.posterUrl} alt={`${event.title} artwork`} />
        )}
        <div>
          <p className={`ar-mode ar-mode-${mode}`}>{MODE_LABEL[mode]}</p>
          <h1>{event.title}</h1>
          <p>{formatEventDate(event)}{event.venue ? ` · ${event.venue.name}` : ""}</p>
          {event.dataStatus === "provisional" && <p className="ar-pending">Details pending confirmation</p>}
          {mode === "pre" && event.schedule && <Countdown to={event.schedule.start} now={now} />}
          {s.ticketCta && <a className="ar-btn" href={s.ticketCta.url} {...ext}>{s.ticketCta.label}<NewTab /></a>}
        </div>
      </section>

      {mode === "live" && data && (
        <>
          {nextMine && minsToNext !== null && minsToNext <= 60 && (
            <p className="ar-soon" role="status"><strong>{nextMine.artist}</strong> starts in {minsToNext} min on {nextMine.stage}</p>
          )}
          <section aria-labelledby="nn">
            <h2 id="nn" className="ar-h2">On stage</h2>
            <div className="ar-nn">
              {nowNext(data.sets, data.stages, now).map((x) => (
                <article key={x.stage} className="ar-nn-card">
                  {x.now?.imageUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={x.now.imageUrl} alt="" />
                  )}
                  <div>
                    <p className="ar-eyebrow">{x.stage}</p>
                    {x.now ? <p className="ar-now-name"><span className="ar-live-dot" aria-hidden="true" />{x.now.artist}</p> : <p className="ar-muted">Between sets</p>}
                    {x.next && <p className="ar-muted">Next: <strong>{x.next.artist}</strong> {whenLabel(x.next.start, now, data.timeZone)}</p>}
                  </div>
                </article>
              ))}
            </div>
          </section>
          <section aria-labelledby="al">
            <div className="ar-row"><h2 id="al" className="ar-h2">Alerts</h2>
              <div className="ar-seg ar-seg-sm" role="group" aria-label="Alert level">
                <button type="button" aria-pressed={severity === "all"} onClick={() => setSeverity("all")}>All</button>
                <button type="button" aria-pressed={severity === "important"} onClick={() => setSeverity("important")}>Safety &amp; important</button>
              </div>
            </div>
            <Alerts updates={updates.filter((u) => severity === "all" || u.priority !== "normal")} tz={data.timeZone} />
          </section>
          <div className="ar-btn-row">
            <button type="button" className="ar-btn" onClick={() => goTab("map")}>Open map</button>
            <button type="button" className="ar-btn ar-btn-ghost" onClick={() => goTab("schedule")}>Full schedule</button>
          </div>
        </>
      )}

      {mode === "pre" && (
        <section aria-labelledby="plan">
          <h2 id="plan" className="ar-h2">Plan your {event.itinerary?.length ? "weekend" : "trip"}</h2>
          <ul className="ar-checklist">
            {CHECKLIST.map((c) => {
              const id = `check:${event.id}:${c.id}`;
              return (
                <li key={c.id}>
                  <label><input type="checkbox" checked={saved.has(id)} onChange={() => saved.toggle(id)} /> {c.label}</label>
                </li>
              );
            })}
          </ul>
          {event.itinerary && event.itinerary.length > 0 && (
            <>
              <h3 className="ar-h3">What&apos;s on</h3>
              <ol className="ar-itinerary">{event.itinerary.map((i) => <li key={i}>{i}</li>)}</ol>
            </>
          )}
          {data && <button type="button" className="ar-btn" onClick={() => goTab("schedule")}>Pick your artists</button>}
          {!data && <p className="ar-muted">Lineup, set times and the site map unlock here as the team publishes them.</p>}
        </section>
      )}

      {mode === "relive" && (
        <section aria-labelledby="rl" className="ar-stack">
          <h2 id="rl" className="ar-h2">Relive {event.shortTitle ?? event.title}</h2>
          {data && mine.length > 0 && (
            <p className="ar-soon">Your weekend: you saved {mine.length} set{mine.length === 1 ? "" : "s"}, from {mine[0]!.artist} to {mine[mine.length - 1]!.artist}.</p>
          )}
          {data ? (
            <ul className="ar-faces">
              {data.sets.filter((x) => x.imageUrl).sort((a, b) => a.tier - b.tier).slice(0, 18).map((x) => (
                <li key={x.id}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={x.imageUrl} alt="" loading="lazy" />
                  <span>{x.artist}</span>
                </li>
              ))}
            </ul>
          ) : event.lineup && event.lineup.length > 0 ? (
            <p>{event.lineup.map((p) => p.name).join(" · ")}</p>
          ) : (
            <p className="ar-muted">Photos and recap video will land here after the event.</p>
          )}
          {data && <Alerts updates={updates.filter((u) => u.pinned)} tz={data.timeZone} />}
          <Link className="ar-btn ar-btn-ghost" href="/website/evolution/fest/history/">Festival history</Link>
        </section>
      )}
    </div>
  );
}

function Alerts({ updates, tz }: { updates: ReturnType<typeof visibleUpdates>; tz: string }) {
  if (!updates.length) return <p className="ar-muted">No alerts right now.</p>;
  return (
    <ul className="ar-alerts">
      {updates.map((u) => (
        <li key={u.id} className={`ar-alert ar-alert-${u.priority}`}>
          <p className="ar-alert-meta">
            <span className="ar-alert-kind">{u.priority !== "normal" ? (u.category === "safety" ? "Safety" : "Important") : u.category === "schedule" ? "Lineup" : u.category === "gates" ? "Entry" : "Update"}</span>
            <time dateTime={u.publishedAt}>{formatInstant(u.publishedAt, tz)}</time>
          </p>
          <h3>{u.title}</h3>
          <p>{u.message}</p>
        </li>
      ))}
    </ul>
  );
}

// ------------------------------------------------------------------------------- Timeline

function Timeline({ event, data, now }: { event: AfroEvent; data: FestivalData; now: Date }) {
  const saved = useSaved();
  const tz = data.timeZone;
  const days = useMemo(() => [...new Set(data.sets.map((x) => formatDay(x.start, tz)))], [data, tz]);
  const [dayParam, setDay] = useQueryState("day", "");
  const [view, setView] = useQueryState("view", "grid");
  const day = days.includes(dayParam) ? dayParam : days.find((d) => d === formatDay(now.toISOString(), tz)) ?? days[0]!;
  const sets = data.sets.filter((x) => formatDay(x.start, tz) === day);
  const clashes = new Set(findConflicts(data.sets.filter((x) => saved.has(x.id))).flat().map((x) => x.id));

  const t0 = Math.min(...sets.map((x) => Date.parse(x.start)));
  const t1 = Math.max(...sets.map((x) => Date.parse(x.end)));
  const startHour = Math.floor((t0 - (t0 % 3_600_000)) / 60_000);
  const PX = 2.2; // pixels per minute
  const top = (iso: string) => (Date.parse(iso) / 60_000 - startHour) * PX;
  const hours: number[] = [];
  for (let m = startHour; m <= t1 / 60_000; m += 60) hours.push(m);
  const nowTop = now.getTime() >= t0 && now.getTime() <= t1 ? (now.getTime() / 60_000 - startHour) * PX : null;

  return (
    <div className="ar-stack">
      <div className="ar-row">
        <h1 className="ar-h1">Schedule</h1>
        <div className="ar-seg ar-seg-sm" role="group" aria-label="View">
          <button type="button" aria-pressed={view === "grid"} onClick={() => setView("grid")}>Timeline</button>
          <button type="button" aria-pressed={view === "list"} onClick={() => setView("list")}>List</button>
        </div>
      </div>
      <p className="ar-muted">{event.title} · tap a set to save it. Clashing picks are outlined.</p>
      <div className="ar-chips" role="group" aria-label="Day">
        {days.map((d) => <button key={d} type="button" className="ar-chip" aria-pressed={d === day} onClick={() => setDay(d)}>{d}</button>)}
      </div>

      {view === "grid" ? (
        <div className="ar-grid-wrap">
          <div className="ar-grid" style={{ gridTemplateColumns: `3.5rem repeat(${data.stages.length}, minmax(160px, 1fr))` }}>
            <div />
            {data.stages.map((s) => <div key={s} className="ar-grid-stage">{s}</div>)}
            <div className="ar-grid-hours" style={{ height: (t1 / 60_000 - startHour) * PX + 20 }}>
              {hours.map((m) => <span key={m} style={{ top: (m - startHour) * PX }}>{formatClock(new Date(m * 60_000).toISOString(), tz).replace(":00", "")}</span>)}
            </div>
            {data.stages.map((stage) => (
              <div key={stage} className="ar-grid-col" style={{ height: (t1 / 60_000 - startHour) * PX + 20 }}>
                {hours.map((m) => <i key={m} style={{ top: (m - startHour) * PX }} />)}
                {nowTop !== null && <b className="ar-now-line" style={{ top: nowTop }} aria-hidden="true" />}
                {sets.filter((x) => x.stage === stage).map((x) => {
                  const st = setStatus(x, data.sets, now);
                  const on = saved.has(x.id);
                  return (
                    <button
                      key={x.id}
                      type="button"
                      className={`ar-block ar-block-${st}${on ? " is-saved" : ""}${on && clashes.has(x.id) ? " is-clash" : ""}`}
                      style={{ top: top(x.start), height: Math.max(36, (Date.parse(x.end) - Date.parse(x.start)) / 60_000 * PX - 4) }}
                      aria-pressed={on}
                      onClick={() => saved.toggle(x.id)}
                    >
                      <strong>{x.artist}</strong>
                      <small>{formatClock(x.start, tz)} – {formatClock(x.end, tz)}{st === "live" ? " · Live" : ""}{on && clashes.has(x.id) ? " · Clash" : ""}</small>
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      ) : (
        <ul className="ar-list">
          {sets.map((x) => {
            const on = saved.has(x.id);
            return (
              <li key={x.id}>
                <button type="button" className={`ar-list-row${on && clashes.has(x.id) ? " is-clash" : ""}`} aria-pressed={on} onClick={() => saved.toggle(x.id)}>
                  <span className="ar-list-time">{formatClock(x.start, tz)}</span>
                  <span><strong>{x.artist}</strong><small>{x.stage}{on && clashes.has(x.id) ? " · Clashes with another pick" : ""}</small></span>
                  <span aria-hidden="true">{on ? "★" : "☆"}</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

// ------------------------------------------------------------------------------- Map

function MapView({ data }: { data: FestivalData }) {
  const [cats, setCats] = useState<PlaceCategory[]>([]);
  const [sel, setSel] = useState<Place | null>(null);
  const [view, setView] = useQueryState("mapview", "map");
  const all = [...new Set(data.places.map((p) => p.category))] as PlaceCategory[];
  const shown = data.places.filter((p) => !cats.length || cats.includes(p.category));
  const toggle = (c: PlaceCategory) => setCats((cur) => (cur.includes(c) ? cur.filter((x) => x !== c) : [...cur, c]));
  const links = sel ? directionsLinks(sel) : null;
  return (
    <div className="ar-stack">
      <div className="ar-row">
        <h1 className="ar-h1">Map</h1>
        <div className="ar-seg ar-seg-sm" role="group" aria-label="View">
          <button type="button" aria-pressed={view === "map"} onClick={() => setView("map")}>Map</button>
          <button type="button" aria-pressed={view === "list"} onClick={() => setView("list")}>List</button>
        </div>
      </div>
      <div className="ar-chips" role="group" aria-label="Filter places (choose several)">
        {all.map((c) => (
          <button key={c} type="button" className="ar-chip" aria-pressed={cats.includes(c)} onClick={() => toggle(c)}>
            <span className="ar-dot" style={{ background: CATEGORY_COLORS[c] }} aria-hidden="true" />{PLACE_LABELS[c]}
          </button>
        ))}
        {cats.length > 0 && <button type="button" className="ar-chip" onClick={() => setCats([])}>Clear</button>}
      </div>
      {view === "map" ? (
        <div className="ar-map"><VenueMap places={shown} selectedId={sel?.id} onSelect={setSel} label={`Venue map, ${shown.length} places`} /></div>
      ) : (
        <ul className="ar-list">
          {shown.map((p) => (
            <li key={p.id}>
              <button type="button" className="ar-list-row" onClick={() => setSel(p)}>
                <span className="ar-dot" style={{ background: CATEGORY_COLORS[p.category] }} aria-hidden="true" />
                <span><strong>{p.name}</strong><small>{PLACE_LABELS[p.category]}{p.hours ? ` · ${p.hours}` : ""}</small></span>
                <span aria-hidden="true">›</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      <Sheet open={!!sel} onClose={() => setSel(null)} title={sel?.name ?? ""} className="ar-sheet">
        {sel && links && (
          <div className="ar-stack">
            <p>{PLACE_LABELS[sel.category]}{sel.hours ? ` · ${sel.hours}` : ""}</p>
            {sel.description && <p>{sel.description}</p>}
            <div className="ar-btn-row">
              <a className="ar-btn" href={links.google} {...ext}>Google Maps<NewTab /></a>
              <a className="ar-btn ar-btn-ghost" href={links.apple} {...ext}>Apple Maps<NewTab /></a>
              <a className="ar-btn ar-btn-ghost" href={links.uber} {...ext}>Uber<NewTab /></a>
            </div>
          </div>
        )}
      </Sheet>
    </div>
  );
}

// ------------------------------------------------------------------------------- My Afro+

const PREFS = [
  { id: "safety", label: "Safety & emergency alerts", locked: true, note: "Always on. Safety alerts are separate from marketing and can't be turned off." },
  { id: "reminders", label: "Reminders for my saved sets", locked: false, note: "15 minutes before each set you've saved." },
  { id: "lineup", label: "Lineup & schedule changes", locked: false, note: "Delays, stage moves, surprise guests." },
  { id: "marketing", label: "Offers & new events", locked: false, note: "Ticket drops and partner offers. Off unless you opt in." },
];

function Me({ events, data, dataEvent, now, openEvent }: {
  events: AfroEvent[]; data: FestivalData | null; dataEvent?: AfroEvent; now: Date; openEvent: (e: AfroEvent) => void;
}) {
  const saved = useSaved();
  const [incoming, setIncoming] = useQueryState("import", "");
  const [copied, setCopied] = useState<"idle" | "copied" | "failed">("idle");
  const mine = data ? data.sets.filter((x) => saved.has(x.id)) : [];
  const clashes = findConflicts(mine);
  const tz = data?.timeZone ?? "America/New_York";
  const byDay = new Map<string, SetItem[]>();
  for (const x of mine) byDay.set(formatDay(x.start, tz), [...(byDay.get(formatDay(x.start, tz)) ?? []), x]);
  const savedEvents = events.filter((e) => saved.has(`event:${e.id}`));
  const shareIds = mine.map((x) => x.id.slice(0, 8));
  const incomingSets = data && incoming ? data.sets.filter((x) => incoming.split(",").includes(x.id.slice(0, 8))) : [];

  const share = async () => {
    const url = new URL(window.location.href);
    url.search = "";
    url.searchParams.set("tab", "me");
    url.searchParams.set("import", shareIds.join(","));
    try {
      await navigator.clipboard.writeText(url.toString());
      setCopied("copied");
    } catch {
      setCopied("failed");
    }
  };

  return (
    <div className="ar-stack">
      <h1 className="ar-h1">My Afro+</h1>
      <p className="ar-muted">Saved on this device. No account needed; signing in (optional) would sync across devices.</p>

      {incomingSets.length > 0 && (
        <div className="ar-import" role="status">
          <p><strong>A friend shared their schedule</strong> ({incomingSets.length} set{incomingSets.length === 1 ? "" : "s"}): {incomingSets.map((x) => x.artist).join(", ")}</p>
          <div className="ar-btn-row">
            <button type="button" className="ar-btn" onClick={() => { saved.replace([...saved.ids, ...incomingSets.map((x) => x.id)]); setIncoming(""); }}>Add to mine</button>
            <button type="button" className="ar-btn ar-btn-ghost" onClick={() => setIncoming("")}>Dismiss</button>
          </div>
        </div>
      )}

      <section aria-labelledby="it">
        <div className="ar-row">
          <h2 id="it" className="ar-h2">My itinerary{dataEvent ? ` · ${dataEvent.shortTitle ?? dataEvent.title}` : ""}</h2>
          {mine.length > 0 && <button type="button" className="ar-btn ar-btn-ghost ar-btn-sm" onClick={share}>Share my schedule</button>}
        </div>
        {copied !== "idle" && (
          <p role="status" className="ar-muted">{copied === "copied" ? "Link copied. It contains only the sets you picked, nothing personal." : "Couldn't copy automatically; copy the address bar after opening the link."}</p>
        )}
        {clashes.length > 0 && <p className="ar-warn">{clashes.length} clash{clashes.length === 1 ? "" : "es"}: {clashes.map(([a, b]) => `${a.artist} vs ${b.artist}`).join(" · ")}</p>}
        {mine.length === 0 ? (
          <div className="ar-empty"><p>No sets saved yet. Open Schedule and tap the artists you want to catch.</p></div>
        ) : (
          [...byDay].map(([d, sets]) => (
            <div key={d}>
              <h3 className="ar-h3">{d}</h3>
              <ol className="ar-itin">
                {sets.map((x) => {
                  const st = setStatus(x, data!.sets, now);
                  return (
                    <li key={x.id} className={`ar-itin-${st}`}>
                      <span className="ar-list-time">{formatClock(x.start, tz)}</span>
                      <span><strong>{x.artist}</strong><small>{x.stage}{st === "live" ? " · Live now" : st === "done" ? " · Done" : ""}</small></span>
                      <button type="button" className="ar-x" onClick={() => saved.toggle(x.id)}><span aria-hidden="true">×</span><span className="sr-only">Remove {x.artist}</span></button>
                    </li>
                  );
                })}
              </ol>
            </div>
          ))
        )}
      </section>

      <section aria-labelledby="se">
        <h2 id="se" className="ar-h2">Saved events</h2>
        {savedEvents.length === 0 ? <p className="ar-muted">Tap the heart on any event to keep it here.</p> : (
          <ul className="ar-list">
            {savedEvents.map((e) => (
              <li key={e.id}><button type="button" className="ar-list-row" onClick={() => openEvent(e)}><span><strong>{e.title}</strong><small>{formatEventDate(e)} · {getDisplayState(e, now).badge}</small></span><span aria-hidden="true">›</span></button></li>
            ))}
          </ul>
        )}
      </section>

      <section aria-labelledby="nt">
        <h2 id="nt" className="ar-h2">Notifications</h2>
        <p className="ar-muted">Demo only: preferences are stored on this device and nothing is sent.</p>
        <ul className="ar-prefs">
          {PREFS.map((p) => {
            const id = `pref:${p.id}`;
            const on = p.locked || (p.id === "marketing" ? saved.has(id) : !saved.has(`${id}:off`));
            return (
              <li key={p.id}>
                <label className="ar-switch">
                  <input
                    type="checkbox"
                    role="switch"
                    checked={on}
                    disabled={p.locked}
                    onChange={() => saved.toggle(p.id === "marketing" ? id : `${id}:off`)}
                  />
                  <span><strong>{p.label}</strong><small>{p.note}</small></span>
                </label>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}

// ------------------------------------------------------------------------------- More

function More() {
  return (
    <div className="ar-stack">
      <h1 className="ar-h1">More</h1>
      <ul className="ar-list">
        <li><Link className="ar-list-row" href="/website/evolution/fest/guide/"><span><strong>Festival essentials</strong><small>Hours, entry, bag policy, ID</small></span><span aria-hidden="true">›</span></Link></li>
        <li><Link className="ar-list-row" href="/website/evolution/fest/guide/accessibility/"><span><strong>Accessibility</strong><small>ADA parking, viewing platforms, services hub</small></span><span aria-hidden="true">›</span></Link></li>
        <li><Link className="ar-list-row" href="/website/evolution/fest/faq/"><span><strong>FAQ</strong><small>Searchable answers</small></span><span aria-hidden="true">›</span></Link></li>
        <li><Link className="ar-list-row" href="/website/evolution/vendors/"><span><strong>Vendors</strong><small>Applications and enquiries</small></span><span aria-hidden="true">›</span></Link></li>
      </ul>
      <section aria-labelledby="cm" className="ar-card">
        <h2 id="cm" className="ar-h2">Community moments (concept)</h2>
        <p>Attendee photos would go through moderation before anyone else sees them:</p>
        <ol className="ar-states">
          <li><strong>Submitted</strong> visible only to the poster</li>
          <li><strong>Approved</strong> by the Afro+ team, then public</li>
          <li><strong>Reported</strong> by attendees, hidden pending review</li>
          <li><strong>Removed</strong> with the poster notified</li>
        </ol>
        <p className="ar-muted">Reporting and removal aren&apos;t operational in this static demo.</p>
      </section>
    </div>
  );
}
