"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import type { NavGroup } from "@/lib/navigation";
import type { AfroEvent } from "@/lib/content-model/types";
import { getDisplayState } from "@/lib/content-model/lifecycle";
import { useDemoNow } from "@/lib/demo-clock";
import wordmark from "@/assets/afroplus-wordmark.webp";
import { ThemeToggle } from "./ThemeToggle";

interface Props {
  base: string;
  nav: NavGroup[];
  /** The festival drives the contextual CTA: updates sign-up before sales, tickets during sales. */
  fest?: AfroEvent;
  /** The revamp is dark-only, so it hides the light/dark toggle. */
  themeToggle?: boolean;
}

function useFestCta(fest?: AfroEvent) {
  const now = useDemoNow();
  if (!fest) return null;
  const cta = getDisplayState(fest, now).ticketCta;
  if (!cta) return null;
  const year = fest.title.match(/\d{4}/)?.[0] ?? "";
  const isSignup = cta.url === fest.tickets?.signupUrl;
  return { label: isSignup ? `Fest ${year} updates` : `Fest ${year} tickets`, href: cta.url, external: true };
}

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function SiteHeader({ base, nav, fest, themeToggle = true }: Props) {
  const cta = useFestCta(fest);
  const pathname = usePathname();
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [openSection, setOpenSection] = useState<string | null>(null);
  const navRef = useRef<HTMLElement>(null);
  const drawerRef = useRef<HTMLDivElement>(null);
  const burgerRef = useRef<HTMLButtonElement>(null);
  const idBase = useId();

  // Close everything on navigation. Adjusting state during render on a changed value is the
  // React-recommended alternative to an effect here.
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpenMenu(null);
    setDrawerOpen(false);
  }

  // Desktop dropdowns: Escape closes and returns focus; clicking outside closes.
  useEffect(() => {
    if (!openMenu) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      const btn = navRef.current?.querySelector<HTMLButtonElement>(`[data-menu="${openMenu}"]`);
      setOpenMenu(null);
      btn?.focus();
    };
    const onClick = (e: MouseEvent) => {
      if (!navRef.current?.contains(e.target as Node)) setOpenMenu(null);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onClick);
    };
  }, [openMenu]);

  const closeDrawer = useCallback(() => {
    setDrawerOpen(false);
    burgerRef.current?.focus();
  }, []);

  // Mobile drawer: modal behaviour, i.e. focus trap, Escape, background scroll lock, focus return.
  useEffect(() => {
    if (!drawerOpen) return;
    const drawer = drawerRef.current;
    drawer?.querySelector<HTMLElement>(FOCUSABLE)?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return closeDrawer();
      if (e.key !== "Tab" || !drawer) return;
      const items = [...drawer.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => el.offsetParent !== null);
      const first = items[0];
      const last = items[items.length - 1];
      if (!first || !last) return;
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [drawerOpen, closeDrawer]);

  const href = (path: string) => `${base}${path}`;
  const isCurrent = (path: string) => pathname === href(path) || pathname === href(path).replace(/\/$/, "");

  const ctaEl = cta ? (
    cta.external ? (
      <a className="evo-cta" href={cta.href} target="_blank" rel="noopener noreferrer">
        {cta.label}
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    ) : (
      <Link className="evo-cta" href={cta.href}>{cta.label}</Link>
    )
  ) : null;

  return (
    <>
    <header className="evo-header">
      <div className="evo-header-inner">
        <Link href={base} className="evo-logo" aria-label="Afro Plus home">
          <Image src={wordmark} alt="" priority sizes="140px" />
        </Link>

        <nav ref={navRef} className="evo-nav" aria-label="Main">
          <ul>
            {nav.map((g) => {
              if (!g.children) {
                return (
                  <li key={g.label}>
                    <Link href={href(g.path)} className="evo-top" aria-current={isCurrent(g.path) ? "page" : undefined}>
                      {g.label}
                    </Link>
                  </li>
                );
              }
              const panelId = `${idBase}-${g.label}`;
              const open = openMenu === g.label;
              return (
                <li key={g.label} className="evo-has-menu">
                  <button
                    type="button"
                    className="evo-top"
                    data-menu={g.label}
                    aria-expanded={open}
                    aria-controls={panelId}
                    onClick={() => setOpenMenu(open ? null : g.label)}
                  >
                    {g.label}
                    <svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12"><path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.8" /></svg>
                  </button>
                  <div id={panelId} className="evo-panel" hidden={!open}>
                    {g.children.map((col, i) => (
                      <div key={i} className="evo-panel-col">
                        {col.heading && <p className="evo-panel-heading">{col.heading}</p>}
                        <ul>
                          {col.links.map((l) => (
                            <li key={l.path + l.label}>
                              <Link href={href(l.path)} aria-current={isCurrent(l.path) ? "page" : undefined}>
                                <span>{l.label}</span>
                                {l.description && <small>{l.description}</small>}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="evo-actions">
          {themeToggle && <ThemeToggle />}
          <span className="evo-desktop-only">{ctaEl}</span>
          <button
            ref={burgerRef}
            type="button"
            className="evo-burger"
            aria-expanded={drawerOpen}
            aria-controls={`${idBase}-drawer`}
            onClick={() => setDrawerOpen(true)}
          >
            <svg aria-hidden="true" width="22" height="22" viewBox="0 0 22 22"><path d="M3 6h16M3 11h16M3 16h16" stroke="currentColor" strokeWidth="2" /></svg>
            <span className="sr-only">Open menu</span>
          </button>
        </div>
      </div>

    </header>

      {/* Rendered outside <header>: the header's backdrop-filter would otherwise become the
          containing block for this fixed overlay and clip it to the header's height. */}
      {drawerOpen && (
        <div className="evo-drawer-backdrop" onClick={closeDrawer}>
          <div
            ref={drawerRef}
            id={`${idBase}-drawer`}
            className="evo-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="evo-drawer-top">
              <Link href={base} className="evo-logo" aria-label="Afro Plus home">
                <Image src={wordmark} alt="" sizes="120px" />
              </Link>
              <button type="button" className="evo-close" onClick={closeDrawer}>
                <svg aria-hidden="true" width="22" height="22" viewBox="0 0 22 22"><path d="M5 5l12 12M17 5L5 17" stroke="currentColor" strokeWidth="2" /></svg>
                <span className="sr-only">Close menu</span>
              </button>
            </div>
            <ul className="evo-drawer-list">
              {nav.map((g) => {
                if (!g.children) {
                  return (
                    <li key={g.label}>
                      <Link href={href(g.path)} className="evo-drawer-item">{g.label}</Link>
                    </li>
                  );
                }
                const open = openSection === g.label;
                const sectionId = `${idBase}-m-${g.label}`;
                return (
                  <li key={g.label}>
                    <button
                      type="button"
                      className="evo-drawer-item"
                      aria-expanded={open}
                      aria-controls={sectionId}
                      onClick={() => setOpenSection(open ? null : g.label)}
                    >
                      {g.label}
                      <svg aria-hidden="true" width="14" height="14" viewBox="0 0 12 12" className={open ? "flip" : ""}><path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.8" /></svg>
                    </button>
                    <div id={sectionId} hidden={!open} className="evo-drawer-section">
                      {g.children.map((col, i) => (
                        <div key={i}>
                          {col.heading && <p className="evo-panel-heading">{col.heading}</p>}
                          <ul>
                            {col.links.map((l) => (
                              <li key={l.path + l.label}><Link href={href(l.path)}>{l.label}</Link></li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </li>
                );
              })}
            </ul>
            {ctaEl && <div className="evo-drawer-cta">{ctaEl}</div>}
          </div>
        </div>
      )}
    </>
  );
}
