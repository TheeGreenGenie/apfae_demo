import Link from "next/link";
import { concepts } from "@/lib/concepts";

/** Persistent, unobtrusive reviewer bar shown on every concept page. */
export function ConceptSwitcher({ current }: { current?: string }) {
  return (
    <nav className="switcher" aria-label="Concept switcher">
      <Link href="/">All concepts</Link>
      <ul>
        {concepts.map((c) => (
          <li key={c.href}>
            <Link href={c.href} aria-current={c.href === current ? "page" : undefined}>
              {c.title}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
