# Afro Plus Digital Ecosystem — Demo and Migration Plan

> Status: preliminary plan for discussion  
> Prepared: December 12, 2026  
> Scope: `theafroplus.com` and `theafroplusfest.app`  
> Planning owner: Swipas International, in collaboration with the Afro Plus team
> Audience: **internal only.** The demo is seen by Afro Plus members and leadership, is not a public release, and has no commercial use (owner direction, 2026-12-12).

## How to use this plan

- [ ] Review every item marked **Decision required** before implementation reaches that section.
- [ ] Check completed work with `[x]` and leave incomplete work as `[ ]`.
- [ ] Add names and dates beside approval checkpoints.
- [ ] Treat unpublished event information and credentials as private even when the demo repository is public.
- [ ] Keep the live Wix site and existing festival app unchanged until a separately approved production migration.

## 1. Confirmed direction

- [x] Produce demonstrations for both Afro Plus properties.
- [x] Produce an evolutionary/cleaned-up concept and a full-revamp concept for each property.
- [x] Use the real Afro Plus identity and public media where appropriate.
- [x] Allow carefully labeled 2027 concept material where it improves the demonstration.
- [x] Design the festival application to support all Afro Plus events, not only Afro Plus Fest.
- [x] Treat the existing festival application's data/backend as the preferred future source of truth, pending repository review.
- [x] Assume the official team can eventually provide access to the festival-app repository.
- [x] Assume the official team has Posh organizer and API access.
- [x] Make the demonstration deployable through GitHub Pages for easy sharing.
- [x] Favor client-side functionality for the demonstration.
- [x] Postpone the final Wix-versus-custom-production decision until after the demo is reviewed.
- [x] Make navigation grouping decisions jointly with the project owner before final implementation.

### Four required demo experiences

- [x] `Website — Evolution`: a cleaner, more usable version of the current `.com` experience.
- [x] `Website — Revamp`: a new, immersive brand and events experience.
- [x] `App — Evolution`: a more complete and polished version of the current `.app` experience.
- [x] `App — Revamp`: a deeper multi-event product with discovery, live, and archive modes.

## 2. Preliminary audit findings

> Full list of fixable current-site issues found during the build: `docs/current-site-issues.md`.

### `theafroplus.com`

- [x] Confirmed as a Wix Website Builder site.
- [x] Confirmed Wix DNS and Wix delivery infrastructure, with Cloudflare involved in serving the `www` response.
- [x] Confirmed Google Workspace-style mail routing.
- [x] Confirmed that the local project directory initially contained no code or Git repository.
- [x] Recovered more than 50 Wix static routes from public routing metadata.
- [x] Confirmed that important routes are hidden, weakly linked, duplicated, or named with temporary `copy-of-*` slugs.
- [x] Confirmed that the advertised `/sitemap.xml` currently returns a Wix 404 page.
- [x] Confirmed inconsistent desktop and mobile navigation.
- [x] Confirmed desktop footer social icons pointing to Wix accounts instead of Afro Plus accounts.
- [x] Confirmed placeholder contact values on some forms, including `info@mysite.com`-style data.
- [x] Confirmed stale 2024, 2025, and 2026 event/ticket/vendor/travel content.
- [x] Confirmed multiple routes that return HTTP 200 while displaying a 404 page.
- [x] Confirmed that extensive FAQ and festival-guide content exists but is difficult to discover.

### `theafroplusfest.app`

- [x] Confirmed a React/Vite-style frontend with Lovable-related infrastructure indicators.
- [x] Confirmed a Supabase-backed public data layer.
- [x] Confirmed PWA/installable-app metadata.
- [x] Confirmed public data for artists, vendors, map locations, districts, parking, updates, and event configuration.
- [x] Confirmed that route names in the compiled bundle imply a much larger intended product than the visible public feature set.
- [x] Confirmed incomplete or unavailable public paths such as `/history`, `/lineup`, and `/preview`.
- [x] Confirmed working public areas including events, schedule, map, vendors, marketplace, information, community, moments, and the 2026 archive.
- [x] Confirmed that attractive presentation and media currently exceed the apparent depth of completed user-facing workflows.
- [ ] Re-audit architecture, code quality, database schema, authentication, authorization, and deployment after repository access is granted.

## 3. Hosting and framework strategy

### Demonstration architecture

- [x] ~~Use a TypeScript monorepo.~~ **Revised (review, 2026-12-12):** use a single TypeScript Next.js app. GitHub Pages serves one artifact per repository, so three separate apps would need nested `basePath`s plus a custom merge step for one shareable URL, which adds build risk without benefit for a demo. The four concepts live as route groups (`/website/evolution/`, `/website/revamp/`, `/app/evolution/`, `/app/revamp/`), and the proposed packages become folders under `src/lib/`. Split into a monorepo only if production work later needs separately deployed apps.
- [x] Use Next.js with static export (`output: 'export'`) or document a switch to Vite if static-export constraints become counterproductive.
- [x] Set `images.unoptimized: true` (required for static export) and process images at build time instead.
  - **Official release:** build-time image processing is a demo shortcut. Production must use a real image pipeline (on-demand resizing/CDN, responsive `srcset`, AVIF/WebP negotiation), chosen with the hosting decision (owner direction, 2026-12-12).
