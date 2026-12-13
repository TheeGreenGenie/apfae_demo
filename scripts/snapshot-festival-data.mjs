/**
 * One-off, read-only snapshot of the festival app's PUBLIC content tables into local fixtures.
 * Approved by the project owner (2026-12-12). Uses only the publishable key that the live
 * app already ships to every browser. Never reads user, staff, admin, audit, submission,
 * or analytics tables. Review output for personal data before committing.
 *
 *   SUPABASE_URL=https://<ref>.supabase.co SUPABASE_PUBLISHABLE_KEY=sb_publishable_... \
 *     node scripts/snapshot-festival-data.mjs
 */
import { mkdir, writeFile } from "node:fs/promises";

const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_PUBLISHABLE_KEY;
if (!url || !key) {
  console.error("Set SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY.");
  process.exit(1);
}

export const PUBLIC_TABLES = [
  "events", "afro_events", "event_branding", "event_homepage_config", "event_hero_variants",
  "artists", "vendors", "sponsors", "organizations",
  "festival_updates", "alerts",
  "festival_map_locations", "festival_districts", "event_zones", "event_maps", "activation_locations",
  "parking_lots", "parking_settings",
  "afro_hub_sections", "media_assets", "moments_public",
  "app_settings", "feature_states",
];

// Staff/user account IDs are not content; drop them so they never enter the repo.
const REDACT = new Set(["created_by", "updated_by", "deleted_by", "assigned_to", "user_id", "owner_id", "author_id"]);
const redact = (row) => Object.fromEntries(Object.entries(row).filter(([k]) => !REDACT.has(k)));

const outDir = new URL("../data/festival-snapshot/", import.meta.url);
await mkdir(outDir, { recursive: true });
const summary = { takenAt: new Date().toISOString(), source: new URL(url).host, tables: {} };

for (const table of PUBLIC_TABLES) {
  const res = await fetch(`${url}/rest/v1/${table}?select=*&limit=2000`, {
    headers: { apikey: key, Authorization: `Bearer ${key}`, Accept: "application/json" },
  });
  if (!res.ok) {
    summary.tables[table] = { status: res.status };
    console.log(`${table.padEnd(26)} HTTP ${res.status}`);
    continue;
  }
  const rows = (await res.json()).map(redact);
  summary.tables[table] = { status: res.status, rows: rows.length, columns: rows[0] ? Object.keys(rows[0]) : [] };
  await writeFile(new URL(`${table}.json`, outDir), JSON.stringify(rows, null, 2) + "\n");
  console.log(`${table.padEnd(26)} ${rows.length} rows`);
}
await writeFile(new URL("_summary.json", outDir), JSON.stringify(summary, null, 2) + "\n");
