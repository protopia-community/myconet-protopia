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

## 2026-11-29 — Your account fixes on the stay page (Claude, for Sonia) · **core exception**
- What: after Create account, the private link's first opening says "Your account is ready" (the service client no
  longer memoizes reads, so a read after its own write sees it; one first opening only; a later one waits for it);
  Admin's Account reads the account, not `approved`; in Members (`approved`) once the deposit is checked (Sonia, 29
  Nov), set by the Checked route; Sign in instead of Join the
  portal with an account; "Send it again" / Get a new link say when the limits stopped the email. No migration.
- Why: the coordinator's re-test of #306, 29 Nov (P2, P2, P3).
- Files: `web/src/core/lib/supabase/service.ts`, `web/src/app/api/stays/{lost-link,admin/[id]/check}/route.ts`, `web/src/modules/m20-stays/admin/{admin-server.ts,PersonPanel.tsx,StayPage.tsx}`,
  `web/src/modules/m20-stays/lib/{account,server}.ts`, `web/src/modules/m20-stays/book/{private-server.ts,StayStatus,BookFlow,LostLink}.tsx`,
  `changes/account-fixes.md`, screenshots in `instance/design/screenshots/account-fixes-2026-11-29/`.
- Core later? yes, with the next Stays batch (`npm run upstream`).

## 2026-11-29 — Booking leftovers: steady step count, whole prices, Continue in one place, small photos (Claude, for Sonia) · **core exception**
- What: the coordinator's re-test of the booking wizard after #299: the bar and "Step x of 9" count the same screens
  (Where to help shown skipped); the marks on the photo so the price isn't cut; Back and Continue keep one width on every
  step; Check and send shows About and Account whole, no empty cell; More about it opens on the first available month;
  place photos resized through `/_next/image` (the IMAGES binding); Turnstile loaded once, light theme. Behind `"stays"`;
  no migration. Decision #145.
- Why: Sonia, 29 Nov (to the coordinator): "polish and test the whole booking flow and crm extensively both mobile and desktop".
- Files: `web/src/modules/m20-stays/book/{BookFlow.tsx,places.tsx,SummaryCard.tsx,Thumb.tsx}`,
  `web/src/modules/m20-stays/{book.css,README.md}`, `design/decisions.md`, `changes/booking-qa-leftovers.md`.

## 2026-11-29 — Finish booking: VAT said, work-trade room price adds up (Claude, for Sonia) · **core exception**
- What: "incl. 13% VAT" wherever a guest sees the total (as the wizard says it); the stay agreement's Room price on
  work-trade is the place less the dorm bed the hours pay for; errors clear once fixed; Back on every Finish booking
  screen; "You paid …" whole on a phone. No migration.
- Why: the coordinator's re-test of the booking flow (29 Nov), after #311.
- Files: `web/src/modules/m20-stays/book/{FinishFlow.tsx,StayStatus.tsx,private-server.ts}`,
  `web/src/modules/m20-stays/lib/{money,agreements}.ts`, `web/src/modules/m20-stays/book.css`,
  `web/src/app/stay/[token]/page.tsx`, `changes/finish-booking-vat.md`.
- Core later? yes (`npm run upstream`).

## 2026-11-29 — People: the stay page's money in the side panel; next action after the link; Stayed before (Claude, for Sonia) · **core exception**
- What: the side panel's Deal and payment uses `lib/money.ts` (Booked before, deal note, "About $X · incl. 13% VAT"); the
  grid's To be paid says "about" in whole dollars with the VAT, Paid blank for Booked before; an approved booker who
  opened the link or agreed is asked about the deposit, and Needs action flags "No deposit, arriving soon" (3 days);
  Stayed before is past stays that happened (`stayedBefore`); rows and panel use `lib/clash.ts`; Approve/Decline in
  the panel and on the review card; reference on Cards; Grid/Cards per screen size; "held until". Behind `"stays"`; no migration.
- Why: the coordinator's re-test of People on v4.160.0 (P2 1–4, 6 and the P3 list).
- Files: `web/src/modules/m20-stays/admin/{PersonPanel,ContactsTable,SheetTable,StayPage}.tsx`,
  `web/src/modules/m20-stays/admin/{contacts-server,next-action,admin-server,estimate}.ts`, `web/src/modules/m20-stays/{contacts,panel}.css`,
  `changes/people-money-next.md`.

## 2026-11-29 — Finish booking and the stay page: eight QA fixes (Claude, for Sonia) · **core exception**
- What: no stale Confirmed screen after "I paid"; Wise stays at hand; no "I paid" without a way to pay; answers shown
  read-only with Change; one progress on the private page, all ticked at You're coming; "pay the rest before you
  arrive" (Sonia's reminder answer); Cancel asks in a card that quotes the stay agreement's cancelling lines; one
  "I agree and sign". Config note reworded. Decision #143. No migration.
- Why: the coordinator's QA of the booking flow (Sonia, 29 Nov), waiting on #293 and #297.
- Files: `web/src/modules/m20-stays/book/{FinishFlow,StayStatus,PrivateStay}.tsx`, `web/src/modules/m20-stays/book.css`,
  `instance/config.jsonc`, `changes/finish-booking-qa.md`, `design/decisions.md`.
- Core later? yes (`npm run upstream`).

