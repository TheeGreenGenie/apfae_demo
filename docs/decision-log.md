# Decision log

| Date | Decision | Why | Status |
|---|---|---|---|
| 2026-12-12 | Single Next.js app instead of a monorepo | One GitHub Pages artifact per repo; separate apps would need nested basePaths and a merge step. `src/lib/*` folders keep the package boundaries. | Proposed; revisit for production |
| 2026-12-12 | Lifecycle split into visibility / override / sales / derived time phase | The original single chain mixed independent states (an event can be on sale *and* live). | Implemented in `src/lib/content-model/lifecycle.ts` |
| 2026-12-12 | Event times stored as ISO instants with offset; offset-less strings rejected | Avoid ambiguous comparisons; IANA timezone used only for display/date-only logic. | Implemented |
| 2026-12-12 | Demo reads a local snapshot of the festival app's public content (owner approved; owner knows the COO) | Real data without reviewer traffic hitting production; staff IDs stripped; no user/admin tables read. | Implemented: `scripts/snapshot-festival-data.mjs` |
| 2026-12-12 | Ticket batches modeled; `Sold out` kept | Afro Plus releases tickets in batches; "batch sold out" must not read as a final sell-out. | Implemented |
| 2026-12-12 | Demo is internal-only, non-commercial | Publicly found assets OK for the demo; rights clearance before any public release. | Owner direction |
| 2026-12-12 | Redirects / site consolidation deferred | Team to decide whether to keep both sites or consolidate. | Deferred |
| 2026-12-12 | Build-time image processing for demo only | Production needs a real image pipeline chosen with hosting. | Documented |
| 2026-12-12 | Concept pages served with `noindex` and a visible concept banner | Avoid being mistaken for or competing with the official site. | Implemented; revisit if the team wants indexing |
| 2026-12-12 | Pages basePath derived from repository name in CI | Repository name is not decided yet. | Implemented |
| — | Navigation structure | Requires the owner workshop (plan §7). | **Open** |
| — | Repository name / owner | Plan §22. Visibility decided: public. | **Open** |
| 2026-12-13 | Demo clock (`?at=` or selector) instead of fixture-only dates | Reviewers can see before/live/after on real data without changing anything. | Implemented |
| 2026-12-13 | Website Revamp reuses Evolution's content system with a new skin | One copy of migrated content; revamp effort goes into home, events, archive and art direction. | Implemented |
| 2026-12-13 | Attendee "moments" photos not copied into the repo | They are private individuals' uploads; the repo is public. | Implemented |
| 2026-12-13 | Date strings built from Intl parts, not whole-string Intl output | Node and browser ICU differ (spacing, narrow no-break spaces), which broke hydration. | Implemented |
| 2026-12-13 | Post-build flattening of Next 16 segment prefetch files | Static export writes nested folders the client requests as flat names; avoids 404s on Pages. | Implemented; remove when Next fixes it |
| 2026-12-13 | CI gates: typecheck, lint, unit tests, link check, browser smoke + axe | Catch broken links, overflow and accessibility regressions before deploy. | Implemented |
