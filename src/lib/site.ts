import { demoEvents } from "@/lib/demo-data/events";

export const EVO_BASE = "/website/evolution/";
export const REV_BASE = "/website/revamp/";

export const FEST_SLUG = "afro-plus-fest-2027";
export const festEvent = () => demoEvents.find((e) => e.slug === FEST_SLUG);
export const eventBySlug = (slug: string) => demoEvents.find((e) => e.slug === slug);
