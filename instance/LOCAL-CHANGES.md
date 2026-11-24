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
- 23 Nov, circle seals "Of this land" (decision #33): all 13 drawn in the new file `core/components/v4/circle-land.ts` (the five Sonia picked plus eight new ones: bamboo, trumpet flower, cacao pod, water, feather, ceiba, seed opening, basket of fruit). `CircleSeal.tsx` draws them while the review is on, clipped to the seal; the pickers and `/design` name them by what they draw. Same keys in `circles.icon`, so no migration. **Core exception**, files: `circle-land.ts`, `CircleSeal.tsx`, `circle-glyphs.ts`, `GlyphPicker.tsx`, `app/design/page.tsx`. Sheet: `design/seals/2026-11-23-of-this-land-13.png`. `design/icons.md` cites decision #34 (yellow = waiting) and lists the two `--rv-attn` uses that don't mean waiting.
- 23 Nov, later: Sonia approved all 13 seals (decision #35). Decision #36: Blueprint scan warnings are neutral grey with the alert icon (`BlueprintClient.tsx`, new token `--rv-neutral-line` in `v4-review.css`); Home's "Voting" pill uses the waiting yellow (`HomeClient.tsx`); a vote's concern stays yellow, the one exception, noted in `design/icons.md`. **Core exception**, same as above.
- Why only here: Sonia chose to try the review on Protopia first. Every change is behind the switch, so other communities see nothing until they turn it on.
- Files (core): `web/src/core/components/v4/{icon-size.ts,icon-meanings.ts,icons.ts,index.tsx,lucide-compat.tsx,SiteMap.tsx}`, `web/src/app/v4-review.css` (block "Icons and decorative colour"), `web/src/app/design/page.tsx`, shell `TabBarV4.tsx`, `TopBarSearch.tsx`, `AppSideNav.tsx`, `SpaceTabs.tsx`, `DraftBadge.tsx`, and screens in admin, assistant, home, m00, m01, m04, m06, m09, m15, m17, m19, login and profiles. Not touched: `m07-ops`, `m05-join`, `m14-events`, `AppTopBar.tsx`, `globals.css`.
- Core later? Yes: upstream with the rest of the design review once Sonia is happy with it on Protopia.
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
