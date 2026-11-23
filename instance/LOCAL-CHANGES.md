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

## 2026-11-22 — Design review: onboarding and orientation (Sonia's review, section 4; built by Claude) — **core exception**
- What: behind core's `DESIGN_REVIEW` (`"designReview": true`, on for Protopia only): one home per role (`/`, `/home` and
  `/dashboard` send a visitor to About and a signed-in person to My dashboard); the menu's next step chosen per person
  (explorer: the three join steps; joining member: profile, then the first agreement; lead/admin: the oldest
  application or booking request, or one draft to decide, "Decide: <title>", that opens it; member: something due within two days, else a profile under 70%,
  else a vote or a task), and My dashboard shows the same one; visitor banners on Members, Discover and Governance
  become one line where it matters; locked menu items say what opens them and link to Join (Create account for a visitor); Join rebuilt as
  "Start joining" with three steps (Values · Profile · Application). New instance setting `"description"` (one
  sentence about Protopia, on About and sign in). About's buttons and the locked menu items' note say "Create account" to a visitor, as the menu does.
- Why only here: Protopia tries the design review first (Sonia, 2026-11-22); other communities turn it on later.
- Files (core, all behind the switch): `core/lib/{menu-server,join-path,profile-completion,instance}.ts`,
  `core/components/shell/{MenuV4,TabBarV4,AppShell}.tsx`, `core/components/shell/menu-review.css`,
  `modules/m05-join/{JoinReview,JoinPathView}.tsx`, `join-review.css`, `app/join/page.tsx`, `app/page.tsx`,
  `modules/home/HomePage.tsx`, `modules/m00-dashboard/{DashboardPage,DashboardV4}.tsx`, `modules/m01-network/{MembersV4,DiscoverClient}.tsx`,
  `modules/m09-governance/GovernanceClient.tsx`, `modules/m04-blueprint/AboutV4.tsx`, `app/about/page.tsx`, `app/auth/login/page.tsx`,
  `web/scripts/instance.mjs`, `LEXICON.md` (Joining). Instance: `instance/config.jsonc` (`description`).
- Core later? Yes, with the rest of the design review (`npm run upstream`), once Sonia has looked at it.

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

## 2026-11-23 — Design review: sign in, Create account and the password pages (Sonia's review brief; built by Claude) — **core exception**
- What: behind core's `DESIGN_REVIEW` (on for Protopia only), the auth pages get the review look (decisions #65–#68):
  one job per page in a white card; the community's mark, name and one sentence (instance `description`) around it;
  no feature list, side panel or eyebrow; `--ctl` fields, dark green button. `/auth/signup` opens Create account
  (without the switch it still redirects to sign in). After confirming the email a new account lands on My dashboard
  (Start joining) instead of the profile editor. Every other behaviour (password, magic and reset links, resend,
  "already has an account", callbacks) is unchanged: same handlers and messages.
- Why only here: part of the design review, Protopia first.
- Files: `web/src/app/auth/AuthReview.tsx` and `auth-review.css` (new), `web/src/app/auth/login/page.tsx`,
  `signup/page.tsx`, `reset-password/page.tsx`, `callback/route.ts`; `design/decisions.md` #65–#68;
  screenshots in `design/screenshots/2026-11-23-auth/`.
- Welcome screen (#69): with the switch on, `/` and `/home` already send visitors to About (PR #175), so `LandingClient.tsx`
  is unreachable and unchanged. About's hero now has a quiet Sign in beside Create account for visitors
  (`web/src/modules/m04-blueprint/AboutV4.tsx`, `about-v4.css`).
- Core later? Yes, with the rest of the review (switch off for other communities).
