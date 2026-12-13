"use client";

import { useSyncExternalStore } from "react";

/**
 * Reviewer "demo clock": lets anyone preview how the sites behave before, during and after an
 * event without touching data. Source of truth: `?at=<ISO>` in the URL, else a saved choice,
 * else real time. During static rendering and hydration the build time is used, so server and
 * client markup match; the chosen time applies immediately after hydration.
 */

const KEY = "afroplus-demo-now";
const EVENT = "afroplus-demo-clock";
export const BUILD_TIME = process.env.NEXT_PUBLIC_BUILD_TIME ?? "2026-12-12T00:00:00Z";

export interface ClockPreset { label: string; at: string | null; group?: string }

export const CLOCK_PRESETS: ClockPreset[] = [
  { label: "Real time (today)", at: null },
  { label: "Fest 2026 · Saturday 9 PM (live)", at: "2026-09-05T21:00:00-04:00", group: "Afro+ Fest 2026" },
  { label: "Fest 2026 · Sunday 7 PM (live)", at: "2026-09-06T19:00:00-04:00", group: "Afro+ Fest 2026" },
  { label: "Accra II Miami weekend (live)", at: "2027-03-05T22:00:00-05:00", group: "2027" },
  { label: "Summer 2027 (pre-festival)", at: "2027-07-15T12:00:00-04:00", group: "2027" },
  { label: "Fest 2027 · Saturday (live)", at: "2027-09-04T20:00:00-04:00", group: "2027" },
  { label: "After Fest 2027 (archive)", at: "2027-10-15T12:00:00-04:00", group: "2027" },
];

function read(): string | null {
  try {
    const q = new URLSearchParams(window.location.search).get("at");
    if (q && !Number.isNaN(Date.parse(q))) return new Date(q).toISOString();
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

let realNow = new Date().toISOString();
function snapshot(): string {
  return read() ?? realNow;
}
function subscribe(cb: () => void) {
  // Real time advances every 30 s so "starting soon"/"live" labels stay correct on an open page.
  const id = window.setInterval(() => {
    realNow = new Date().toISOString();
    cb();
  }, 30_000);
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  window.addEventListener("popstate", cb);
  return () => {
    window.clearInterval(id);
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
    window.removeEventListener("popstate", cb);
  };
}

/** Current (or simulated) time. Returns the build time during server render and hydration. */
export function useDemoNow(): Date {
  const iso = useSyncExternalStore(subscribe, snapshot, () => BUILD_TIME);
  return new Date(iso);
}

/** Whether a simulated time is active (for showing a "simulated" label). */
export function useIsSimulated(): boolean {
  return useSyncExternalStore(subscribe, () => read() !== null, () => false);
}

export function setDemoNow(at: string | null) {
  try {
    if (at) localStorage.setItem(KEY, new Date(at).toISOString());
    else localStorage.removeItem(KEY);
    const url = new URL(window.location.href);
    url.searchParams.delete("at");
    window.history.replaceState(null, "", url);
  } catch {
    /* storage unavailable: the URL parameter still works */
  }
  realNow = new Date().toISOString();
  window.dispatchEvent(new Event(EVENT));
}
