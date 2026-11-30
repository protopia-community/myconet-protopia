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

## 2026-11-29 — Stays: the last re-test items (Claude, for Sonia) · **core exception**
- What: "Yes, cancel" busy with "Cancelling…"; a cancelled paid stay shows what was paid and the stay agreement's lines on
  cancelling and credit; no account card on a cancelled stay and one account prompt per page; Whole stay pays with the
  deposit's and the balance's Wise links, then I paid; VAT once on Finish booking's Your stay and on You paid.
- Why: the review session's final re-test after v4.162.0 (29 Nov).
- Files: `web/src/modules/m20-stays/book/{PrivateStay.tsx,StayStatus.tsx,FinishFlow.tsx}`, `web/src/modules/m20-stays/book.css`,
  `changes/stay-last-retest.md`, screenshots in `instance/design/screenshots/stay-last-retest-2026-11-29/`.

## 2026-11-29 — People: the panel follows a checked payment; one estimate for every stay (Claude, for Sonia) · **core exception**
- What: the side panel reads the stay again after an action (Check payment showed the old money until a reload); a
  plain guest gets the price list's estimate in the grid's To be paid and the Approve form's Total; labels on the
  Approve form; "Approve or decline" opens the panel at those buttons; "None, not volunteering" for "Not this time".
- Why: the coordinator's re-test of v4.161.3 (two P2s and P3s).
- Files: `web/src/modules/m20-stays/admin/{PersonPanel.tsx,ContactsTable.tsx,SheetTable.tsx,contacts-server.ts,status-ui.ts}`,
  `web/src/modules/m20-stays/contacts.css`, `changes/people-money-3.md`, screenshots in
  `instance/design/screenshots/people-money-3-2026-11-29/`.
- Core later? yes, with the next stays round.

## 2026-11-29 — Link emails say whether they went out (Claude, for Sonia) · **core exception**
- What: the request and "Send it again" wait for the guest's one email and say whether it went out (lost-link says so
  only with the stay's reference too); `link_sent_at` only when an email really reached them or a link was handed over;
  Admin's Private link says when the last email failed. No migration.
- Why: the coordinator's final re-test of the account step, 29 Nov (P2).
- Files: `web/src/modules/m20-stays/lib/{mail,server}.ts`, `web/src/app/api/stays/{request,lost-link,admin/[id]/link}/route.ts`,
  `web/src/app/stay/me/route.ts`, `web/src/modules/m20-stays/book/{BookFlow,LostLink}.tsx`,
  `web/src/modules/m20-stays/admin/{PersonPanel.tsx,StayPage.tsx,link-status.ts}`, `changes/lost-link-honest.md`.
- Core later? yes, with the next Stays batch (`npm run upstream`).

## 2026-11-29 — Work-trade under 20 hours, on-site imports Booked before (Claude, for Sonia) · **core exception**
- What: under 20 hours a week, USD 150 off a month for every full 5 hours (`stays.food.everyHours: 5`,
  `offPerMonth: 150` in `instance/config.jsonc`; `lib/work-trade.ts › hoursOff`), shown wherever the price shows; the
  rules' note no longer says "10% off for 5 hours". The 7 stays imported while the guest was here become Booked before
  (`instance/migrations/20270121900000`, core `20270121000000` for future imports). A total says "incl. 13% VAT"; a
  cancelled stay says "nothing was paid" once. Decision #146. The 1024 layout, grouped phone numbers and "Own job or
  projects" came after the merge: PR claude/stay-page-1024, `changes/stay-page-1024.md`.
- Why: Sonia, 29 Nov: "5h is 150 usd discount… it should be jumps every 5 hours, not by hour, 10h = 300usd"; on the
  on-site stays: "Yes, mark them".
- Files: `web/src/modules/m20-stays/lib/{work-trade.ts,config.ts,money.ts}`, `web/src/modules/m20-stays/admin/{StayPage.tsx,contacts-server.ts,PersonPanel.tsx,SheetTable.tsx,AddStay.tsx}`, `web/src/modules/m20-stays/stays-admin.css`,
  `web/src/modules/m20-stays/book/{BookFlow.tsx,StayStatus.tsx}`, `web/src/modules/m20-stays/README.md`,
  `web/scripts/instance.mjs` (passes `food.everyHours` / `offPerMonth` to the app; it dropped unknown keys),
  `supabase/migrations/20270121000000_stays_booked_before_on_site.sql`, `supabase/tests/tiers-boundary.sql`,
  `instance/config.jsonc`, `instance/migrations/20270121900000_protopia_booked_before_on_site.sql`,
  `design/decisions.md`, `changes/stay-money-2.md`, screenshots in `instance/design/screenshots/stay-money-2-2026-11-29/`.
- Core later? yes, with the rest of Stays (`npm run upstream`).

## 2026-11-29 — The next step shows only what's yours (Claude, for Sonia) · **core exception**
- What: for everyone joined, the menu's and My dashboard's next step is, first match wins: a person waiting on you
  (with name and photo), a review of a stay that just ended (`stays.reviewUrl`, empty for now), late tasks, a task due
  today or tomorrow, a profile under 60%; else no card. Assistant drafts, votes and "Find a task" left it; the card is
  one line of title and one of detail. Decision #133 replaces #20; no migration.
