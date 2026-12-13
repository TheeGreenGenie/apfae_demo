"use client";

import { useId, useState } from "react";
import type { FaqGroup } from "@/lib/content/wix";
import { Items } from "./Prose";

/** Consolidated FAQ: searchable, grouped, native <details> so it works without JavaScript too. */
export function FaqList({ groups }: { groups: FaqGroup[] }) {
  const [q, setQ] = useState("");
  const id = useId();
  const needle = q.trim().toLowerCase();
  const match = (text: string) => !needle || text.toLowerCase().includes(needle);
  const filtered = groups
    .map((g) => ({ ...g, entries: g.entries.filter((e) => match(e.q) || match(JSON.stringify(e.a))) }))
    .filter((g) => g.entries.length);
  const count = filtered.reduce((n, g) => n + g.entries.length, 0);

  return (
    <div className="evo-faq">
      <div className="evo-faq-search">
        <label htmlFor={id}>Search the FAQ</label>
        <input id={id} type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Try “parking”, “ID”, or “wristband”" />
        <p className="muted" role="status">{needle ? `${count} matching question${count === 1 ? "" : "s"}` : `${count} questions`}</p>
      </div>
      {filtered.map((g) => (
        <section key={g.category}>
          <h2>{g.category}</h2>
          {g.entries.map((e) => (
            <details key={e.q} open={!!needle}>
              <summary>{e.q}</summary>
              <div className="evo-faq-a"><Items items={e.a} /></div>
            </details>
          ))}
        </section>
      ))}
    </div>
  );
}