- [x] Prevent a light/dark flash on load with an inline pre-hydration theme script. (A statically built page is generated before anyone's saved preference is known, so without this a visitor who chose dark mode would see a brief white flash before it switches. See `src/lib/theme-script.ts`.)
- [ ] Scope any service worker/PWA manifest to the GitHub Pages `basePath`, not `/`.
- [x] Avoid Next.js server actions, runtime route handlers, cookies, middleware, ISR, server redirects, and server-only image optimization in the GitHub Pages build.
- [x] Perform demo data loading from local typed fixtures.
- [x] **Snapshot the festival app's public content (approved by the owner, 2026-12-12).** `scripts/snapshot-festival-data.mjs` reads 23 public content tables (events, artists, map, parking, updates, branding, and similar) read-only into `data/festival-snapshot/`, removes staff account IDs, and never touches user, staff, admin, audit, submission, or analytics tables. The demo reads the snapshot, so reviewers' traffic never hits production. Re-run the script to refresh.
- [ ] Fix, in the new application, the exposure issues found while snapshotting: see the private security notes (`docs/private/`, intentionally not committed; shared with the team directly).
- [x] Configure `basePath` and asset paths for a GitHub project-page URL.
- [x] Use trailing-slash-compatible routes so GitHub Pages resolves nested pages reliably.
- [x] Add a generated `404.html` fallback appropriate to the chosen route strategy.
- [x] Add a GitHub Actions workflow that builds, tests, and deploys the static artifacts.
- [x] Add a manual workflow trigger so a demo can be redeployed on demand.
- [ ] Never place Posh secrets, Supabase service-role keys, Wix admin keys, or unpublished content in a public repository or browser bundle.

### Proposed repository shape

```text
/
├─ src/
│  ├─ app/
│  │  ├─ page.tsx            # showcase landing/chooser (one shareable URL)
│  │  ├─ website/evolution/  # .com evolution
│  │  ├─ website/revamp/     # .com revamp
│  │  ├─ app/evolution/      # .app evolution
│  │  └─ app/revamp/         # .app revamp
│  ├─ components/            # shared accessible primitives
│  └─ lib/
│     ├─ brand/              # tokens, logo treatments, typography
│     ├─ content-model/      # shared event, artist, venue, media types + lifecycle logic
│     ├─ demo-data/          # public/demo-safe fixtures
│     └─ analytics/          # consent-aware event interface (no-op in demo)
├─ public/
├─ docs/
│  ├─ content-inventory.md
│  ├─ redirect-map.md
│  ├─ asset-register.md
│  └─ decision-log.md
└─ .github/workflows/pages.yml
```

### GitHub Pages presentation

- [x] Provide a single shareable landing page explaining that the work is a concept demonstration.
- [x] Provide four obvious entry cards: Website Evolution, Website Revamp, App Evolution, and App Revamp.
- [x] Support direct URLs for each concept.
- [x] Add a persistent but unobtrusive concept switcher for reviewers.
- [x] Add a viewport switcher or clear QR code for reviewing the app concept on a phone.
- [x] Ensure every direct route survives refresh on GitHub Pages.
- [x] Include a build timestamp and demo-data label.
- [x] Make unpublished 2027 material visibly marked `Concept`, `Draft`, or `Coming Soon`.

### Wix feasibility and later decision

- [x] Documented that a traditional Wix Editor page does not directly run a Next.js server.
- [x] Documented that a full-site iframe/embed is possible but has responsiveness, accessibility, navigation, SEO, and integration limitations.
- [x] Documented that Wix now offers Wix-managed and self-managed headless approaches for custom frontends.
- [ ] With Wix owner/co-owner access, determine whether this account can replace the editor frontend through Wix-managed headless hosting without a new material hosting expense.
- [ ] Confirm whether Next.js is accepted by the account's Wix-managed headless workflow; Wix states that not every framework is supported.
- [ ] Compare three production paths after demo approval:
  - [ ] Rebuild selected improvements in Wix/Velo.
  - [ ] Replace the Wix frontend using Wix-managed headless hosting.
  - [ ] Move the frontend to an external static/Node host while retaining or replacing Wix services.
- [ ] Present cost, maintenance, SEO, editor experience, performance, and migration risks for each path.
- [ ] Do not recommend embedding the complete production experience in a Wix iframe except as a temporary preview.

## 4. Brand and asset acquisition

### Public/demo-safe collection

> **Owner direction (2026-12-12):** the demo is internal-only and non-commercial, so any publicly findable Afro Plus material (including search results) is acceptable **for the demo**. The rights checks below apply before any public or production release. Provided assets are tracked in `docs/asset-register.md`.

- [ ] Inventory official logos, submarks, colors, posters, banners, and approved social handles from both sites.
- [ ] Inventory public event imagery from official Afro Plus accounts.
- [ ] Inventory publicly available Accra II Miami/Chaleboyz promotional material.
- [ ] Record the source URL, owner, event, date, resolution, and intended use for every asset.
- [ ] Prefer official press kits, team-provided originals, and licensed artist photography over search-engine thumbnails.
- [x] ~~Use Google/Image Search for discovery only.~~ Demo: publicly found assets are acceptable (internal use). **Before public release:** replace or clear every asset; being publicly visible does not make an image free to use.
- [ ] Before public release: use team-supplied originals or placeholders where usage rights cannot be established.
- [x] Copy used images into the build rather than hotlinking (event artwork is currently hotlinked from the festival app).

### Assets to request from the team

- [ ] Primary Afro Plus logo in SVG, AI, EPS, or transparent high-resolution PNG. (Demo uses a cleaned-up JPEG; see `docs/asset-register.md`.)
- [x] Brand colours (owner, 2026-12-12): **purple, gold and blue** as on the flyers, with supporting colours and gradients for character. Sampled values are in `src/app/globals.css` (`--ap-*` and `--grad-*` tokens): purple `#8212BD`, night `#250D3E`, gold `#F4D90A`, blue `#2A8EE6`, sky `#55B8DC`, and logo plum `#740868` as a supporting colour.
- [ ] Festival and sub-brand marks.
- [ ] Brand guide, approved colors, typography, and spacing rules, if available.
- [ ] Original 2023–2026 event galleries and recap videos.
- [ ] Approved artist headshots and performer logos.
- [ ] Accra II Miami posters, banners, performer list, venue, dates, and official copy.
- [ ] Approved GTA-inspired creative assets that do not copy protected Rockstar artwork or logos.
- [ ] 2027 teaser material approved for the demo.
- [ ] Sponsor and partner logos with usage guidance.
- [ ] Current official social, email, ticket, vendor, table, travel, and contact links.
- [ ] Footer credit wording approval: `Created by Swipas International`.

### Asset-processing standards

- [ ] Convert photography to responsive AVIF/WebP with JPEG fallback when needed.
- [ ] Preserve originals outside the deployed bundle.
- [ ] Define focal points for responsive crops.
- [ ] Write useful alt text rather than repeating filenames.
- [ ] Avoid text baked into images when equivalent HTML text can be used.
- [ ] Add reduced-motion alternatives for video and animation.
- [ ] Establish maximum page-weight targets before adding hero video.

## 5. Shared content model

### Event entity

- [ ] Define a stable event ID independent of its URL slug.
- [ ] Include title, short title, slug, summary, full description, and status.
- [ ] Include timezone-aware start and end timestamps.
- [ ] Include doors time, age restriction, recurrence/series, and cancellation/postponement state.
- [ ] Include venue name, full address, coordinates, map links, parking, transit, and accessibility details.
- [ ] Include poster, desktop banner, mobile banner, gallery, video, and optional pattern/theme assets.
- [ ] Include performers, hosts, DJs, stages, set times, and ordering.
- [ ] Include ticket provider, ticket URL, display price, sale state, and table/reservation URL.
- [x] Support **ticket batches** (Early Bird, Batch 1, Batch 2…), because Afro Plus releases tickets in batches. The display distinguishes `On sale · Batch 1`, `Batch 1 sold out · Batch 2 releases <date>` (with a Notify-me action), and a final `Sold out`. A plain `sold-out` sales state remains for events without batch detail. Batch names are free text set per event (e.g. "Tier 1 – Early Access", "VIP Table Drop"). In production, batch state should come from Posh.
- [ ] Include Posh event ID and an optional public attendance/RSVP count.
- [ ] Include sponsors, collaborators, related events, and contact information.
- [ ] Include SEO title, description, sharing image, canonical URL, and structured-data fields.
- [ ] Include theme tokens: palette, typography override, textures, motifs, and motion preset.
- [ ] Include visibility flags for draft, preview, published, unlisted, and archived.

### Event lifecycle

> **Revised (review, 2026-12-12):** the original single chain `draft → scheduled → on-sale → sold-out → live → ended → archived` mixed three separate things and repeated the visibility flags above. An event can be on sale *and* live, and it can go live without ever selling out. Model the lifecycle as three fields:
> - **Visibility** (editorial, stored): `draft | preview | published | unlisted | archived`.
> - **Schedule override** (operational, stored): `none | postponed | cancelled`.
> - **Sales state** (stored or from Posh): `not-yet | on-sale | sold-out | closed | external-only`.
> - **Time phase** (always *derived*, never stored): `upcoming | live | ended`, computed from start/end instants.

- [x] Implement the separate lifecycle fields above, with a pure function that derives what to show.
- [ ] Support `postponed` and `cancelled` without deleting the event.
- [x] Compare start/end as absolute instants (ISO 8601 with offset); use the event's IANA timezone for *display* and for date-only fields such as "today's schedule".
- [x] Move an ended event out of current/upcoming listings automatically.
- [x] Preserve its stable detail URL after archival.
- [x] Show a configurable no-events state when current/upcoming events are empty.
- [x] Prevent stale `Buy Tickets` calls to action after sales close.
- [x] Replace the stale festival CTA with `Afro Plus Fest 2027 — Coming Soon` until approved ticket data exists.
- [ ] Add an override for operational staff when timing or venue conditions change.
- [ ] Log automated and manual status transitions in the eventual production system.

### Demo implementation of lifecycle

- [x] Use deterministic fixture dates or a demo clock so reviewers can see upcoming, live, and archived states.
- [x] Include a developer/demo control to simulate lifecycle states without changing production data.
- [x] Do not depend on a cron process for the GitHub Pages demo.
- [ ] If dynamic demo freshness is desired, use a scheduled GitHub Action to rebuild safe public data.
- [ ] For production, prefer the existing Supabase backend and scheduled database/edge jobs after repository review.

### Posh integration

- [ ] Request official Posh API documentation and a sandbox/test credential if available.
- [ ] Identify endpoints and terms for events, tickets, RSVP/attendance counts, inventory, and webhooks.
- [ ] Confirm whether displayed attendance is `going`, `interested`, ticket holders, checked-in attendees, or another metric.
- [ ] Define a fallback when a count is private, absent, stale, or unavailable.
- [ ] Keep Posh secrets on a trusted backend; never call privileged organizer endpoints directly from GitHub Pages.
- [ ] Use mock Posh responses in the public demo.
- [ ] Add attribution only if required by Posh's API terms.
- [ ] Define cache duration and rate-limit behavior before production integration.

## 6. Proposed ecosystem responsibilities

### `theafroplus.com`

- [ ] Brand story and pillars.
- [ ] Current and upcoming event discovery.
- [ ] Ticket conversion and event promotion.
- [ ] Event-history storytelling and galleries.
- [ ] Afro Plus Fest teaser and high-level festival information.
- [ ] Partnerships, sponsorships, vendors, careers/team, press, and contact.
- [ ] Mailing-list conversion.
- [ ] Search-friendly evergreen information.

### `theafroplusfest.app`

- [ ] All-event companion and personalization layer.
- [ ] Upcoming, live, and archived event modes.
- [ ] Personal schedule and saved performers/events.
- [ ] Live `Now / Next` information.
- [ ] Maps, venue navigation, parking, transit, and accessibility.
- [ ] Vendors, marketplace, activations, and sponsors.
- [ ] Alerts, operational updates, weather, and safety information.
- [ ] Community moments and post-event relive experiences.
- [ ] Optional authentication and cross-event attendee profile.

### Cross-property rules

- [ ] Use stable shared event IDs.
- [ ] Avoid entering the same event data independently in two systems.
- [ ] Link promotional `.com` pages to useful `.app` tools at the correct lifecycle stage.
- [ ] Link `.app` event cards back to rich editorial pages when visitors want more context.
- [ ] Preserve consistent ticket URLs and status across both properties.
- [ ] Use shared design tokens without making the two products visually identical.

## 7. Navigation proposal — decision required before implementation

> This is a discussion draft, not an approved final menu.

### Proposed `.com` desktop/mobile navigation (revision 2, 2026-12-12)

> Built in Website Evolution from one config (`src/lib/navigation.ts`), so desktop, mobile, and footer cannot drift apart.
> Principles from the owner: Afro+ Fest is permanent, so it can't sit under Events, and sponsors and vendors are year-round needs, so they can't be buried in a dropdown.

- [x] **Afro+ Fest ▾** (first item; mega-menu)
  - Afro+ Fest 2027: Overview · Lineup · Tickets & updates · Festival app
  - Festival guide: Essentials & hours · Travel, hotels & parking · Accessibility · Health & safety · Amenities & lockers · FAQ
  - Past festivals: Fest history 2023–2026
- [x] **Events ▾**: Upcoming events · featured series (currently Accra II Miami) · Event history (Lagos Island, Afro+Piano, Houston…)
- [x] **Sponsors** (direct link, no dropdown)
- [x] **Vendors** (direct link, no dropdown)
- [x] **About ▾**: Our story · The 4 pillars · Gallery & recaps · Join the team · Press & media · Contact
- [x] Contextual CTA button, driven by Fest's real sales state: `Fest 2027 updates` (Laylo) now; becomes `Fest 2027 tickets` when sales open; hidden if neither applies.
- [x] Home page gives Sponsors and Vendors a dedicated split band directly under upcoming events.
- [x] Footer repeats the full sitemap, plus email, mailing list, and verified socials.
- [ ] Team sign-off.

### Proposed `.app` navigation

- [ ] **Discover** — upcoming and featured events.
- [ ] **Schedule** — event/day/stage views and `Now / Next`.
- [ ] **Map** — venues, stages, vendors, services, parking, and directions.
- [ ] **My Afro+** — saved events, artists, schedule, and notifications.
- [ ] **More** — essentials, vendors, community, archive, accessibility, account, and policies.

### Navigation approval workshop

- [ ] Review all recovered Wix routes with the project owner.
- [ ] Label each route `keep`, `merge`, `rename`, `redirect`, `archive`, or `remove`.
- [ ] Confirm whether `Afro Plus Week`, Houston, Lagos Island, Afro+Piano, and similar programs are event series, event records, or permanent brands.
- [ ] Confirm whether festival-guide content should remain visible outside festival season.
- [ ] Confirm top-level menu limit and CTA priority.
- [ ] Confirm mobile drawer behavior and dropdown labels.
- [ ] Record approved structure in `docs/decision-log.md`.
- [ ] Approval owner: ____________________
- [ ] Approval date: ____________________

## 8. Website — Evolution demo

- [x] Preserve recognizable Afro Plus layout and visual identity.
- [x] Add a sticky/floating header with safe content offset.
- [x] Make desktop and mobile navigation expose the same information architecture.
- [x] Replace the cluttered hamburger menu with grouped, accessible accordions.
- [x] Add keyboard, Escape-key, focus-trap, and focus-return behavior.
- [x] Improve desktop max-widths, margins, gutters, and ultra-wide-screen behavior.
- [x] Replace excessive artist/event vertical lists with horizontal, snap-scrolling rails where appropriate.
- [x] Include visible previous/next controls on desktop; do not rely on swipe alone.
- [x] Avoid hard scroll locking for ordinary content.
- [ ] Use optional section snapping only where it improves a contained showcase and does not trap keyboard/touch users.
- [x] Add light/dark mode with system preference and a persistent user toggle.
- [x] Repair contact information and real social links.
- [x] Add desktop ticket/event CTAs where mobile currently has links.
- [x] Replace the footer credit with `Created by Swipas International`, subject to approval.
- [x] Consolidate festival guide and FAQ content without losing important answers.
- [x] Add a horizontally browsable festival-history album.
- [x] Add current/upcoming event cards with dates, location, status, and ticket state.
- [x] Add a meaningful empty state for periods with no active events.
- [x] Remove or clearly archive stale 2024–2026 sales calls to action.
- [x] Add an Afro Plus Fest 2027 coming-soon preview.

## 9. Website — Revamp demo

### Entrance sequence

- [x] Show the Afro Plus logo immediately against an intentional background.
- [x] Animate a fast, gentle wipe reveal.
- [x] Run a brief bright glint across the completed mark.
- [x] Transition cleanly into the home page.
- [x] Keep total intro duration short enough not to delay navigation.
- [x] Play once per session by default.
- [x] Provide Skip and reduced-motion behavior.
- [x] Avoid blocking content if animation assets fail.

### Home experience

- [x] Feature the most relevant current/upcoming event, not a stale festival ticket CTA.
- [x] Include `Afro Plus Fest 2027 — Coming Soon` as a teaser rather than an on-sale claim.
- [x] Provide current/future event rails with dates visible before opening a card.
- [x] Include event history, brand pillars, community impact, media, and mailing-list conversion.
- [x] Use visual storytelling without sacrificing readable text and loading performance.

### Event history

- [x] Create an index organized by year, city, event series, or a jointly approved combination.
- [x] Allow horizontal album browsing with accessible controls.
- [x] Give every event a stable detail page.
- [ ] Include hero media, summary, date, venue, performers, gallery, recap, collaborators, and related events.
- [x] Preserve past ticket links only as non-actionable provenance when useful.
- [x] Add appropriate structured data without describing past events as upcoming.

### Current/future event detail pages

- [x] Support unique per-event art direction through theme tokens, not one-off unmaintainable page code.
- [ ] Support posters and separate desktop/mobile banners.
- [x] Show dates, times, timezone, venue, address, directions, age restriction, and accessibility. (Age/accessibility shown where the source data has them.)
- [x] Show performers and hosts supplied by the event team.
- [x] Show ticket/table calls to action only when active.
- [x] Show an appropriately labeled Posh attendance/RSVP count when permitted. (Placeholder label only; needs Posh API access.)
- [ ] Show organizer/collaborator information and official social links.
- [x] Provide share controls and copy-link feedback.
- [x] Provide related upcoming and past events.

### Accra II Miami concept

- [x] Use a GTA-inspired atmosphere without reproducing Rockstar trademarks, official logos, maps, characters, or copyrighted promotional art.
- [x] Build an original Miami/Accra visual language: mission-card framing, heat-map color, destination markers, nightlife neon, travel motifs, and original illustration.
- [x] Demonstrate the March 4–7 multi-event weekend structure.
- [x] Feature the itinerary from the festival app's data: Ghana Independence Live Stream, The Link Up, The Highlife Party, Yacht Brunch with Influencers, Ghana vs Nigeria with 233 Boys, Accra II Miami, SNC x Arusa Beats & Bikini, Last Night in Accra. Venues, times, prices, and tiers are still awaiting confirmation per the app's own notes.
- [x] Ticket destination: `https://posh.vip/e/acctomia?t=cb` (owner confirmed, 2026-12-12). `accratotheworld.com` is a Linktree hub, kept only as a secondary info link. Note: the festival app itself links "Tickets & Details" to the Linktree, which is a fix to raise with the team. Corrections live in `src/lib/demo-data/overrides.ts`.
- [x] Use the official title from the festival app, `Accra II Miami: Ghana at 70`, presented with Chale Boyz; key art is in `afro_plus_assets/`.
- [ ] Confirm final naming: `Accra II Miami`, `Accra to Miami`, or different umbrella/event names.
- [ ] Confirm real performers, venue details, posters, and organizer-approved copy before production.

## 10. Festival App — Evolution demo

- [x] Retain the current purple-led identity and familiar mobile information pattern.
- [x] Make the existing feature set easier to discover.
- [x] Replace dead or scaffolded routes with working pages or honest unavailable states.
- [x] Add an explicit event switcher because the application will cover all Afro Plus events.
- [x] Add Upcoming, Live, and Past filters.
- [x] Improve desktop layout while keeping mobile as the primary operational viewport.
- [x] Surface `Now`, `Next`, gates, weather, and alerts more clearly. (Weather isn't in the source data; not shown rather than faked.)
- [x] Add saved artists/events locally for the no-login demo.
- [x] Add a useful `My Schedule` view.
- [x] Add coherent loading, empty, offline, and error states. (Empty and offline states built; the static demo has no loading/error paths.)
- [x] Improve map/list coordination and location detail sheets.
- [x] Improve vendor/marketplace filtering.
- [x] Preserve fast access and low cognitive load during an event.

## 11. Festival App — Revamp demo

### Product modes

- [x] **Discovery mode:** explore events, performers, media, ticket status, and themed event hubs.
- [x] **Pre-event mode:** plan attendance, save artists, review travel, and receive important notices.
- [x] **Live mode:** show Now/Next, schedule, maps, alerts, directions, accessibility, and emergency information.
- [x] **Archive mode:** relive photos, videos, performers, schedule, community moments, and related future events.

### Meaningful interactive features

- [x] Multi-event discovery and filtering by city, date, and series.
- [x] Personal saved-event and saved-artist state.
- [x] Conflict detection for overlapping saved performances.
- [x] Personalized chronological itinerary.
- [x] `Starting soon` indicators using local event time.
- [x] Stage and performer filters.
- [x] Shareable schedule selections without exposing private data.
- [x] Map filters for stages, food, bars, merchandise, medical, restrooms, accessibility, parking, and activations.
- [x] List alternative for users who cannot or do not want to operate the map.
- [x] Apple/Google/Uber direction links where appropriate.
- [x] Alert categories and severity levels.
- [x] Notification preferences represented safely in the demo.
- [ ] Offline-friendly cached event essentials where feasible.
- [x] Post-event media and community-moment browsing.
- [x] Per-event theme accents without changing critical navigation placement.

### Operational safeguards

- [x] Separate marketing notifications from safety/operational alerts.
- [x] Never hide emergency information behind authentication.
- [x] Show timestamps and event timezone on important updates.
- [x] Show stale/offline-data status.
- [x] Define moderation states for community content.
- [x] Add reporting and removal concepts without pretending they are operational in the static demo.
- [ ] Review the existing authorization model after repository access before reusing any admin code.

## 12. Legacy route disposition draft

> **Deferred (owner direction, 2026-12-12):** not part of the demo. Whether to keep both sites or consolidate them is a discussion for the Afro Plus team; redirect mechanics follow from that decision. This list is kept as a reference for that conversation.

- [ ] `/about` → `/about`
- [ ] `/the-4-pillars-of-afro` → `/about#pillars` or `/about/pillars`
- [ ] `/afroplusfest` → `/fest`
- [ ] `/copy-of-afro-fest` → `/` or permanent redirect after parity review
- [ ] `/eventsweek` and `/afroplusweek` → appropriate event-series/history pages
- [ ] `/copy-of-afro-houston` and `/houston` → event-history records
- [ ] `/afropiano` → event-history record or event series
- [ ] `/lagosdc` → event-history record
- [ ] `/lagos-island` → event-history record
- [ ] `/copy-of-lagos-island` → Black Stars Brunch event-history record
- [ ] `/team-1` → `/events/history`
- [ ] `/team-3` → `/fest/guide`
- [ ] `/travel` and `/hotelparking` → `/fest/guide/travel`
- [ ] `/copy-of-travel` → `/fest/guide/essentials`
- [ ] `/copy-of-guide` → `/fest/guide/amenities`
- [ ] `/copy-of-guide2` → consolidated `/fest/faq`
- [ ] `/copy-of-guide-page` → `/fest/guide/amenities`
- [ ] `/copy-of-guide-page2` → `/fest/guide/health-safety`
- [ ] `/copy-of-guide-page3` → `/fest/accessibility`
- [ ] `/copy-of-guide-page4` → `/fest/guide/wristbands`
- [ ] `/copy-of-guide-page5` → consolidated `/fest/faq`
- [ ] `/faqs` → consolidated `/fest/faq`
- [ ] `/afrosponsor` and `/contact-8-1` → `/partners`
- [ ] `/vendor` and `/vendors` → `/vendors/apply` or closed-season state
- [ ] `/viptables` → relevant event/table page or closed-season state
- [ ] `/lockers` → relevant festival amenity or closed-season state
- [ ] `/copy-of-about-1` → `/join`
- [ ] `/contact` and `/contact-8` → one canonical `/contact`
- [ ] `copy-of-*` 404-like pages → true 404 or permanent redirect, never HTTP 200 soft-404
- [ ] Wix system/member/blog/booking/store pages → audit for actual use before removal

## 13. Forms, contact, and external links

- [ ] Confirm canonical general, media, partnership, vendor, marketing, and support addresses.
- [ ] Remove every placeholder email and Wix default social URL.
- [x] Confirm official Instagram, TikTok, X, LinkedIn, YouTube, Linktree, and Laylo destinations. Owner: use the accounts listed on the live sites. Instagram, TikTok (`@theafroplus`), X and Laylo are verified (`src/lib/brand/socials.ts`).
- [ ] LinkedIn: the .com link (`il.linkedin.com/theafroplus`) is broken; get the correct page from the team.
- [ ] Current-site bugs to report: the .com mobile TikTok link is missing `@` (lands on TikTok's 404 page); the desktop footer links to Wix's own social accounts.
- [ ] Confirm which Google Forms, Airtable forms, and Jotform flows remain active.
- [x] Show closed applications as closed rather than leaving stale forms active.
- [ ] Add spam protection and consent language to eventual production forms.
- [ ] Add success, validation, failure, and retry states.
- [x] Do not process real form submissions in the public static demo unless separately approved.
- [x] Add link validation to CI for internal routes and important external calls to action.

## 14. Responsive behavior and scrolling

- [ ] Define supported breakpoints from content needs rather than specific phone models.
- [ ] Test narrow phones, large phones, tablets, laptops, 1440p displays, and ultra-wide displays.
- [x] Use fluid type and spacing with sensible min/max bounds.
- [x] Use safe-area insets for installed/mobile app navigation.
- [x] Use horizontal rails for artists, events, history albums, and media only when scanning benefits.
- [x] Provide visible scroll affordances and keyboard controls.
- [x] Preserve normal document scrolling for long information pages.
- [x] Avoid scroll-jacking and mandatory full-page snapping.
- [ ] If section snapping is used in a hero/story sequence, disable it for reduced motion and small-height screens.
- [x] Prevent sticky headers and bottom navigation from obscuring anchor targets or focused controls.

## 15. Accessibility and inclusive design

- [x] Target WCAG 2.2 AA for both demo families.
- [x] Use semantic landmarks, headings, buttons, links, lists, and dialogs.
- [ ] Ensure complete keyboard access.
- [x] Provide visible focus states in light, dark, and event-themed modes.
- [x] Meet contrast requirements, including text over event artwork.
- [x] Respect `prefers-reduced-motion` and provide an intro-animation bypass.
- [ ] Respect zoom and reflow at 200–400%.
- [ ] Provide alt text, captions, transcripts, and poster frames as appropriate.
- [x] Do not communicate event status using color alone.
- [x] Provide map information in an equivalent list form.
- [x] Keep accessibility, medical, and safety information easy to reach.
- [ ] Test with automated tooling and at least one screen-reader pass.

## 16. Performance and reliability budgets

- [ ] Define mobile-first budgets before visual implementation.
- [ ] Keep critical route JavaScript small through code splitting.
- [x] Lazy-load below-the-fold galleries and video.
- [ ] Preload only the most critical font/image resources.
- [ ] Use font subsets and `font-display` behavior that avoids invisible text.
- [x] Prevent cumulative layout shift by reserving media dimensions.
- [x] Keep the logo entrance sequence lightweight.
- [ ] Test under throttled mobile CPU and network conditions.
- [x] Ensure the app's live essentials remain usable when optional media fails.
- [ ] Add Lighthouse targets for performance, accessibility, best practices, and SEO.

## 17. SEO, metadata, and migration safety

- [ ] Generate unique titles, descriptions, canonical URLs, and share images.
- [ ] Generate a real sitemap for public routes.
- [x] Generate a clear robots policy for demo versus production.
- [x] Mark the GitHub Pages demo `noindex` if the team does not want concept pages indexed.
- [ ] Add Organization, Event, Place, Breadcrumb, and FAQ structured data only where accurate.
- [x] Do not publish draft/unannounced event data in structured metadata.
- [ ] Create a complete redirect map before replacing the Wix site.
- [ ] Preserve high-value URLs or redirect them permanently.
- [ ] Return proper 404 status behavior on the eventual production host.
- [ ] Record baseline indexed pages and analytics before migration.

## 18. Security, privacy, and data handling

- [x] Treat a public GitHub Pages build as fully inspectable.
- [x] Store only demo-safe data in the repository.
- [x] Use `.env.example` with fake values; never commit credentials.
- [ ] Route privileged Posh, Supabase, Wix, email, or form operations through a trusted backend in production.
- [ ] Review Supabase row-level security after repository access. Start with the findings in the private security notes (`docs/private/`, not committed).
- [ ] Review admin-route authorization independently of whether navigation hides the route.
- [ ] Inventory analytics, pixels, cookies, local storage, and notification data.
- [ ] Add consent handling where legally or contractually necessary.
- [ ] Minimize personal data and define deletion/retention rules before accounts go live.
- [ ] Add dependency, secret, and static-analysis checks to CI.

## 19. Testing matrix

### Automated

- [x] Type checking.
- [x] Linting and formatting. (ESLint in CI; no auto-formatter configured.)
- [x] Unit tests for event-state calculations and timezone boundaries.
- [x] Unit tests for empty, cancelled, postponed, sold-out, and archived states.
- [ ] Component tests for navigation, carousels, drawers, dialogs, and theme switching.
- [x] End-to-end tests for the four demo entry paths. (`scripts/smoke.mjs`: 24 routes × phone/desktop/dark, in CI.)
- [x] Accessibility checks on critical routes. (axe-core, zero serious/critical violations, light and dark. A manual screen-reader pass is still to do.)
- [x] Internal-link and key external-link validation.
- [x] Static-export build test using the production GitHub Pages base path.

### Manual

- [ ] iOS Safari.
- [ ] Android Chrome.
- [ ] Desktop Chrome, Edge, Firefox, and Safari where available.
- [ ] Keyboard-only navigation.
- [ ] Screen reader smoke test.
- [ ] Reduced motion, dark mode, high zoom, and high contrast.
- [ ] Slow network and offline/reconnect behavior.
- [ ] Direct-link refresh on every important GitHub Pages route.
- [ ] Installation behavior for the festival-app concept if PWA support is included.

## 20. Phased execution

### Phase 0 — Approval and evidence

- [ ] Approve this plan.
- [ ] Hold the navigation workshop.
- [ ] Approve the four-demo route structure.
- [ ] Approve the Accra II Miami creative boundary.
- [ ] Collect brand assets and canonical links.
- [ ] Create an asset-rights register.
- [ ] Obtain Posh API documentation without committing credentials.

### Phase 1 — Foundation

- [x] Initialize Git and the app (single Next.js app; see §3 revision).
- [x] Configure TypeScript, linting, formatting, tests, and CI. (Formatter not yet added; CI is written but has not run on GitHub yet.)
- [x] Configure static export and GitHub Pages deployment.
- [ ] Implement shared tokens, typography, icon approach, and accessible UI primitives.
- [x] Implement typed demo data and event lifecycle logic.
- [x] Publish an unstyled deployment smoke test.

### Phase 2 — Evolution demos

- [x] Build Website Evolution.
- [x] Build App Evolution.
- [x] Run responsive, accessibility, link, and content reviews.
- [ ] Collect owner feedback before starting final visual polish.

### Phase 3 — Revamp demos

- [x] Build the logo entrance system.
- [x] Build Website Revamp.
- [x] Build App Revamp.
- [x] Build the Accra II Miami themed example.
- [x] Build current, empty, live, and archive states.
- [x] Run performance and accessibility review.

### Phase 4 — Presentation package

- [x] Add concept chooser and guided review notes.
- [x] Add side-by-side problem/solution callouts.
- [ ] Add architecture and migration diagrams only where they clarify decisions.
- [x] Add QR code for phone review.
- [x] Publish the GitHub Pages link.
- [ ] Prepare a short pitch covering problems, solution, roadmap, cost options, and access needed.

### Phase 5 — Post-demo technical discovery

- [ ] Obtain the festival-app repository.
- [ ] Obtain a sanitized environment-variable inventory.
- [ ] Review Supabase schema, migrations, functions, storage, RLS, and scheduled jobs.
- [ ] Review deployment ownership, domains, billing, and rollback process.
- [ ] Obtain Wix owner/co-owner access for headless-hosting feasibility review.
- [ ] Export or inventory Wix CMS, forms, contacts, media, and SEO settings.
- [ ] Map Posh production integration and webhooks.
- [ ] Produce a production architecture recommendation and cost comparison.

### Phase 6 — Production transition, separately authorized

- [ ] Select Wix/Velo, Wix-managed headless, or external hosting.
- [ ] Confirm content ownership and editorial workflow.
- [ ] Build secure integrations.
- [ ] Migrate content and media.
- [ ] Implement redirects and analytics continuity.
- [ ] Complete acceptance and load testing.
- [ ] Prepare rollback and incident procedures.
- [ ] Launch only with explicit team approval.

## 21. Demo acceptance criteria

- [ ] One public shareable URL reaches all four concepts.
- [ ] Every concept is usable at mobile and desktop sizes.
- [ ] The `.com` concepts expose current events, history, and important hidden information clearly.
- [ ] The `.app` concepts demonstrate features deeper than a photo/template presentation.
- [ ] Accra II Miami has a distinctive original GTA-inspired treatment.
- [ ] Upcoming events can be empty without looking broken.
- [ ] Events visibly transition among upcoming, live, and archived demo states.
- [ ] Ticket CTAs never appear active for expired events.
- [ ] Light/dark behavior works where specified.
- [ ] Navigation is approved and consistent.
- [ ] No secrets or private attendee data appear in the build.
- [ ] No placeholder Wix contacts or Wix social profiles remain.
- [ ] Critical paths pass keyboard and automated accessibility checks.
- [ ] GitHub Pages direct links and refreshes work.
- [ ] The demo is explicitly labeled as a concept and does not misrepresent unpublished information as official.

## 22. Open decisions and fill-in fields

- [x] Final demo repository name: `apfae_demo`
- [x] GitHub owner/organization: TheeGreenGenie
- [x] Public or private repository: **public** (owner, 2026-12-12). The site is shared internally by link only and marked `noindex`; it is reachable by anyone who has the URL.
- [x] GitHub Pages URL: https://theegreengenie.github.io/apfae_demo/
- [ ] Approved navigation date: ____________________
- [ ] Approved logo/brand package received: ____________________
- [ ] Canonical contact owner: ____________________
- [ ] Posh technical contact: ____________________
- [ ] Festival-app repository access target date: ____________________
- [ ] Wix owner/co-owner access target date: ____________________
- [ ] Production hosting decision date: ____________________

## 23. Reference documentation

- Wix custom/headless development paths: <https://dev.wix.com/docs/go-headless/get-started/choose-your-development-path>
- Wix frontend alongside an existing site: <https://dev.wix.com/docs/go-headless/self-managed-headless/get-started/add-a-frontend-to-an-existing-wix-site>
- Wix embed limitations: <https://support.wix.com/en/article/wix-editor-about-embeds-and-codes-on-your-site>
- Next.js static exports: <https://nextjs.org/docs/app/guides/static-exports>
- Next.js base path configuration: <https://nextjs.org/docs/app/api-reference/config/next-config-js/basePath>
- GitHub Pages custom workflows: <https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages>
- Current main site: <https://www.theafroplus.com/>
- Current festival app: <https://theafroplusfest.app/>
- Public Accra to Miami Posh listing: <https://posh.vip/e/acctomia>

