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

## 2026-11-23 — Calendar keeps its colour per event type (Sonia, decision #44) — **core exception**
- What: under `designReview`, events get main's colours back: daily green, core violet, community hosted pink, tasks orange, and the Focus hours / Food / Movement colours. Week and month grids show them exactly as main does; phone agenda cards get a pale tint and a left stripe in the type's colour; type and category tags are tinted to match (they win over the one control fill of #37). The legend is inside Filter: each type with its colour, count and description, each category with its colour dot. Circle seals stay. Everything else from the 22 Nov entry below stays.
- Why: Sonia on PR #176, "we had color coding for specific types of events before - let's keep it as such". Calendar is the one named exception to "colour = status" (#44 replaces #24).
- Files (core, behind the switch): `web/src/modules/m14-events/lib/colors.ts` (new: `eventColor`, `categoryColor` moved out of `CalendarViews.tsx`, which re-exports them), `CalendarReview.tsx`, `EventDetailModal.tsx`, `calendar-review.css`.
- Core later? Yes, with the rest of the review.

## 2026-11-22 — Calendar, design review: calm on a phone (Sonia) — **core exception**
- What: `/calendar` behind core's `DESIGN_REVIEW` switch (`"designReview": true`, Protopia only). Heading "Calendar" with "What’s on, and what you can join" (no total); one toolbar row (‹ Today ›, the date, Week · Month · List on a computer or Agenda · Month on a phone, one Filter button with a black count); kinds of event, categories and circles moved into the Filter pop-over (computer) or bottom sheet (phone); phones open on an agenda (Today, Tomorrow, This week, See all); events are neutral cards with the circle's seal and outline tags, no status colours (board tasks keep their status pill); the week grid and month are neutral too (daily rhythm pale, tasks dashed). Visitors: no banner and no "Sign in for member events" button; "Sign in to RSVP" in the event, and the public-events note inside Filter. Every event and fact shown before is still shown.
- Why only here: Sonia's 22 Nov design review (`design/ux-review-2026-11-22.html`) is tried on Protopia first. With the switch off, other communities see no change.
- Files (core, behind the switch): `web/src/modules/m14-events/CalendarReview.tsx` (new), `calendar-review.css` (new, all under `html[data-review]`), `EventsClient.tsx`, `CalendarViews.tsx`, `EventDetailModal.tsx`, `types.ts` (`'agenda'` view), `web/src/app/calendar/page.tsx` (accepts `?view=agenda`). Screenshots: `design/review-2026-11-22/calendar/`.
- Core later? Yes, once Sonia approves the review screens; it goes up with the rest of the review.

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
