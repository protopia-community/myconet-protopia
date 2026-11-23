# Protopia: local changes

Changes made only for Protopia, not sent to MyCoNet core. One entry per change, newest first.
Mark an edit to a file outside `instance/` as **core exception**: the Core drift check fails until
it's moved into core or undone. Core releases and deploys stay in `instance/log.md`.

<!-- ## YYYY-MM-DD — Short title (who)
- What: …
- Why only here: …
- Files: `instance/…`
- Core later? yes / no / maybe -->

_No local changes yet: as of 2026-11-16 everything outside `instance/` matches core v4.18.1._
- Instance: `"design": "v4"` in instance/config.jsonc — Sonia's v4 look on for Protopia (Oscar, 2026-11-19).

## 2026-11-22 — Design review layer, Protopia first (Sonia)
- What: the 22 Nov UX review (`design/ux-review-2026-11-22.html`) applied behind a new switch, `"designReview": true` in `instance/config.jsonc`. Core files gain the switch (`DESIGN_REVIEW` in `web/src/core/lib/instance.ts`, `NEXT_PUBLIC_DESIGN_REVIEW` in `web/scripts/instance.mjs`, `data-review` on <html>, `web/src/app/v4-review.css`), so other communities see no change until they turn it on.
- With the switch on:
  - one title per screen (the phone top bar shows the name only once the heading scrolls away; no eyebrow on phones);
  - the profile completion bar leaves the top bar;
  - the Menu tab keeps its name;
  - six text sizes (inline sizes snap to their role); one label style; no italics;
  - new pill parts `Result`, `Count` and seals on `Tag`.
- Operations, visual only, with Oscar's information and flows kept:
  - the heading says Operations;
  - one view switch (Board · List · Updates · Circles);
  - Tasks / All subtasks sits with the board's filters;
  - Drafts to confirm and Ideas for later have counts on the right;
  - late is a yellow result badge, priority is a quiet badge (High = attention);
  - the Paused note became an info hint;
  - phones still open on the board (opening on the List waits on Oscar).
- Agreements is parked in the menu (no agreements yet); /agreements still works.
- Sonia's 22 Nov decisions are in `design/decisions.md` (#18–#29).
- `DESIGN-SYSTEM.md` is v4 only (the old look moved to `archive/DESIGN-SYSTEM-v3.md`); `design/decisions.md` started; `CLAUDE.md` points to both.
- Why only here: Sonia: "let's work on protopia for now, then we can apply to the rest later".
- Files: see the PR. All core edits are behind the switch and meant for core: **core exception until upstreamed**.
- Core later? Yes, with `npm run upstream` once Sonia is happy with it on Protopia.