- Why only here for now: Sonia, 29 Nov, "Protopia only for now"; to go to core later with the other exceptions.
- Files: `web/src/core/lib/menu-server.ts`, `web/src/core/components/shell/MenuV4.tsx`, `web/src/app/globals.css`,
  `web/src/modules/m00-dashboard/DashboardV4.tsx`, `web/src/modules/m20-stays/lib/{review-count,config}.ts`,
  `web/scripts/instance.mjs`, `design/decisions.md`, `changes/next-step-relevant.md`; `instance/config.jsonc` (`stays.reviewUrl`).
- Core later? yes

## 2026-11-29 — Round 3 is in core v4.162.0 (Claude, for Sonia)
- What: #293, #299, #300, #306, #309, #311, #312, #314, #316 and #317 went to core as regen-Tribe/myconet#205
  (v4.162.0); this repo took it by hand with Protopia's newer side kept where #319 and #321 had changed the same
  files. Their entries are removed. Still Protopia-only: the next step (#286, Sonia's choice) and #319/#321, which
  go in round 4.

## 2026-11-29 — More core exceptions are in core: v4.158.0 and v4.161.0 (Claude, for Sonia)
- What: extra charges (#278) went to core as v4.158.0 (regen-Tribe/myconet#199); signatures (#297), the daily
  jobs' Cron Trigger (#301), the stay page's deal and progress bar (#294), About you and Who sees you (#289) and
  Edit profile's eye on every tab (#285) as v4.161.0 (regen-Tribe/myconet#201). Their entries are removed; this
  repo took them with the v4.161.1 update. Still Protopia-only below: the next step (#286, Sonia's choice) and the
  PRs merged after #201 was cut (#293, #299, #300, #306, #309, the QA fixes), which still need their own upstream.

## 2026-11-29 — Core exceptions are in core v4.155.0 (Claude, for Sonia)
- What: Stays, member tiers, the profile eyes and everything else listed here as **core exception** up to #284
  went to core as regen-Tribe/myconet#195 (v4.155.0, from PR #287); this repo took it in #291. Their entries
  are removed (git history keeps them). Here only: `stays.sheetName` in `instance/config.jsonc`, screenshots
  under `instance/design/screenshots/`. Log: instance/log/2026-11-29-core-exceptions-upstream.md.

## 2026-11-28 — Shop becomes a subcircle of Incubator (Claude, for Sonia)
- What: Sonia: "make shop a subcircle of incubator". Adds Shop under Incubator (an `org_units` team, with Shop's
  description) and archives the Shop circle. Shop had no tasks, events, members, leads or join requests.
- Why only here: Protopia's own circles. Data only, no code.
- Files: `instance/migrations/20270111900000_protopia_shop_under_incubator.sql`
- Undo: `update circles set archived_at = null where slug = 'shop'` and delete the Incubator › Shop subcircle.
- Core later? no

## 2026-11-22 — Governance on the design review layer (Sonia)
- What: Governance (`/governance`) clear at a glance, only with `"designReview": true` (core files, behind `DESIGN_REVIEW`):
  - tabs **Voting · Decided** with black counts; a proposal is decided once approved (2 of 3 people checks) or when its voting time is over, and never shows under Voting;
  - each proposal's state is a `Result`: Approved (good), Not approved (bad), Voting · N days left (yellow `attention` with a clock: waiting on votes, decision #40);
  - **+ New proposal** is the dark green main button (`primary`, #30 / #40), not the soft next-step green; no outlines on cards, tabs or chips (#37);
  - a proposal's page (checked against decisions #1–#49): it opens at `/governance?p=<id>`, so the top bar's ‹ Governance and the browser's back return to the list (the list keeps its tab for the visit); no second back link on the page; the proposal title stays the heading; on phones the vote and the 4 checks come before the description ("The proposal") and the discussion; the chosen vote is black; "Sign in to vote" is the dark green main button; no row lines between the checks;
  - each check on a card says its result in words (decision #49): Circle leads · consented / objected, All members · passed / not passed, Admins & advisors · approved / declined, waiting while nobody decided, AI · advice (or its fit on the proposal page: fits well / fits partly / doesn't fit); the proposal page shows the same words beside each check;
  - the 4 checks are `Result`s named who · how (Circle leads · consent, All members · majority vote, Admins & advisors · expert review, AI · Blueprint check): green passed, red objected / declined / didn't pass in time, outline waiting. No violet, blue or task-status pastels left on the page;
  - a 4-dot mark per proposal (the AI dot set apart, dashed while it has said nothing); the progress track on a proposal is hidden under the review because the dots and "N of 3 people checks passed · approved at 2" say the same;
  - the expert review button says **Decline** (the stored vote stays `reject`); the intro is one line;
  - visitors: no banner; "Sign in to vote" where the vote buttons are (joining / explorer get one line each there).
- Why only here: the review is tried on Protopia first; other communities get it when they turn the switch on.
- Files (core): `web/src/modules/m09-governance/GovernanceClient.tsx`, new `web/src/modules/m09-governance/governance-review.css`. Screenshots: `design/review-2026-11-22/governance/`.
- Core later? yes, with the rest of the review.

## 2026-11-22 — Design review layer, Protopia first (Sonia)
- What: the 22 Nov UX review (`instance/design/ux-review-2026-11-22.html`) applied behind a new switch, `"designReview": true` in `instance/config.jsonc`. Core files gain the switch (`DESIGN_REVIEW` in `web/src/core/lib/instance.ts`, `NEXT_PUBLIC_DESIGN_REVIEW` in `web/scripts/instance.mjs`, `data-review` on <html>, `web/src/app/v4-review.css`), so other communities see no change until they turn it on.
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

