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

## 2026-11-22 — Calendar, design review: calm on a phone (Sonia) — **core exception**
- What: `/calendar` behind core's `DESIGN_REVIEW` switch (`"designReview": true`, Protopia only). Heading "Calendar" with "What’s on, and what you can join" (no total); one toolbar row (‹ Today ›, the date, Week · Month · List on a computer or Agenda · Month on a phone, one Filter button with a black count); kinds of event, categories and circles moved into the Filter pop-over (computer) or bottom sheet (phone); phones open on an agenda (Today, Tomorrow, This week, See all); events are neutral cards with the circle's seal and outline tags, no status colours (board tasks keep their status pill); the week grid and month are neutral too (daily rhythm pale, tasks dashed). Visitors: no banner and no "Sign in for member events" button; "Sign in to RSVP" in the event, and the public-events note inside Filter. Every event and fact shown before is still shown.
- Why only here: Sonia's 22 Nov design review (`design/ux-review-2026-11-22.html`) is tried on Protopia first. With the switch off, other communities see no change.
- Files (core, behind the switch): `web/src/modules/m14-events/CalendarReview.tsx` (new), `calendar-review.css` (new, all under `html[data-review]`), `EventsClient.tsx`, `CalendarViews.tsx`, `EventDetailModal.tsx`, `types.ts` (`'agenda'` view), `web/src/app/calendar/page.tsx` (accepts `?view=agenda`). Screenshots: `design/review-2026-11-22/calendar/`.
- Core later? Yes, once Sonia approves the review screens; it goes up with the rest of the review.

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
