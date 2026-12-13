import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { demoEvents } from "@/lib/demo-data/events";
import { allNavPaths } from "@/lib/navigation";
import { REV_BASE } from "@/lib/site";
import { formatEventDate } from "@/lib/content-model/lifecycle";
import { sitePage } from "@/components/site/SitePages";
import { RevampEvent } from "@/components/revamp/RevampEvent";
import { HistoryIndex, type HistItem } from "@/components/revamp/HistoryIndex";
import poster2025 from "@/assets/fest-2025-lineup.webp";
import poster2026 from "@/assets/fest-2026-lineup.webp";

export const dynamicParams = false;

const toPath = (slug: string[]) => `${slug.join("/")}/`;
const eventFor = (slug: string[]) =>
  slug[0] === "events" && slug.length === 2 ? demoEvents.find((e) => e.slug === slug[1]) : undefined;

export function generateStaticParams() {
  const paths = new Set([...allNavPaths(), ...demoEvents.map((e) => `events/${e.slug}/`)]);
  return [...paths].map((p) => ({ slug: p.replace(/\/$/, "").split("/") }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string[] }> }): Promise<Metadata> {
  const { slug } = await params;
  return { title: eventFor(slug)?.title ?? (toPath(slug) === "events/history/" ? "Archive" : sitePage(toPath(slug), REV_BASE)?.title) ?? "Afro Plus" };
}

function historyItems(): HistItem[] {
  const now = new Date();
  const past = demoEvents.filter((e) => e.schedule && Date.parse(e.schedule.end) < now.getTime());
  return [
    ...past.map((e) => ({
      id: e.id, year: e.schedule!.start.slice(0, 4), title: e.title, when: formatEventDate(e), place: e.venue?.name,
      kind: (e.series === "Afro Plus Fest" ? "fest" : "party") as HistItem["kind"], href: `${REV_BASE}events/${e.slug}/`,
      image: e.posterUrl ?? (e.series === "Afro Plus Fest" ? poster2026.src : undefined),
    })),
    { id: "fest-2025", year: "2025", title: "Afro+ Fest 2025", when: "August 31, 2025", place: "RFK Festival Grounds, Washington, DC", kind: "fest", image: poster2025.src },
    { id: "lagos-2023", year: "2023", title: "Lagos Island DC", when: "September 30, 2023", place: "Washington, DC", kind: "party" },
    { id: "bsb-2023", year: "2023", title: "Black Stars Brunch", when: "March 10, 2023", place: "Washington, DC", kind: "party" },
  ];
}

export default async function Page({ params }: { params: Promise<{ slug: string[] }> }) {
  const { slug } = await params;
  const event = eventFor(slug);
  if (event) return <RevampEvent event={event} base={REV_BASE} />;

  const path = toPath(slug);
  if (path === "events/history/") {
    return (
      <main className="evo-main evo-container evo-page">
        <h1>The archive</h1>
        <p className="lede">Nearly a decade of Afro+ nights, festivals and community. Grouped by year; swipe or use the arrows.</p>
        <HistoryIndex items={historyItems()} />
      </main>
    );
  }
  const page = sitePage(path, REV_BASE);
  if (!page) notFound();
  return (
    <main className="evo-main evo-container evo-page">
      {path.startsWith("fest/") && path !== "fest/" && (
        <nav aria-label="Breadcrumb" className="evo-crumbs"><Link href={`${REV_BASE}fest/`}>Afro+ Fest</Link> / {page.title}</nav>
      )}
      <h1>{page.title}</h1>
      {page.lead && <p className="lede">{page.lead}</p>}
      {page.edition && (
        <p className="evo-edition-note">
          From the <strong>Afro+ Fest 2026</strong> guide. Afro+ Fest 2027 is in Washington, DC, September 3–6; details update when confirmed.
        </p>
      )}
      {page.body}
    </main>
  );
}
