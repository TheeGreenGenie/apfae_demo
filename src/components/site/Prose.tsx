import type { Item, Section } from "@/lib/content/wix";

const linkify = (text: string) => {
  // Make bare emails and URLs in migrated copy clickable.
  const parts = text.split(/([\w.+-]+@[\w-]+\.[\w.]+|https?:\/\/\S+)/g);
  return parts.map((part, i) =>
    /@/.test(part) && !part.startsWith("http") ? <a key={i} href={`mailto:${part}`}>{part}</a>
      : part.startsWith("http") ? <a key={i} href={part} target="_blank" rel="noopener noreferrer">{part.replace(/^https?:\/\//, "")}</a>
      : part.split("\n").map((line, j, arr) => <span key={`${i}-${j}`}>{line}{j < arr.length - 1 && <br />}</span>),
  );
};

export function Items({ items }: { items: Item[] }) {
  return (
    <>
      {items.map((it, i) =>
        it.kind === "ul" ? (
          <ul key={i}>{it.items.map((x) => <li key={x}>{linkify(x)}</li>)}</ul>
        ) : it.kind === "h" ? (
          <h3 key={i}>{it.text}</h3>
        ) : (
          <p key={i}>{linkify(it.text)}</p>
        ),
      )}
    </>
  );
}

/** Renders migrated sections; long guides get an in-page table of contents. */
export function Sections({ sections, toc = true }: { sections: Section[]; toc?: boolean }) {
  const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const headed = sections.filter((s) => s.heading);
  return (
    <div className="evo-guide">
      {toc && headed.length > 3 && (
        <nav className="evo-toc" aria-label="On this page">
          <p className="evo-panel-heading">On this page</p>
          <ul>{headed.map((s) => <li key={s.heading}><a href={`#${slug(s.heading!)}`}>{s.heading}</a></li>)}</ul>
        </nav>
      )}
      <div className="evo-prose">
        {sections.map((s, i) => (
          <section key={i}>
            {s.heading && <h2 id={slug(s.heading)}>{s.heading}</h2>}
            <Items items={s.items} />
          </section>
        ))}
      </div>
    </div>
  );
}
