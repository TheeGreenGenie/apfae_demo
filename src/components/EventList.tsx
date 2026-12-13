import type { AfroEvent } from "@/lib/content-model/types";
import type { DisplayState } from "@/lib/content-model/lifecycle";
import { formatEventDate } from "@/lib/content-model/lifecycle";

const STATUS_LABEL: Record<AfroEvent["dataStatus"], string | null> = {
  confirmed: null,
  provisional: "Details pending",
  concept: "Concept",
  placeholder: "Placeholder",
};

export function EventList({ items }: { items: { event: AfroEvent; state: DisplayState }[] }) {
  return (
    <ul className="events">
      {items.map(({ event: e, state: s }) => {
        const label = STATUS_LABEL[e.dataStatus];
        return (
          <li key={e.id} className="event">
            <div>
              <strong>{e.title}</strong> <span className="badge">{s.badge}</span>{" "}
              {label && <span className="badge badge-warn">{label}</span>}
              {(e.visibility === "draft" || e.visibility === "preview") && (
                <span className="badge badge-warn">{e.visibility}</span>
              )}
            </div>
            <div className="muted">
              {formatEventDate(e)}
              {e.venue ? ` · ${e.venue.name}` : ""}
            </div>
            {s.ticketCta && (
              <a href={s.ticketCta.url} rel="noopener noreferrer" target="_blank">
                {s.ticketCta.label}
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            )}
          </li>
        );
      })}
    </ul>
  );
}
