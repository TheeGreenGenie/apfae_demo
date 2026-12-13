"use client";

import Link from "next/link";
import { useState } from "react";
import { Rail } from "@/components/site/Rail";

export interface HistItem {
  id: string; year: string; title: string; when: string; place?: string;
  kind: "fest" | "party"; href?: string; image?: string;
}

/** Event archive grouped by year, each year a horizontal album; filter by type. */
export function HistoryIndex({ items }: { items: HistItem[] }) {
  const [kind, setKind] = useState<"all" | "fest" | "party">("all");
  const shown = items.filter((i) => kind === "all" || i.kind === kind);
  const years = [...new Set(shown.map((i) => i.year))].sort((a, b) => Number(b) - Number(a));
  return (
    <div className="rev-history">
      <div className="rev-filter" role="group" aria-label="Show">
        {([["all", "Everything"], ["fest", "Afro+ Fest"], ["party", "Parties & concerts"]] as const).map(([k, l]) => (
          <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(k)}>{l}</button>
        ))}
      </div>
      {years.map((y) => (
        <Rail key={y} label={y}>
          {shown.filter((i) => i.year === y).map((i) => (
            <li key={i.id}>
              <article className="rev-album">
                {i.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={i.image} alt="" loading="lazy" />
                ) : (
                  <div className="rev-album-ph" aria-hidden="true">{i.title}</div>
                )}
                <div>
                  <p className="rev-album-when">{i.when}</p>
                  <h3>{i.href ? <Link href={i.href} className="evo-card-link">{i.title}</Link> : i.title}</h3>
                  {i.place && <p className="muted">{i.place}</p>}
                </div>
              </article>
            </li>
          ))}
        </Rail>
      ))}
    </div>
  );
}
