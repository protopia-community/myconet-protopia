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

## 2026-12-01 — The next step goes to core behind "nextStepMine" (Claude, for Sonia) · **core exception until released**
- What: #286 (the next step shows only what's yours) gets a core switch, `"nextStepMine"` (`core/lib/instance.ts ›
  NEXT_STEP_MINE`), off by default; without it core keeps the earlier next step and the card's two-line look. Protopia
  sets it to true, so nothing changes here. Sent as a core PR (link in `instance/log/2026-12-01-next-step-to-core.md`).
- Why: Sonia, 1 Dec, "Yes, send #286" (to clear the Core drift check; she had kept it Protopia-only on 29 Nov).
- Files: `web/src/core/lib/{menu-server,instance}.ts`, `web/src/core/components/shell/MenuV4.tsx`, `web/src/app/globals.css`,
  `web/src/modules/m00-dashboard/DashboardV4.tsx`, `web/src/modules/m20-stays/lib/config.ts`, `web/scripts/instance.mjs`,
  `changes/next-step-relevant.md`; `instance/config.jsonc` (`nextStepMine`).
- Core later? sent; this entry and #286's leave once Protopia takes the release

## 2026-12-01 — Pay with Wise fills in the amount (Claude, for Sonia) · **core exception**
- What: `stays.wise.payMe` (Alban's Wisetag, `albang80`); each payment in Finish booking opens it with the amount,
  currency and the stay's reference filled in, unless an admin pasted a Wise link. The Approve forms say the links are
  made for you. No migration.
- Why only here for now: waiting for core: sent as regen-Tribe/myconet#209 (same files, byte for byte, apart from #286's
  `reviewUrl` lines). This entry leaves once Protopia takes the release that has it.
- Files: `web/src/modules/m20-stays/{lib/wise-link.ts,lib/config.ts,book/FinishFlow.tsx,admin/StayPage.tsx,admin/ContactsTable.tsx,admin/contacts-server.ts,README.md}`,
  `web/scripts/instance.mjs`, `changes/stays-wise-amount-link.md`; `instance/config.jsonc` (`stays.wise.payMe`).
- Core later? yes

## 2026-11-29 — Joining: Who sees you, then Confirm and join (Claude, for Sonia) · **core exception**
- What: joining at once has a Who sees you screen before You're in (Shared / Private, then Confirm and join, which
  saves the choice and joins); You're in shows the choice with Change instead of the switch. Decision #148; no migration.
- Why only here for now: built in the community repo like the other joining and Stays work; goes to core in the next round.
- Files: `web/src/modules/m05-join/{JoinNow.tsx,JoinNowPage.tsx,join-now-screens.ts,join-now.css}`,
  `web/src/core/lib/who-sees.ts`, `design/decisions.md`, `changes/join-who-sees-you.md`.
- Core later? yes

## 2026-11-29 — Round 5 is in core v4.163.1 (Claude, for Sonia)
- #324 (link emails say whether they went out), #325 (People panel follows a checked payment; one estimate for every stay) and #326 (the last re-test items: cancel feedback, VAT once per block, Whole stay links) went to core as regen-Tribe/myconet#207, released as v4.163.1; their core-exception entries left this file. Only #286 (the next step shows only what's yours) stays Protopia-only, by Sonia's choice.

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

## 2026-11-29 — Round 4 is in core v4.163.0 (Claude, for Sonia)
- What: #319 (work-trade under the full hours, migration 20270121000000) and #321 (the stay page at 1024 wide) went
  to core as regen-Tribe/myconet#206 (v4.163.0); this repo took it in #327. Their entry is removed. Round 5 (#324,
  #325, #326) is on its way; the next step (#286) stays Protopia-only.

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

