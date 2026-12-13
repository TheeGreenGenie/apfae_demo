import Image from "next/image";
import Link from "next/link";
import festLogo from "@/assets/fest-dc-logo.webp";
import type { AfroEvent } from "@/lib/content-model/types";
import type { DisplayState } from "@/lib/content-model/lifecycle";
import { formatEventDate } from "@/lib/content-model/lifecycle";

export function EventCard({ event: e, state: s, base }: { event: AfroEvent; state: DisplayState; base: string }) {
  return (
    <article className="evo-card">
      {e.posterUrl ? (
        // External artwork from the festival app snapshot; copied into the build in a later pass.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={e.posterUrl} alt="" loading="lazy" className="evo-card-img" />
      ) : e.series === "Afro Plus Fest" ? (
        <div className="evo-card-img evo-card-img-fallback">
          <Image src={festLogo} alt="" sizes="300px" className="evo-card-logo" />
        </div>
      ) : (
        <div className="evo-card-img evo-card-img-fallback" aria-hidden="true">{e.title.slice(0, 1)}</div>
      )}
      <div className="evo-card-body">
        <p className="evo-card-date">{formatEventDate(e)}</p>
        <h3><Link href={`${base}events/${e.slug}/`} className="evo-card-link">{e.title}</Link></h3>
        {e.venue && <p className="muted">{e.venue.name}</p>}
        <p className="evo-badges">
          <span className="badge">{s.badge}</span>
          {e.dataStatus === "provisional" && <span className="badge badge-warn">Details pending</span>}
        </p>
      </div>
    </article>
  );
}
