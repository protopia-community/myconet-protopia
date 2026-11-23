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

## 2026-11-23 — Design review: a person's profile and Edit profile (Sonia, via Claude) · **core exception**
- What: decisions #60–#64, behind `"designReview": true`. `/u/<name>` is one page you scroll: photo (or initial on grey), the name, headline and place, circles as seal tags, then Offers and Requests, then skills and long text; no tabs; empty sections hidden. Your own profile has one next step, "Finish your profile · 91%" with "Still to add: …". Edit profile has the completion meter, with each missing item a link to its field (`/profile/edit?add=<key>`), lexicon words (Edit profile, Save, Save & continue →, + Add request) and fields without outlines.
- Why only here: the design review runs on Protopia first (#9, #18).
- Files (core, behind the switch): `web/src/modules/m01-network/ProfileReview.tsx`, `profile-review.css`, `lib/profile-missing.ts` (new); `web/src/app/u/[username]/UserProfileClient.tsx` (returns ProfileReview with the switch on); `web/src/app/profile/edit/page.tsx`; `design/decisions.md`.
- Core later? Yes, with the rest of the review.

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

## 2026-11-22 — Design review: Members shows people first (Sonia, via Claude) · **core exception**
- What: decision #22, behind `"designReview": true`. `/members` is the title and its line, one toolbar row (the views as a segmented control: Everyone · Matches for you · Discover · More, with My offers, My requests and My profile in More; on a phone Discover moves into More), search (an icon on phones that opens the field) and one Filter button with a black count (circles, offers and requests, kinds of offer, skills; a bottom sheet on phones), then the people. No second "Everyone" heading; "Your best matches" is the Matches view; the green profile card goes (the menu's next step); "Members activity" is "New this week" under the people (3 rows + Show more; "Lately" when nothing is from this week). Cards: photo, name, one line (first offer, else what they do), circle seals at 16; empty values hidden. The other Members pages show the views under their heading; the tabs above the title are gone.
- Measured on a 390px phone, signed in: the first person card started at 929px (below the 844px screen); now at 240px (the top third ends at 281px). At 1280px: 651px → 252px.
- Why only here: Sonia chose to try the review on Protopia first; nothing changes for communities without the switch.
- Files (core): `web/src/modules/m01-network/{MembersV4.tsx,MembersEveryone.tsx (new),MembersViews.tsx (new),MembersGridV4.tsx (type only),OffersPage.tsx,SeeksPage.tsx,DiscoverClient.tsx,members-v4.css,README.md}`, `web/src/app/members/{layout.tsx,matches/page.tsx}`.
- Core later? Yes: upstream with the rest of the design review.

## 2026-11-22 — Design review: icons and decorative colour (Sonia, via Claude) · **core exception**
- What: the icon and decorative-colour part of the 22 Nov design review, behind `"designReview": true` (core `DESIGN_REVIEW`, `html[data-review]`). Icons snap to three sizes (16 / 20 / 24); icon tiles, About's tiles, member-card lines, map pins and meetings' violet go neutral; circles on member cards and My dashboard show their seal; empty values ("No circle yet", "0 subcircles", "No offers yet") are left out; ~45 hard-coded hex colours in modules became `var(--rv-…, #old)` tokens; a few icons that meant two things were swapped (tab bar Menu, Amenities & tools, map zoom, About's Water and Energy); new `list` icon, `share` renamed `external` (unused). The full review: `design/icons.md`.
- Why only here: Sonia chose to try the review on Protopia first. Every change is behind the switch, so other communities see nothing until they turn it on.
- Files (core): `web/src/core/components/v4/{icon-size.ts,icon-meanings.ts,icons.ts,index.tsx,lucide-compat.tsx,SiteMap.tsx}`, `web/src/app/v4-review.css` (block "Icons and decorative colour"), `web/src/app/design/page.tsx`, shell `TabBarV4.tsx`, `TopBarSearch.tsx`, `AppSideNav.tsx`, `SpaceTabs.tsx`, `DraftBadge.tsx`, and screens in admin, assistant, home, m00, m01, m04, m06, m09, m15, m17, m19, login and profiles. Not touched: `m07-ops`, `m05-join`, `m14-events`, `AppTopBar.tsx`, `globals.css`.
- Core later? Yes: upstream with the rest of the design review once Sonia is happy with it on Protopia.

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
