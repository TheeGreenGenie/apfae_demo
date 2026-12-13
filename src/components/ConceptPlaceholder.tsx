import { ConceptSwitcher } from "./ConceptSwitcher";
import { concepts } from "@/lib/concepts";
import { DemoFooter } from "./DemoFooter";

export function ConceptPlaceholder({ href }: { href: (typeof concepts)[number]["href"] }) {
  const c = concepts.find((x) => x.href === href)!;
  return (
    <>
      <ConceptSwitcher current={href} />
      <main className="container">
        <p className="eyebrow">{c.property} · Concept</p>
        <h1>{c.title}</h1>
        <p>{c.blurb}</p>
        <p className="notice">Foundation build: this concept is scaffolded but not yet designed (plan Phase 2–3).</p>
      </main>
      <DemoFooter />
    </>
  );
}