## 2026-11-29 — No name flash in the top bar (Claude, for Sonia) · **core exception**
- What: the top bar starts from the server's `isLoggedIn` and `me`, so a signed-in person no longer sees "? Member" /
  "Sign in" for 1–3 s. The "Protopia Portal" name in the menu and footer came with core v4.158.1 (#194), so this
  change dropped its own `PORTAL_NAME`. No migration.
- Why: the CRM QA pass of 29 Nov.
- Files: `web/src/core/components/shell/{AppShell,AppTopBar}.tsx`, `changes/portal-name-shell.md`.
- Core later? yes (`npm run upstream`).

## 2026-11-29 — Booking QA pass: VAT said, Change back to the summary, work-trade words, done screen (Claude, for Sonia) · **core exception**
- What: the coordinator's QA findings on the booking wizard: "incl. 13% VAT" / "plus 13% VAT" on prices; the red line
  clears once answered; Change returns to the summary; finished steps tappable; work-trade words right for any place;
  done screen with reference, send again and Explore; P3 fixes (card names, marks key, step count, phone groups,
  "Private room" not "any one", calendar "available"). Behind `"stays"`; no migration. Decision #139.
- Why: Sonia, 29 Nov (to the coordinator): "polish and test the whole booking flow and crm extensively both mobile and desktop".
- Files: `web/src/modules/m20-stays/book/{BookFlow.tsx,places.tsx,kinds.ts,PhoneField.tsx}`, `web/src/modules/m20-stays/{book.css,README.md}`,
  `web/src/modules/m20-stays/admin/StayPage.tsx`, `web/src/modules/m15-bookings/StayCalendar.tsx`,
  `web/src/app/api/stays/request/route.ts`, `design/decisions.md`, `changes/booking-qa-pass.md`.

## 2026-11-29 — People on a phone; side panel in the stay page's order; test accounts out of every count (Claude, for Sonia) · **core exception**
- What: phone grid pins only Name and Cards is a phone's default; cards open the side panel; Needs action is its own
  filter; the panel follows the stay page (About them first, actions under Next step) and shows a room clash, also on
  review cards; "Marked on site" tag; test accounts out of every People list and count and the menu's
  (`lib/test-accounts.ts`, `?tests=1`); tab counts mean "needs the team"; the menu's next step puts a stay request first;
  words (not recorded, Type, 1 stay, Room available after, Imported room booking, the placeholder log line, $, years);
  grid polish (sticky group labels, no jump, 14px resize, Type on click). Decision #138. Behind `"stays"`; no migration.
- Files: `web/src/modules/m20-stays/**` (admin, lib, css), `web/src/core/lib/menu-server.ts`,
  `web/src/app/admin/people/page.tsx`, `web/src/app/api/stays/admin/[id]/confirm/route.ts`, `LEXICON.md`,
  `design/decisions.md`, `changes/people-phone-panel.md`.

## 2026-11-29 — Stays: one money breakdown, Booked before, money without approving again (Claude, for Sonia) · **core exception**
- What: the stay page says its money once (`lib/money.ts`; a deal beats the estimate, "incl. 13% VAT"); **Booked before**
  for the stays imported ahead of today (`stays.booked_before`, "Money in Alban's sheet"); admins set the money on any
  stay without approving again; Copy their private link; only real actions in More; the cancelled state; clashes skip a
  shared room (`lib/clash.ts`); team email subjects; the stay page loads in one round. Decision #141.
- Migrations: core `supabase/migrations/20270119000000_stays_booked_before.sql`, Protopia
  `instance/migrations/20270119900000_protopia_booked_before.sql` (marks the 11; dry run 29 Nov: 9 Fully paid, 2 Ready
  to arrive). Not applied.
- Files: `web/src/modules/m20-stays/{admin/StayPage.tsx,admin/admin-server.ts,admin/contacts-server.ts,admin/ComingGoing.tsx,admin/SheetViews.tsx,admin/status-ui.ts,lib/money.ts,lib/clash.ts,lib/stages.ts,lib/types.ts,lib/messages.ts,status.css,stays-admin.css,README.md}`,
  `web/src/app/api/stays/admin/[id]/{money,link}/route.ts`, `supabase/tests/tiers-boundary.sql`, `LEXICON.md`,
  `design/decisions.md`, `changes/stay-page-money.md`.
- Core later? yes, with the Stays upstream.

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

## 2026-11-29 — Your account in the booking (Claude, for Sonia) · **core exception**
- What: the booking's Who sees you becomes Your account: Create account (email and a password, made with the request
  but unconfirmed until the private link is opened) or Continue as a guest, with why and what members see. Decision
  #140. No migration. Send upstream with the next batch.
- Files: `web/src/modules/m20-stays/lib/{account,server,input,types,messages}.ts`, `web/src/modules/m20-stays/book/{BookFlow,AccountBox,StayStatus}.tsx`,
  `web/src/modules/m20-stays/book/private-server.ts`, `web/src/modules/m20-stays/book.css`, `web/src/app/api/stays/request/route.ts`,
  `web/src/app/api/stays/link/[token]/account/route.ts`, `design/decisions.md`, `changes/account-step.md`.

## 2026-11-29 — Stay emails and screens agree at each step (Claude, for Sonia) · **core exception**
- What: the request emails ask to open the private link and choose a password (as #289's done screen); the footer
  says to reply to the email until the team has written; the arrival promise matches a team next action; the payment
  reference is the full name everywhere; two team-email wording fixes. No migration. Send upstream with the next batch.
- Files: `web/src/modules/m20-stays/lib/messages.ts`, `web/src/modules/m20-stays/book/{StayStatus,FinishFlow}.tsx`,
  `web/src/modules/m20-stays/admin/next-action.ts`, `web/src/app/api/stays/daily/route.ts`, `changes/journey-pass.md`.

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

