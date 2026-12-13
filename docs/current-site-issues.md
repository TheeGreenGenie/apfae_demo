# Current-site issues found during the demo build

Found while migrating content from `theafroplus.com` (Wix) and `theafroplusfest.app`, December 2026.
These are fixable on the live sites today, independent of the redesign.

## theafroplus.com

| # | Issue | Where | Impact |
|---|---|---|---|
| 1 | Vendor page is three unlabeled Google Forms that **require a Google sign-in** (HTTP 401 for the public) | `/vendor`, `/vendors` | Prospective vendors can't apply |
| 2 | "Join the team" Google Form says **no longer accepting responses** but is still linked | `/copy-of-about-1` | Dead end for volunteers/staff |
| 3 | **Contact addresses conflict** between pages: partnerships at `hello@` (Contact) vs `partnerships@` (FAQ); press at `pr@`, `media@` and `marketing@` | `/contact`, FAQ guide | Enquiries go to different inboxes |
| 4 | A second contact page shows template placeholders (`info@mysite.com`, `123-456-7890`) | `/contact-8` | Looks unfinished; lost enquiries |
| 5 | Desktop footer social icons link to **Wix's own** Facebook/X/Instagram/YouTube | All pages (desktop) | Sends fans to Wix |
| 6 | Mobile TikTok link is `tiktok.com/theafroplus` (missing `@`) and lands on TikTok's 404 page | All pages (mobile) | Broken social link |
| 7 | LinkedIn link `il.linkedin.com/theafroplus` doesn't resolve | Mobile footer | Broken social link |
| 8 | `/sitemap.xml` returns a 404 | — | Weaker search indexing |
| 9 | Festival guide is split across **five overlapping pages** (`/faqs`, `/copy-of-guide2`, `/copy-of-guide-page5`, `/team-3`, `/copy-of-travel`) with conflicting answers (e.g. 2025 "tickets ship by mail" vs 2026 "wristband pickup only") | Guide pages | Confusing; wrong answers |
| 10 | Temporary `copy-of-*` page slugs are live | Many routes | Unprofessional URLs, hard to share |
| 11 | Stale 2025 content remains live (RFK venue, "inaugural", 2025 sponsor call) | `/team-3`, `/afrosponsor`, `/afroplusfest` | Mixed-year information |
| 12 | Three of the four pillar headings are images, not text | `/the-4-pillars-of-afro` | Not readable by screen readers or search |

## theafroplusfest.app

| # | Issue | Impact |
|---|---|---|
| 13 | Accra II Miami's "Tickets & Details" button links to a Linktree (`accratotheworld.com`) rather than the Posh ticket page | Extra step before buying |
| 14 | The 2026 festival record still says `status: "live"` months after it ended | Anything reading that field shows the wrong state |
| 15 | Year-only events are stored as Jan 1 – Dec 31 spans | Date logic treats them as live all year |
| 16 | Three artist photos are broken at the source (storage returns HTTP 400) | Missing images |
| 17 | Map data looks partly like seed data: stages named "Afrobeats Stage"/"Carnival Stage" while set times use "Fan UP Unity Stage"; one map point sits at latitude/longitude 0,0 | Map and schedule disagree |
| 18 | Vendor directory table isn't publicly readable (HTTP 401) even though the app shows vendors | Vendor list must come from somewhere else; worth confirming how the app loads it |

Security-related observations are kept out of this public repository and shared with the team directly.