## 2026-11-22 — Design review: icons and decorative colour (Sonia, via Claude) · **core exception**
- What: the icon and decorative-colour part of the 22 Nov design review, behind `"designReview": true` (core `DESIGN_REVIEW`, `html[data-review]`). Icons snap to three sizes (16 / 20 / 24); icon tiles, About's tiles, member-card lines, map pins and meetings' violet go neutral; circles on member cards and My dashboard show their seal; empty values ("No circle yet", "0 subcircles", "No offers yet") are left out; ~45 hard-coded hex colours in modules became `var(--rv-…, #old)` tokens; a few icons that meant two things were swapped (tab bar Menu, Amenities & tools, map zoom, About's Water and Energy); new `list` icon, `share` renamed `external` (unused). The full review: `design/icons.md`.
- Later the same day, all visual marks in one place: a selected chip, segment or tab is filled black on every page (the soft blue was also To do; Calendar #176 and Governance #179 had their own copies), a person without a photo shows their initial on grey instead of violet, and `design/icons.md` gained "One set of rules for every visual mark" and the three circle-seal directions (`design/seals/`), waiting on Sonia's choice.
- Why only here: Sonia chose to try the review on Protopia first. Every change is behind the switch, so other communities see nothing until they turn it on.
- Files (core): `web/src/core/components/v4/{icon-size.ts,icon-meanings.ts,icons.ts,index.tsx,lucide-compat.tsx,SiteMap.tsx}`, `web/src/app/v4-review.css` (block "Icons and decorative colour"), `web/src/app/design/page.tsx`, shell `TabBarV4.tsx`, `TopBarSearch.tsx`, `AppSideNav.tsx`, `SpaceTabs.tsx`, `DraftBadge.tsx`, and screens in admin, assistant, home, m00, m01, m04, m06, m09, m15, m17, m19, login and profiles. Not touched: `m07-ops`, `m05-join`, `m14-events`, `AppTopBar.tsx`, `globals.css`.
- Core later? Yes: upstream with the rest of the design review once Sonia is happy with it on Protopia.

## 2026-11-22 — Design review: The space, one row of controls (Sonia, via Claude) · **core exception**
- What: decision #23 behind `"designReview": true`. `/amenities` and `/map` are both headed **The space** with one purpose line; one toolbar row: Places · Map · My bookings (· Manage for those who manage things today), search (an icon that opens over the row on phones) and one Filter button (pop-over on a computer, bottom sheet on a phone, black count when on). Kinds and tags moved into Filter; tags show in plain words ("Women only", "Dorm bed") on the Filter, cards, item page and inventory, and search matches those words. The visitor and explorer banners became one quiet line. The map's kind chips moved into its Filter, and it gained a search. Nothing removed: every item, booking flow, Manage, the map and pins, "Photos first" order and free/booked states stay.
- Measured on a 390px phone (top third = 281px): first place card at 575px → 235px as a visitor, 604px → 225px signed in (admin); the map at 480px → 225px.
- Why only here: Sonia chose to try the review on Protopia first; other communities see nothing until they turn it on.
- Files (core): new `web/src/modules/m15-bookings/{SpaceReview.tsx,space-review.css,lib/tag-labels.ts}`; `m15-bookings/{BookingsV4.tsx,BookingsClient.tsx,ItemModal.tsx}`, `m19-map/MapV4.tsx`; `LEXICON.md` (Places and things). Screenshots: `design/screenshots/review-space-2026-11-22/`.
- Core later? Yes: upstream with the rest of the design review.
- 2026-11-23 (decision #43, Sonia): no Manage tab. Whoever can manage a thing (same check as before, `canManageItem`) gets a round Edit button (pencil) on its card's photo that opens its edit form; a grouped card (Dorm 1's beds) lists its units to pick from. Booking requests and the full inventory (archived things too) stay in Admin › Bookings, which is in the menu for the same people (admins and circle leads); an old `/amenities?tab=manage` link opens it. Controls take the one soft fill, no outlines (#37); the heading "The space" is hidden by the top bar (#41). Files: `m15-bookings/{SpaceReview.tsx,space-review.css,BookingsV4.tsx}`, `m19-map/MapV4.tsx`, `LEXICON.md`, `design/decisions.md`.

## 2026-11-20 — Only admins edit the Blueprint (Sonia)
- What: `"blueprintEditors": "admins"` in `instance/config.jsonc` (core v4.66.0 `canEditBlueprint`: only admins see Edit Blueprint and can edit the wizard), and `instance/migrations/20261210100000_blueprint_admins_only.sql`: the `blueprints` insert/update, `community_values` write and `community_documents` insert/update/delete policies narrowed from circle leads + admins to admins. Reading is unchanged.
- Why only here: Sonia chose admins only for Protopia; other communities keep circle leads as Blueprint editors.
- Files: `instance/config.jsonc`, `instance/migrations/20261210100000_blueprint_admins_only.sql`
- Core later? No (the switch is in core; the rule is Protopia's choice). If core ever renames these policies, this migration needs checking.

## 2026-11-20 — the spiral beside "Protopia on MyCoNet" in the menu (Sonia)
- `instance/config.jsonc`: `brandMark` = the spiral cut from the logo, uploaded to the `branding` bucket as `mark-spiral.png`. Read by core v4.70.1 (`NEXT_PUBLIC_BRAND_MARK`). No core files changed here.

## 2026-11-20 — Places and accommodation from the second brain (Sonia, applied)
- What: `instance/migrations/20261212000000_protopia_places_from_brain.sql` (place descriptions/photos by slug, bookable rooms, cabins and dorm beds), photos in `instance/places-photos/`, upload script `instance/scripts/upload-place-photos.sh`.
- Why only here: Protopia's own land, rooms and photos.
- Files: `instance/migrations/20261212000000_protopia_places_from_brain.sql`, `instance/places-photos/*.jpg`, `instance/scripts/upload-place-photos.sh`
- Core later? No.
