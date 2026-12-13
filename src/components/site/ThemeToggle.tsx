"use client";

import { useSyncExternalStore } from "react";

type Theme = "light" | "dark";
const KEY = "afroplus-theme";

function current(): Theme {
  const set = document.documentElement.getAttribute("data-theme");
  if (set === "light" || set === "dark") return set;
  return matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}
function subscribe(cb: () => void) {
  const mq = matchMedia("(prefers-color-scheme: dark)");
  mq.addEventListener("change", cb);
  window.addEventListener("afroplus-theme", cb);
  return () => {
    mq.removeEventListener("change", cb);
    window.removeEventListener("afroplus-theme", cb);
  };
}

/** Follows the system theme until the visitor chooses; the choice persists (see theme-script.ts). */
export function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, current, () => null);
  if (!theme) return <span className="evo-theme-placeholder" aria-hidden="true" />;
  const next: Theme = theme === "dark" ? "light" : "dark";
  return (
    <button
      type="button"
      className="evo-icon-btn"
      onClick={() => {
        document.documentElement.setAttribute("data-theme", next);
        try {
          localStorage.setItem(KEY, next);
        } catch {
          /* storage unavailable: choice lasts for this page view */
        }
        window.dispatchEvent(new Event("afroplus-theme"));
      }}
    >
      {theme === "dark" ? (
        <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4.5" fill="currentColor" /><g stroke="currentColor" strokeWidth="2">{[0, 45, 90, 135, 180, 225, 270, 315].map((a) => <line key={a} x1="12" y1="2.5" x2="12" y2="5" transform={`rotate(${a} 12 12)`} />)}</g></svg>
      ) : (
        <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24"><path d="M20 14.5A8.5 8.5 0 019.5 4a8.5 8.5 0 1010.5 10.5z" fill="currentColor" /></svg>
      )}
      <span className="sr-only">Switch to {next} mode</span>
    </button>
  );
}
