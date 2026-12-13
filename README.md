# Afro Plus concept demo

Concept demonstrations for `theafroplus.com` and `theafroplusfest.app`, for internal Afro Plus review.
Not an official Afro Plus site.

**Live:** https://theegreengenie.github.io/apfae_demo/

| Concept | Path | What it shows |
|---|---|---|
| Website — Evolution | `/website/evolution/` | Today's site cleaned up: unified nav, migrated guide + searchable FAQ, live event states |
| Website — Revamp | `/website/revamp/` | Logo entrance, campaign home, themed event pages, Accra II Miami art direction, archive |
| App — Evolution | `/app/evolution/` | Current app completed: event switcher, Now & Next, My Schedule, map + list, parking |
| App — Revamp | `/app/revamp/` | Multi-event hubs with pre-event / live / relive modes, timeline, itinerary sharing |

Every page has a **demo clock** (top bar, or `?at=2026-09-05T21:00:00-04:00` in the URL) that simulates
before / during / after an event without touching data.

## Develop

```sh
npm install
npm run dev            # http://localhost:3000
npm test               # unit tests: lifecycle, batches, dates, content migration, live-day logic
npm run typecheck && npm run lint
npm run build:pages    # static export to out/ under /apfae_demo
npm run check:links    # every internal link/asset in out/ resolves
BROWSER_CHANNEL=msedge npm run test:smoke   # browser smoke + axe accessibility (chrome in CI)
```

CI (`.github/workflows/pages.yml`) runs all of the above and deploys to GitHub Pages on push to `main`.

## Data

| Source | How it gets here | Refresh |
|---|---|---|
| Festival app public tables (events, sets, map, parking, updates) | `scripts/snapshot-festival-data.mjs` (read-only; staff IDs stripped) | Re-run with `SUPABASE_URL` + `SUPABASE_PUBLISHABLE_KEY` |
| Event artwork + artist photos | `scripts/fetch-snapshot-media.py` → `public/media/snapshot/` | Re-run after a snapshot |
| Current theafroplus.com copy | `scripts/scrape-wix-content.mjs` → `data/wix-content/` | Re-run |
| Owner corrections (e.g. Accra ticket link) | `src/lib/demo-data/overrides.ts` | Edit |

Rules: no secrets in this repo or the bundle; anything unconfirmed carries `dataStatus` and is labelled in the UI;
security findings about the live app are kept out of this public repo (`docs/private/`, git-ignored).

## Docs

- [PROJECT_PLAN.md](PROJECT_PLAN.md): plan and checklist
- [docs/decision-log.md](docs/decision-log.md): decisions and why
- [docs/current-site-issues.md](docs/current-site-issues.md): fixable issues found on the live sites
- [docs/asset-register.md](docs/asset-register.md): where each asset came from
