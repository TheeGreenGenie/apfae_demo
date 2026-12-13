# Decision log

| Date | Decision | Why | Status |
|---|---|---|---|
| 2026-12-12 | Single Next.js app instead of a monorepo | One GitHub Pages artifact per repo; separate apps would need nested basePaths and a merge step. `src/lib/*` folders keep the package boundaries. | Proposed; revisit for production |
| 2026-12-12 | Lifecycle split into visibility / override / sales / derived time phase | The original single chain mixed independent states (an event can be on sale *and* live). | Implemented in `src/lib/content-model/lifecycle.ts` |
| 2026-12-12 | Event times stored as ISO instants with offset; offset-less strings rejected | Avoid ambiguous comparisons; IANA timezone used only for display/date-only logic. | Implemented |
| 2026-12-12 | Demo reads local fixtures only, not live festival-app Supabase | Avoid sending reviewer traffic to production without permission; keep demo stable. | Implemented |
| 2026-12-12 | Concept pages served with `noindex` and a visible concept banner | Avoid being mistaken for or competing with the official site. | Implemented; revisit if the team wants indexing |
| 2026-12-12 | Pages basePath derived from repository name in CI | Repository name is not decided yet. | Implemented |
| — | Navigation structure | Requires the owner workshop (plan §7). | **Open** |
| — | Repository name / owner / visibility | Plan §22. Private-repo Pages needs a paid plan. | **Open** |
