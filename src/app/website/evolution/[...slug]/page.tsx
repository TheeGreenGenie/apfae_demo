import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { demoEvents } from "@/lib/demo-data/events";
import { legacySources } from "@/lib/content/site-copy";
import { allNavPaths } from "@/lib/navigation";
import { EVO_BASE } from "@/lib/site";
import { sitePage } from "@/components/site/SitePages";
import { EventDetail } from "@/components/site/EventDetail";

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
  return { title: eventFor(slug)?.title ?? sitePage(toPath(slug), EVO_BASE)?.title ?? "Afro Plus" };
}

export default async function Page({ params }: { params: Promise<{ slug: string[] }> }) {
  const { slug } = await params;
  const event = eventFor(slug);
  if (event) return <EventDetail event={event} base={EVO_BASE} />;

  const path = toPath(slug);
  const page = sitePage(path, EVO_BASE);
  if (!page) notFound();
  const sources = legacySources[path];

  return (
    <main className="evo-main evo-container evo-page">
      {path.startsWith("fest/") && path !== "fest/" && (
        <nav aria-label="Breadcrumb" className="evo-crumbs"><Link href={`${EVO_BASE}fest/`}>Afro+ Fest</Link> / {page.title}</nav>
      )}
      <h1>{page.title}</h1>
      {page.lead && <p className="lede">{page.lead}</p>}
      {page.edition && (
        <p className="evo-edition-note">
          From the <strong>Afro+ Fest 2026</strong> guide (Northwest Stadium). Afro+ Fest 2027 is in Washington, DC, September 3–6;
          venue details and policies will be updated when the team confirms them.
        </p>
      )}
      {page.body}
      {sources && (
        <aside className="evo-migration" aria-label="Migration notes for reviewers">
          <p><strong>Replaces these current-site pages:</strong></p>
          <ul>
            {sources.map((s) => (
              <li key={s}><a href={`https://www.theafroplus.com${s}`} target="_blank" rel="noopener noreferrer"><code>{s}</code></a></li>
            ))}
          </ul>
        </aside>
      )}
    </main>
  );
}
