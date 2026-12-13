import Link from "next/link";
import type { NavGroup } from "@/lib/navigation";
import { contact, publishedSocials } from "@/lib/brand/socials";
import { footerBlurb } from "@/lib/content/site-copy";

/** Full sitemap footer from the same nav config as the header, so the two cannot drift. */
export function SiteFooter({ base, nav }: { base: string; nav: NavGroup[] }) {
  return (
    <footer className="evo-footer">
      <div className="evo-footer-inner">
        <div className="evo-footer-brand">
          <p className="evo-footer-title">Afro Plus</p>
          <p>{footerBlurb}</p>
          <p><a href={`mailto:${contact.email}`}>{contact.email}</a></p>
          <a className="evo-cta evo-cta-gold" href={contact.mailingList} target="_blank" rel="noopener noreferrer">
            Join the mailing list<span className="sr-only"> (opens in a new tab)</span>
          </a>
          <ul className="evo-socials" aria-label="Afro Plus on social media">
            {publishedSocials.map((s) => (
              <li key={s.label}>
                <a href={s.url} target="_blank" rel="noopener noreferrer">
                  {s.label}<span className="sr-only"> {s.handle} (opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
        <nav aria-label="Footer" className="evo-footer-nav">
          {nav.map((g) => (
            <div key={g.label}>
              <p className="evo-footer-heading"><Link href={`${base}${g.path}`}>{g.label}</Link></p>
              {g.children && (
                <ul>
                  {g.children.flatMap((c) => c.links).filter((l) => l.path !== g.path).map((l) => (
                    <li key={l.path + l.label}><Link href={`${base}${l.path}`}>{l.label}</Link></li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </nav>
      </div>
      <div className="evo-footer-legal">
        <p>© {new Date().getFullYear()} Afro Plus. Concept demonstration.</p>
        <p>Created by Swipas International</p>
      </div>
    </footer>
  );
}
