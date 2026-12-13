import { demoEvents } from "@/lib/demo-data/events";
import { getDisplayState, sortEvents } from "@/lib/content-model/lifecycle";

export const EVO_BASE = "/website/evolution/";

/** Build-time "now". A reviewer demo clock will replace this (plan §5). */
export const buildNow = () => new Date();

export const FEST_SLUG = "afro-plus-fest-2027";
export const festEvent = () => demoEvents.find((e) => e.slug === FEST_SLUG);

/** Contextual header CTA: tickets when on sale, sign-up before then, nothing if neither applies. */
export function festCta(now: Date) {
  const fest = festEvent();
  if (!fest) return null;
  const cta = getDisplayState(fest, now).ticketCta;
  if (!cta) return null;
  const year = fest.title.match(/\d{4}/)?.[0] ?? "";
  const isSignup = cta.url === fest.tickets?.signupUrl;
  return { label: isSignup ? `Fest ${year} updates` : `Fest ${year} tickets`, href: cta.url, external: true };
}

export function currentEvents(now: Date) {
  return sortEvents(demoEvents, now).filter((x) => x.state.listing === "current");
}
export function pastEvents(now: Date) {
  return sortEvents(demoEvents, now).filter((x) => x.state.listing === "past");
}
