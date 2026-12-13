"use client";

import { useCallback, useSyncExternalStore } from "react";

const URL_EVENT = "afroplus-url-change";
const subUrl = (cb: () => void) => {
  window.addEventListener(URL_EVENT, cb);
  window.addEventListener("popstate", cb);
  return () => {
    window.removeEventListener(URL_EVENT, cb);
    window.removeEventListener("popstate", cb);
  };
};

/** State mirrored in the query string, so every tab/event/filter has a shareable direct URL. */
export function useQueryState(key: string, fallback: string): [string, (v: string) => void] {
  const value = useSyncExternalStore(
    subUrl,
    () => new URLSearchParams(window.location.search).get(key) ?? fallback,
    () => fallback,
  );
  const set = useCallback(
    (v: string) => {
      const url = new URL(window.location.href);
      if (v === fallback) url.searchParams.delete(key);
      else url.searchParams.set(key, v);
      window.history.replaceState(null, "", url);
      window.dispatchEvent(new Event(URL_EVENT));
    },
    [key, fallback],
  );
  return [value, set];
}

const subOnline = (cb: () => void) => {
  window.addEventListener("online", cb);
  window.addEventListener("offline", cb);
  return () => {
    window.removeEventListener("online", cb);
    window.removeEventListener("offline", cb);
  };
};
export function useOnline(): boolean {
  return useSyncExternalStore(subOnline, () => navigator.onLine, () => true);
}
