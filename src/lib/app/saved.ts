"use client";

import { useCallback, useSyncExternalStore } from "react";

/**
 * Saved sets/events kept on the device (no login needed for the demo). Safe when storage is
 * unavailable: saving then lasts only for the current page view.
 */
const KEY = "afroplus-saved";
const EVENT = "afroplus-saved-change";
let memory: string[] = [];
let cached: { raw: string | null; ids: string[] } = { raw: null, ids: [] };

function read(): string[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw !== cached.raw) cached = { raw, ids: raw ? (JSON.parse(raw) as string[]) : [] };
    return cached.ids;
  } catch {
    return memory;
  }
}
function write(ids: string[]) {
  memory = ids;
  try {
    localStorage.setItem(KEY, JSON.stringify(ids));
  } catch {
    /* storage unavailable */
  }
  window.dispatchEvent(new Event(EVENT));
}
function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}
const EMPTY: string[] = [];

export function useSaved() {
  const ids = useSyncExternalStore(subscribe, read, () => EMPTY);
  const toggle = useCallback((id: string) => {
    const cur = read();
    write(cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]);
  }, []);
  const replace = useCallback((next: string[]) => write([...new Set(next)]), []);
  return { ids, has: (id: string) => ids.includes(id), toggle, replace };
}
