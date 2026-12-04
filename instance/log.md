# Protopia: change log

> **Agents: check `instance/handoff/open/` first.** Notes left there are for whoever works in this repo next.

> **This file is the archive (up to 2026-11-25). New entries go in [`instance/log/`](./log/README.md), one file per
> entry: `instance/log/<date>-<slug>.md`.** Don't add to this file: sessions writing its top at once conflicted on
> every merge.

## 2026-11-25 — Core v4.141.1 + v4.141.2, deployed: Join the community, honor values, one screen per step, polish (Claude, for Sonia)
- v4.141.1 = regen-Tribe/myconet#169 (update PR #214), v4.141.2 = #171 (update PR #215). **GitHub Actions can't start on
  protopia-community** ("recent account payments have failed or your spending limit needs to be increased"): the Core update
  workflow failed, so both update PRs were made by hand (merge the core tag, keep `instance/`), then `npm run ship -- --community`.
  **Waiting on Sonia:** fix billing in the protopia-community GitHub settings.
- Test account reset to the beginning again (its application removed; 7 others untouched).
- Open, waiting on Sonia: "a steward welcomes you within a week" isn't how she wants it (people join right away; a steward
  accepts only a stay). Today's code still needs a steward to accept. The model and its database change are proposed in
  the joining-journeys session's page (https://claude.ai/artifact/6bN4dJ5n7iZBDN2CgsFSsz).

## 2026-11-25 — "I agree to honor these values"; Join the community; one step = one phone screen; a steady city picker (Claude, for Sonia) — core PR
- Decisions #101–#103, notes `changes/honor-values.md`, `changes/one-screen.md`, `changes/join-community.md`. v4.140.0 (#168) is live before this.
- Checked locally at 390×844 and 375×667 (stand-in account, undone): no page scroll on any step; typing "lisb" in the city
  field made no scroll jumps.

## 2026-11-25 — "City" in the home picker; Start joining one question per screen, Sponic's feel in our colours (Claude, for Sonia) — core PR
- Decisions #98–#100, notes `changes/city-wording.md`, `changes/sponic-join.md`. Test account reset to the beginning again.
- Sponic's own colours were tried first and dropped (Sonia: keep our colours). Reviewed every screen locally at 390 wide
  (stand-in account, undone): step 1 and About you 1–7.

## 2026-11-25 — Core v4.139.0, deployed: town picker for "Where do you call home?", several places (Claude, for Sonia)
- Sonia's yes to download GeoNames `cities15000.zip` (3.4 MB, CC BY 4.0 per its readme); built into `web/public/places/towns.json`
  (33,196 towns, 814 KB, ~300 KB gzipped) by `web/scripts/build-towns.mjs`. Decision #97, shipped as core v4.139.0 (regen-Tribe/myconet#167);
  live `/places/towns.json` answers 200 (about 300 KB compressed).
- Ran the join flow screen by screen at 390 wide (local stand-in account, undone): fixed the town suggestions opening behind the
  bottom bar, a cut-off placeholder and a long screen title.

## 2026-11-25 — Core v4.138.0, deployed: Start joining like a phone app, borderless pills, fewer words (Claude, for Sonia)
- Decision #96, shipped as core v4.138.0 (regen-Tribe/myconet#166). Checked locally at 390 wide (with a local-only account stand-in,
  undone). City picker for "Where do you call home?": proposed GeoNames' world towns list (CC BY 4.0), hosted by us;
  Sonia said yes; see the town picker entry above.

## 2026-11-25 — Test account reset a third time (Claude, Sonia asked)
- Sonia's test account back to a fresh explorer at step 1 after Sonia's run on v4.135.0: its application, 12 value signatures and
  About you answers removed, profile fields cleared. Other applications untouched (6).

## 2026-11-25 — Core v4.135.0, deployed: the picker as Spotka has it, pastel groups, a flame for popular (Claude, for Sonia)
- Decision #95 (Spotka's picker read from the sponic repo: `apps/garden/app/app.js` › interestPickerFullHtml, colours from
  `interest-categories.mjs`). Shipped with the phone-test fixes as core v4.135.0 (regen-Tribe/myconet#163, update PR #206);
  also on `/design`. GitHub's API returned 502s: `npm run ship` stopped at `gh pr edit` twice, so the retitle, merge and tag
  were done by hand through the REST API (holding the ship lock), then `npm run ship -- --community v4.135.0`.

## 2026-11-25 — Sonia's phone test: Dashboard before joining, "What best describes you?", "Where do you call home?" (Claude)
- Decision #94, shipped in core v4.135.0 (regen-Tribe/myconet#163). Any test-account picks of the #90 role words (Grower, Artist)
  were removed with the reset; anyone else's still show in Edit profile as "Picked earlier".

## 2026-11-25 — Test account reset again for Sonia's phone test (Claude, Sonia asked)
- Sonia's test account back to a fresh explorer at step 1: its test application, 12 value signatures, offer, request and
  About you answers removed; line, About, photo link, place and kinds of people cleared. Other applications untouched (6 left).

## 2026-11-25 — Live data: two circles renamed; stewards see the applicant's answers (Claude, for Sonia)
- Sonia asked: circle `incubator` shown as **Incubator** (was "incubator"), `financial-circle` as **Finances** (was "Financial
  circle"). Only `circles.name` changed; slugs, leads and second-brain folders (`incubator`, `finance`) stay.
- **Shipped and deployed** (regen-Tribe/myconet#162): Admin › Applications shows the applicant's About you answers and a profile
  link; the filter chips show the chosen one; "Back to Dashboard" after sending. Checked locally at phone and desktop width.

## 2026-11-25 — Live test of the two-step join with Sonia's test explorer account (Claude, Sonia's yes)
- Reset Sonia's test account to a fresh explorer first (Sonia asked): its 12 value signatures and 3 offers removed; headline, About,
  photo link, place and kinds of people cleared. Backup in the session's scratchpad (not committed).
- Ran the whole flow on the live site, desktop for step 1 and screen 1, phone width for screens 2–3: shared the values; About you
  saved line, About, Grower + Artist, Lisbon/Portugal, 4 skills (Gardening shared → an offer), 2 interests, a request, values
  Honesty + Compassion; **Send application** made a pending application (Sonia's yes). Profile tabs checked at both widths.
- **Test data left on the live database:** that account's answers and its **pending application**: decline it in Admin › Applications.
- **Found:** Admin › Applications shows no answers now that there are no Blueprint questions, and no link to the person's profile.

## 2026-11-25 — Core v4.132.0, deployed: joining in two steps, Send at the end of About you (Claude, for Sonia)
- Sonia chose option B: no Apply step; About you's last screen ends with Send application (decision #93). Shipped as core
  v4.132.0 (regen-Tribe/myconet#160, update PR #202), live `/api/version` v4.132.0. No migration. Checked locally at 375 and 1280 (nothing saved).

## 2026-11-25 — Live data: the Blueprint's join questions cleared (Claude, Sonia's yes in session)
- `blueprints.answers.join_application_questions` (row d0b033ee…) set to empty, so Apply no longer shows the website forms'
  description as one long question (the website form asks those things; decision #90). Dry-run in a rolled-back transaction
  first: only that field changed, all 110 answers kept. Apply now shows only "Anything else?" and Send.
- The text before, to put back if wanted: "Our join application asks you to tell us about yourself, your skills and experience (selecting all the skills you can bring), why you chose Protopia and what draws you here, the ideas or projects you want to implement, and your values, habits and what matters to you. We also ask about previous community or farm work and outside remote-work obligations; our digital-nomad application adds your work and intended length of stay, while our guest enquiry asks for dates, accommodation, group size, dietary preferences and transport needs."

## 2026-11-25 — Core v4.131.0, deployed: good at / curious about, About you in three screens, profile in seven tabs (Claude, for Sonia)
- Sonia: people reach MyCoNet after Protopia's website form, so joining asks only about you, each thing once; "an interest
  picker… main categories with subcategories as pills"; personality and signs one group for later; links their own tab.
  Mock-up: https://claude.ai/artifact/4quuguG5j1ArxD5JSL4WKA. Decisions #89–#92. **Shipped as core v4.131.0** with the Welcome work (regen-Tribe/myconet#152, update PR #201), deployed by `npm run ship` (live `/api/version` v4.131.0).
- No migration, no new secret. A stray branch `protopia-claude-welcome-focused-join` was pushed to core by mistake (the PR's is `upstream/…`); delete it. Live data not changed: Apply still shows the Blueprint's `join_application_questions`
  paragraph as one question. **Open, waiting on Sonia:** clear it (or write real questions) and whether a steward still
  accepts people after About you.
- Checked locally (live database) at 375 and 1280 as Sonia's account, nothing saved: Start joining's three screens (shown by a
  local-only switch, undone), the profile's tabs, Edit profile's tabs and pickers.


## 2026-11-25 — Core v4.130.1 + v4.130.2 (PRs #199, #200; deployed by Oz's Claude 1ffa91fd, cfce25a1)
- v4.130.1: Sonia's #116, shipped with its own `npm run ship` (the first real run, core only). Merged by hand here: the update workflow needs `CORE_REPO_TOKEN` with Workflows write for workflow-file changes.
- v4.130.2: a decided draft stays decided when its meeting group is folded (Oz's report from the Vision meeting). No migrations.

## 2026-11-24 — Core v4.130.0 via PR #198 (deployed by Oz's Claude, d738c15b): Undo after a decline stays until reload; each draft shows its source
- No migration. RTRN turned designReview on today too. Note for Sonia: `handoff/open/2026-11-24-for-sonia-aligned.md` (newcomer_access must become 20261227000000).

## 2026-11-24 — Core PR regen-Tribe/myconet#116 ("Working at the same time") rebased and Oscar's 3 fixes made (Sonia's Claude), not shipped
- Rebased onto core v4.129.0 and force-pushed (e2126fac); mergeable. Fixes: `core-update.yml` pushes with `CORE_REPO_TOKEN` (falls back to the default token) and prints GitHub's real push error; `ship.mjs` stops before deploying when core added migrations since the community's last core tag (resume: `npm run ship -- --community <version> --migrations-applied`); update PR notes cut under GitHub's 65,536-character limit.
- **Waiting on Sonia** to ship it. **Before the first ship:** Protopia's `CORE_REPO_TOKEN` secret needs Contents + Workflows (read and write) on this repo, or the update can't push the PR's new `changes.yml`. No deploy, no migration, no new secret.

## 2026-11-24 — Core v4.129.0 via PR #197 (deployed by Oz's Claude, 1be3fac9): tasks remember when and by whom they last changed
- Core migration `20261226000000_change_tracking` applied (`db query -f`) and recorded. migrations:check and the deploy check passed.

## 2026-11-24 — Core v4.128.0 via PR #196 (deployed by Oz's Claude, e079ed9e): each suggestion says what it's based on
- "Based on" under each project manager suggestion: the meeting link, the line said, who said it. No migration.

## 2026-11-24 — Core v4.127.0 via PR #195 (deployed by Oz's Claude, 65895d16): Done on the far right, a subcircle filter, new subcircles from a task
- No migration. migrations:check and the deploy check passed.

## 2026-11-24 — Design review: a Welcome for visitors, Start joining as one focused flow (Claude, for Sonia) — core PR, not shipped
- Sonia, on the live site: visitors landing on About "gives no indicator of what the portal is for"; the join flow "sends people to
  another place and there's a lot of stuff around"; Apply's Send stayed grey (values unsigned, step 1 lived on About) under a long
  bold "question"; the sign-in logo looked cut. Decisions #86–#88 in `design/decisions.md` (replace #69 and #80's "sign on About").
- Branch `claude/welcome-focused-join`, sent to core as regen-Tribe/myconet#152 (`npm run upstream`). No migration, no new secret, not deployed.
- Sign-up email: Supabase sent the confirmation for Sonia's test account through Protopia's Gmail SMTP at 18:15 UTC; it landed in spam.
  "Too many emails" = a resend within `smtp_max_frequency` (60 s). **Open:** a sender on a domain Protopia owns would keep these out of spam.
- **Open, waiting on Sonia:** the Blueprint's `join_application_questions` holds a paragraph describing Protopia's three forms, not
  questions; Join shows it as one question. Proposed seven real questions (in the PR).
- Checked locally (live database) at 390 and 1280: signed out (Welcome, Join, sign-up) and signed in as Sonia's test explorer
  account (steps 1–3). Test data: that account now has the twelve values signed (done in step 1). No application was sent.

## 2026-11-24 — About's values are the website's twelve (Sonia)
- Sonia asked why About didn't use the website's values. It showed the one placeholder row in `community_values` ("care for nature · waste & water conscious"); the website's list was never imported.
- Migration `instance/migrations/20261225900000_protopia_website_values.sql` applied on Sonia's "Yes, import them" (Management API, dry run rolled back first, recorded in `schema_migrations`): the placeholder removed, the 12 values from https://www.protopia.community/aboutus added in the site's order and words (Protopia … Playful Seriousness; one grammar fix in Creativity).
- Removing the placeholder removed its 9 signatures (cascade). 7 were from joining members and up (step 1 already done for them). **The 2 explorers who had signed now show step 1 as not done** and sign the twelve again on About.
- Live check: /about#values lists the twelve. No code change, no deploy, no new secret. Open: the Blueprint's values paragraph (left column) is older wording and could be shortened now that the list is the website's.

## 2026-11-24 — Core v4.126.0: the phone menu as a sheet, a calmer tab bar, "Dashboard" (Sonia)
- Design review only (decisions #82–#85): on phones Menu opens a sheet above the tab bar with only what the tabs don't show; a calmer tab bar (soft pill on the page you're on); "My dashboard" is Dashboard; on computers the menu's top row (mark, name) stays put when the menu scrolls. Options compared first: four phone mock-ups, B chosen.
- Core PR regen-Tribe/myconet#150, tag v4.126.0 (v4.125.0 is held by Oscar's open #149). Update PR #194 merged at 5aad8f4a; Worker version e47ed5a9. Live `/api/version` = v4.126.0. No migration, no new secret.
- Checked: locally signed in at 375px and 1280px, and on live signed out at 375px (sheet lists Circles, The space, Operations, Meetings, Governance; tabs About, Calendar, Members, Menu). **Not checked:** pulling the sheet down on a real phone.

## 2026-11-24 — Design review goes live: core v4.124.0 (regen-Tribe/myconet#148), `designReview` on (Sonia)
- All design-review PRs (#174–#186, #191, #192) combined on `claude/design-review-release` and shipped as core v4.124.0, switch off for other communities (decision #18). Protopia turns it on here (`"designReview": true`).
- Protopia's review pages moved to `instance/design/` (ux review, checklist, seal sheets). The before/after screenshots stay on the PR branches only (they show members).
- Not in it: migration `newcomer_access` (database side of #71/#73/#74), waiting for Oz's OK. The screens work without it.
- RTRN: Oz asked for the switch on RTRN too; for Oz's Claude to set after this release.
- Deployed with `myconet-ship 148 v4.124.0`: core tag v4.124.0, update PR #193 merged at 90150f14, Worker version f7410566. Live `/api/version` = v4.124.0; `data-review` is on, and the main pages answer 200.
- Checked after: Oscar's v4.120–v4.123 work is all in v4.124.0, and none of his lines are lost (the one changed line is #73: visitors don't see assignees). Design PRs #174–#186 and #191 closed as shipped; #192 stays open for the migration. Handoff note for Oz: `handoff/open/2026-11-24-for-oz.md` (RTRN switch, migration OK).
- Test account removed: the "Test Explorer" account used for the newcomer walk is deleted from the live database (with its profile, bio, growth, one offer and one values signature; dry-run count first, nothing else named it, no files).

## 2026-11-23 — Design review: Meetings on a branch (Sonia, via Claude)
- Decisions #50–#53: the list has one row (circle picker, search, Filter with "Needs review"); a meeting's page loses the second back row, counts drafts only for those who can confirm them, and on phones puts the leads' review before the documents. Branch `claude/review-meetings-12af98`, built on the review branch (#174). **Not merged, not deployed.** No migration, no new secret.
- Checked locally (live database, read only) as a circle lead at 390px and 1280px. Not checked: a member's or an admin's view, and the Upload page.
## 2026-11-23 — Design review: one task's page, on a branch (Sonia, via Claude)
- Branch `claude/review-task-page-0fcb4e`, stacked on #174 (needs its `ops-v4.css` and review layer). **Not merged, not deployed.**
  No migration, no new secret. Decisions #55–#58; screenshots in `design/screenshots/review-task-page-2026-11-23/`.
- Visual only (`ProjectDetailClient`, `TaskModal`, `DraftSwipe`, `CalendarPicker`, `ops-v4.css`), behind `designReview`.
  The pop-up is shared with the board, so it changes there too.
- Checked locally with Sonia's account, which manages this task (read only, nothing saved): lint, type check, icon-check;
  the page and the pop-up at 390px and 1280px. **Not checked:** a member's view (the offer-to-help form, no Task
  settings), a task with updates or offers to help, dragging a subtask, and the page with the switch off.

## 2026-11-23 — Core v4.123.0 via PR #190 (deployed by Oz's Claude, 7a871c0f): Later is a status, with its own column
- Core migration `20261225000000_later_status` applied (`db query -f`) and recorded. migrations:check and the deploy check passed.

## 2026-11-23 — Core v4.122.0 via PR #189 (deployed by Oz's Claude, c9d94127): a task can be an Idea
- Core migration `20261224000000_task_ideas` applied (`db query -f`) and recorded (`migration repair`). migrations:check and the deploy check passed.

## 2026-11-23 — Core v4.121.0 via PR #188 (deployed by Oz's Claude, b933d4b1): second-brain notes save when two writes meet
- Fixes the GitHub 409s on board notes (cleaning, art, kitchen, space-holding, vision). No migration. Oz approved PR #174's Operations changes; note in `handoff/open/2026-11-23-for-sonia-operations-design-ok.md`.

## 2026-11-23 — Core v4.120.0 via PR #187 (deployed by Oz's Claude, 9905b987): Review again
- To decide gets "Review again" (circle leads and admins): the project manager reviews now, with recent decisions. No migration.


## 2026-11-23 — Core v4.123.0 via PR #190 (deployed by Oz's Claude, 7a871c0f): Later is a status, with its own column
- Core migration `20261225000000_later_status` applied (`db query -f`) and recorded. migrations:check and the deploy check passed.

## 2026-11-23 — Core v4.122.0 via PR #189 (deployed by Oz's Claude, c9d94127): a task can be an Idea
- Core migration `20261224000000_task_ideas` applied (`db query -f`) and recorded (`migration repair`). migrations:check and the deploy check passed.
## 2026-11-23 — Design review: the newcomer path built (decisions #80, #81) (Sonia)
- Branch `claude/newcomer-path` (PR stacked on #175): step 1 "Get to know us" is signed at the end of About's values ("I share these values"); step 2 "Tell us about you" is a short form in Start joining (photo, a line, what you'd like to offer, what brings you); My dashboard shows a welcome checklist with times, a yellow "With the stewards" card while the application is read, and "Welcome in" with "Join a circle" for a new joining member. Steps renamed Get to know us · About you · Apply (LEXICON.md).
- Also the join-flow part of #78: the visitor's step says "Join Protopia in three steps" (no "by invitation"), and a joining member's "Waiting for an answer" opens the task they offered to help on, not the parked Agreements page. The rest of #71–#79 is PR #192 (its core migration `20261226000000_newcomer_access.sql` is not applied).
- Checked in the local preview with the test account (dashboard on desktop and phone, About's signed state, step 2 saving). Not checked: the unsigned About card, the waiting and welcome-in states (sending a test application would reach the stewards). Behind designReview. No migration, no new secret. Not merged, not deployed.

## 2026-11-23 — Design review: newcomer check with a test account (Sonia)
- Walked the newcomer journey (Welcome → My dashboard → Start joining → Edit profile → every menu page) as an explorer, on the local preview of all design PRs. Test account `+explorer`, made by Sonia; delete it when the check is over.
- Fixed on PR #174: ‹ Back goes to the last page visited (it used the page the tab first loaded); pages outside the menu (Start joining, Edit profile) are named in the top bar instead of "Protopia"; My dashboard's Next event no longer shows an event that's over, and its open proposals follow Governance's Voting rule (with voter roles).
- Fixed on PR #175: the menu's next step moves as a newcomer signs values or fills their profile (it stayed at "0 of 3").
- Open: what a newcomer may see before joining (own session, decisions to `design/decisions.md`); a clearer newcomer path (proposal to Sonia, no change yet). Not merged, not deployed. No migration, no new secret.
- Later the same day: main (core v4.122.0 Idea, v4.123.0 Later column) merged into all 11 design PRs (#174–#186), each type-checked and linted. Oscar's Later column replaces the review's Ideas for later buttons on Operations, so those went. #186 sits on #181, #181/#184/#185 on #174.
- Newcomer path proposal, before/after with the walk's screenshots: https://claude.ai/artifact/GsrPoC5Mdvj8aP6dDQ6JuM. All four questions decided: #80 (About before values, a welcome), #81 (short profile form in joining); the dashboard and membership questions follow #78 and #79 (newcomer-access branch `claude/newcomer-access-8f20bd`). Not built yet.
- What a newcomer may see before joining: decided, `design/decisions.md` #71–#79 (grid of today's access: https://claude.ai/artifact/7FuRNDgHnBtc6pWYcZkhoR). Not built yet. Found on the way: an explorer's "Offer to help" on a task ends in a database error (fixed by #73), and any account read every member's city, personality, goals and travel plans (#71).
- Built #71–#79 on `claude/newcomer-access-8f20bd` (PR below, stacked on #174). **New core migration `20261226000000_newcomer_access`: not applied anywhere.** It changes data rules for every community (RLS can't sit behind `designReview`): explorers lose city, country and kinds of people (now via `profile_details()`), bios and requests (joining and up); offers and every event become public; proposals, votes and comments are signed-in only, comments from joining; asking to join a circle from joining. After it is applied, `select('*')` on `user_profiles` fails for signed-in people: name the columns (`SIGNED_IN_PROFILE_COLUMNS`). The code works before and after it. No new secret. Local database boundary check not run (no Docker here).

## 2026-11-23 — Core v4.121.0 via PR #188 (deployed by Oz's Claude, b933d4b1): second-brain notes save when two writes meet
- Fixes the GitHub 409s on board notes (cleaning, art, kitchen, space-holding, vision). No migration. Oz approved PR #174's Operations changes; note in `handoff/open/2026-11-23-for-sonia-operations-design-ok.md`.

## 2026-11-23 — Core v4.120.0 via PR #187 (deployed by Oz's Claude, 9905b987): Review again
- To decide gets "Review again" (circle leads and admins): the project manager reviews now, with recent decisions. No migration.

## 2026-11-23 — Design review: a person's profile and Edit profile, on a branch (Sonia, via Claude)
- Branch `claude/review-profiles-90a3a6` (PR #174's branch with Members #181 merged in): decisions #60–#64 on `/u/<name>` and `/profile/edit`, behind `designReview`. The profile is one page (no tabs), offers and requests right after who the person is; Edit profile has the completion meter with "Still to add" links to each field.
- One list of profile checks for the profile page and Edit profile: `web/src/modules/m01-network/lib/profile-missing.ts` (the same eleven as the old top bar and #175's `core/lib/profile-completion.ts`; merge the two when both land).
- **Not merged, not deployed.** No migration, no new secret. Read-only against the live database; no edits saved.
- PR #186 (base: Members #181). Open: Sonia's review; the top bar names `/profile/edit` "Protopia" (it has no menu item; AppTopBar's job, left for its owner).
## 2026-11-23 — Design review: sign in and Create account pages, on a branch (Sonia's review brief; Claude)
- Sign in, Create account, Reset your password and Set a new password in the review look, behind `designReview` (decisions #65–#68).
  `/auth/signup` opens Create account; a confirmed new account lands on My dashboard (Start joining).
- Welcome screen (#69): visitors land on About (the old landing page isn't reachable with the switch on); About's hero has Create account with Sign in beside it.
- Branch `claude/review-auth-cb7bfc` (includes the onboarding branch, PR #175). **Not merged, not deployed.** No migration, no new secret.
- Checked locally (signed out) at 390px and 1280px; signing up, signing in and the email links were not exercised end to end.

## 2026-11-23 — Design review: The space without a Manage tab (Sonia, via Claude)
- Decision #43 on branch `claude/review-space-d5c969` (PR #182): the view switch is Places · Map · My bookings; whoever can manage a thing edits it from a round Edit button on its photo. Requests and the inventory are in Admin › Bookings (same people). Merged the review branch (#37 no outlines, #41 page name in the top bar). **Not merged, not deployed.** No migration, no new secret.
- Local check only (read-only on the live database, no bookings or edits saved).

## 2026-11-22 — Design review: The space on a branch (Sonia, via Claude)
- Decision #23: `/amenities` and `/map` headed "The space", one row (Places · Map · My bookings · Manage, search, Filter), kinds and tags in Filter in plain words. Branch `claude/review-space-d5c969` (built on the review branch and the icons branch). **Not merged, not deployed.** No migration, no new secret.
- First place card on a 390px phone: 575 → 235px (visitor), 604 → 225px (signed in); map 480 → 225px.
- Open: Sonia's review of the PR. Local check only (read-only on the live database, no bookings made).
## 2026-11-23 — Governance: a proposal's page against decisions #1–#49, on the branch (Sonia)
- PR #179: a proposal opens at `/governance?p=<id>`; the top bar's ‹ Governance replaces the page's own back link; the title stays the heading. On phones: state, vote, the 4 checks, then the description and the discussion. Chosen vote black, "Sign in to vote" dark green, no row lines. Before/after shots at 390 and 1280 in `design/review-2026-11-22/governance/` (names masked).
- **Found, not fixed (not this branch's file):** the top bar's ‹ Back (`AppTopBar.tsx`, #174) goes to My dashboard instead of the last page whenever the site was first opened from outside (it checks `document.referrer`, which in-app navigation never changes). Tested locally: from a proposal it lands on /dashboard; the browser's back returns to the list. Outlines remain on the top bar's search and Sign in and on the selected menu item (#174's files).

## 2026-11-23 — Governance checks say their result in words (decision #49), on the branch (Sonia)
- PR #179: Sonia found "✕ Circle leads" unclear. Each check now reads who · result, in the words of how it decides: Circle leads · consented / objected, All members · passed / not passed, Admins & advisors · approved / declined, "waiting" until then, AI · advice (on the proposal page its fit: fits well / fits partly / doesn't fit). The proposal page uses the same words. On a phone the checks wrap to two lines. The 4 dots, the yellow Voting and the dark green New proposal stay.
- Checked locally at 390px, signed out, read-only. Merged the newest `origin/claude/ui-ux-design-review-09d08b` and `origin/main`; every log row kept. **Not merged, not deployed.**

## 2026-11-23 — Governance pass follows decisions #30, #34, #37 and #40, on the branch (Sonia)
- PR #179 (`claude/review-governance-e990e6`): a proposal in voting is yellow ("Voting · N days left", waiting on votes); approved stays green, not approved red. **+ New proposal** is the dark green main button. The selected tab uses the shared black chip rule from `v4-review.css`; Governance adds no outline of its own.
- Merged the newest `origin/main` and `origin/claude/ui-ux-design-review-09d08b` (#174); every log and decisions row kept.
- The test-looking proposals stay as they are (decision #19). **Not merged, not deployed.** No migration, no new secret.

## 2026-11-22 — Governance review pass, on a branch (Sonia)
- Governance gets its own design-review pass (tabs Voting · Decided, result badges, who · how check names, Decline, no visitor banner): branch `claude/review-governance-e990e6`. **Not merged, not deployed.** No migration, no new secret.
- Checked locally against the live database, read-only (no votes, no proposals), signed out and signed in, at 390px and 1280px.
- **Waiting on Sonia:** proposals that look like test data and that visitors can see: "start a cigaret selling business", "rescue a new dog" (shown as Approved), "movie night". Nothing deleted. Keep, close or delete?
- Expect merge conflicts in `GovernanceClient.tsx` with the onboarding branch (its visitor line) and the icons branch (colour tokens and the check tiles).
## 2026-11-23 — Calendar keeps its colours per event type, on the review branch (Sonia's review session)
- Decision #44 on PR #176: the colour per event type and category is back in every view, the legend moved into Filter (details in `LOCAL-CHANGES.md`). Merged the newest main and the shared review branch (#174) first. **Not merged, not deployed.** No migration, no new secret.
- Checked locally, read-only, as a visitor at 390 (agenda, Filter sheet) and 1280 (week). Lint (0 errors), tsc and icon-check pass. The member screenshots in the PR still show the neutral pass from 22 Nov; not refreshed.

## 2026-11-22 — Core v4.119.0 via PR #180 (deployed by Oz's Claude, a19b66e8): "Part of" only offers the task's own circle or subcircle
- No new migrations here (Sonia had applied photo_drawn and profiles_awaiting_approval). migrations:check and the deploy check passed.

## 2026-11-22 — Core v4.119.0 via PR #180 (deployed by Oz's Claude, a19b66e8): "Part of" only offers the task's own circle or subcircle
- No new migrations here (Sonia had applied photo_drawn and profiles_awaiting_approval). migrations:check and the deploy check passed.

## 2026-11-22 — Design review: Members shows people first, on a branch (Sonia, via Claude)
- Branch `claude/review-members-0d7824` (from PR #174, with the icons branch #177 merged in): decision #22 on `/members`, behind `designReview`. Title, one toolbar row (views, search, Filter), then the people; matches are their own view; the profile card goes; "New this week" under the people. The other Members pages show the views under their heading.
- 390px phone, signed in: first person card at 929px before, 240px after.
- **Not merged, not deployed.** No migration, no new secret. Read-only against the live database (one extra read: `user_bio.skills` for the Filter, signed in only).
- 2026-11-23: merged #174 (decisions up to #46, which includes newest main) into the branch for PR #181. The Members toolbar takes #37's soft control fill with no outlines (a black Filter shows a white count). Fixed a double import in `CirclesV4.tsx` left by the merge.
- Open: Sonia's review of the PR; Matches and Discover keep their own chip rows (a follow-up pass).

## 2026-11-22 — Design review: the review and its first changes, on a branch (Sonia)
- Full UX review of the live site (signed out, desktop and phone) plus the code: `instance/design/ux-review-2026-11-22.html`.
- Sonia's decisions:
  - one title per screen (heading stays; bar on scroll);
  - the profile bar becomes the next step;
  - Protopia first, behind `"designReview": true`;
  - Oscar's Operations information stays.
- Branch `claude/ui-ux-design-review-09d08b`: the switch, the shared fixes and a visual-only Operations pass. **Not merged, not deployed.** No migration, no new secret.
- Running in their own sessions and branches: Join & onboarding (next step per person, one home per role), icons & visual audit, Calendar on phones.
- Open, waiting on Sonia:
  - review the PR;
  - a signed-in pass of Agreements and Meetings;
  - whether Governance gets its own pass;
  - test proposals visible to visitors on Governance ("start a cigaret selling business", …).
## 2026-11-22 — Core v4.119.0 via PR #180 (deployed by Oz's Claude, a19b66e8): "Part of" only offers the task's own circle or subcircle
- No new migrations here (Sonia had applied photo_drawn and profiles_awaiting_approval). migrations:check and the deploy check passed.

## 2026-11-22 — Core v4.119.0 via PR #180 (deployed by Oz's Claude, a19b66e8): "Part of" only offers the task's own circle or subcircle
- No new migrations here (Sonia had applied photo_drawn and profiles_awaiting_approval). migrations:check and the deploy check passed.

## 2026-11-22 — Core v4.119.0 via PR #180 (deployed by Oz's Claude, a19b66e8): "Part of" only offers the task's own circle or subcircle
- No new migrations here (Sonia had applied photo_drawn and profiles_awaiting_approval). migrations:check and the deploy check passed.

## 2026-11-22 — Design review: the review and its first changes, on a branch (Sonia)
- Full UX review of the live site (signed out, desktop and phone) plus the code: `instance/design/ux-review-2026-11-22.html`.
- Sonia's decisions:
  - one title per screen (heading stays; bar on scroll);
  - the profile bar becomes the next step;
  - Protopia first, behind `"designReview": true`;
  - Oscar's Operations information stays.
- Branch `claude/ui-ux-design-review-09d08b`: the switch, the shared fixes and a visual-only Operations pass. **Not merged, not deployed.** No migration, no new secret.
- Running in their own sessions and branches: Join & onboarding (next step per person, one home per role), icons & visual audit, Calendar on phones.
- Open, waiting on Sonia:
  - review the PR;
  - a signed-in pass of Agreements and Meetings;
  - whether Governance gets its own pass;
  - test proposals visible to visitors on Governance ("start a cigaret selling business", …).

## 2026-11-22 — v4.118.0 deployed (bb986676, live at 83ea3b6): added people wait for approval before Members (Sonia)
- On Sonia's "Ship and deploy". Core PR regen-Tribe/myconet#142, update PR #178, deployed with `myconet-ship`.
- Migration `20261223000000_profiles_awaiting_approval` (core) applied **before** the deploy through the Management API, after a rolled-back dry run, and recorded in `schema_migrations`. It adds `user_profiles.approved` (default true), lets visitors read that one column, and lets only admins change it. No new secret.
- Then the 17 placeholder profiles were set to waiting (`approved = false`). Profiles: 15 listed, 17 waiting. Their 27 stays are unchanged in the calendar.
- To approve someone: Admin › Permissions › "Waiting for approval" › Approve.
- Checked: `/api/version` shows v4.118.0 at 83ea3b6; `/home` and `/members` answer 200; the Members page as a visitor lists approved people and none of the waiting ones. **Not checked:** signed-in pages, Admin › Permissions and its Approve button, phones, and the rule that non-admins can't approve (no local database harness).
- This entry supersedes the "waiting on Sonia" line in the entry below.

## 2026-11-22 — Alban is an admin (Sonia)
- On Sonia's "make alban admin" / "Set it in the database": `user_profiles.role` for @albangeci changed from `circle_lead` to `admin` through the Management API (Protopia's PAT from Bitwarden). Dry run first, rolled back, then applied. He still leads all 12 circles. Admins now: 2 (protopia admin, Alban).
- Why: Alban reviews join applications as the community's steward (the new lexicon word, PR #175); only admins can accept or decline them.
- Done in the database, not through Admin › Permissions, because Sonia's own account is a circle lead and that page is read-only for her. The app's admin-only rule (`guard_profile_privileges`) only applies to signed-in users. No code, no migration, no deploy.
- Undo: `update public.user_profiles set role = 'circle_lead' where username = 'albangeci';`

## 2026-11-22 — Calendar design-review pass on a branch (Sonia's review session)
- `/calendar` made calm on a phone behind `designReview` (details in `LOCAL-CHANGES.md`, core exception). Branch `claude/review-calendar-4e66a4`, pull request on the protopia repo with before/after screenshots at 390 and 1280, visitor and member. **Not merged, not deployed, no migration, no new secret.**
- Checked locally against the live database, read-only (nothing created): phone agenda, Filter sheet and badge, See all, Month; computer Week, List, Filter pop-over, event pop-up; 768px. On a 390px phone the first event now starts about 30% down the screen for a visitor (was about 60%).
## 2026-11-22 — Design review: icons and decorative colour, PR opened (Sonia, via Claude)
- Later: all visual marks aligned on this branch (PR #177): selected = black everywhere, initials on grey, one rules table and the circle-seal choice in `design/icons.md`. Not merged or deployed.
- 2026-11-23: all 13 circle seals drawn "Of this land" on PR #177 (decision #33); the 8 new ones wait on Sonia's check. Not merged or deployed.
- 2026-11-23, later: seals approved (#35); Blueprint warnings neutral, Home "Voting" pill waiting yellow (#36), on PR #177. Not merged or deployed.
- Branch `claude/review-icons-e747bb`, a pull request on this repo; not merged, not upstreamed, not deployed. Core exception logged in `LOCAL-CHANGES.md`. No migration, no new secret.
- Every icon reviewed in `design/icons.md` (84 icons: meaning, where used, verdict; two meanings per icon, two icons per meaning, missing icons), and `/design` shows each icon's meaning when the review is on.
- With `"designReview": true`: three icon sizes; decorative colour neutral (About tiles, "Start here" tiles, member cards, map pins); circles as seals on member cards; empty values hidden; hex colours in modules now tokens. Screenshots at 390 and 1280, before and after, in `design/screenshots/review-icons-2026-11-22/`.
- **Waiting on Sonia:** look at the screenshots and merge. **Open for Oscar:** what Operations would need is listed in `design/icons.md` › Operations (nothing in `m07-ops` changed).
## 2026-11-22 — Design review: onboarding and orientation, on a branch (Claude, for Sonia) — not merged, not deployed
- Branch `claude/review-onboarding-25d2b4`, PR #175. Everything behind core's `DESIGN_REVIEW` (`"designReview": true`), so
  only Protopia sees it once merged. Details and files: `instance/LOCAL-CHANGES.md` (core exception, to upstream later).
- One home per role (`/`, `/home`, `/dashboard` → About for a visitor, My dashboard once signed in); the menu's next step per
  person, shown on My dashboard too; visitor banners → one line where it matters; locked menu items explain themselves;
  Join as "Start joining" in three steps. New instance setting `"description"`. No migration, no new secret, no deploy.
- Checked locally (live database, read only): signed out at 390 and 1280; signed in as a circle lead at 1280 (no screenshot:
  real data). The explorer, joining-member and member next steps were checked with a fake database, not on screen:
  **waiting on Sonia** for two test accounts, and for the word for who reviews applications.
- Later the same day: Sonia chose **steward** (an admin who welcomes new people; for Protopia, Alban). Screens say "A steward reads your application"; LEXICON.md › Joining.
- Then Sonia's decisions #20 and #27 (design/decisions.md): a lead's next step is one draft, "Decide: <oldest draft's title>",
  with "N waiting · oldest from …" under it, opening that draft's pop-up (Oscar's to-decide list unchanged); and a visitor's
  first action is Create account everywhere, About's buttons and the locked menu items' note too (signed-in explorers still see Start joining). On the branch only.

## 2026-11-22 — Members: the 12 are back with their stays; approval step waits in core PR 142 (Sonia)
- Sonia, after the removal in the entry below: "leave them in calendar and the bookings - we should approve them before they show up on members though". The 12 placeholder profiles and their 12 stays were put back exactly as they were (same rooms, dates and notes, all confirmed). One other placeholder and his stay were deleted on Sonia's word that he is not here.
- Now: 32 profiles, 17 of them placeholders (marked "Added by Protopia" under the name); 27 stays from the sheet, 12 upcoming.
- **Half done:** the 17 show in Members again until the approval step is live. That is core PR regen-Tribe/myconet#142 (v4.118.0: `user_profiles.approved`, Members and the other people lists skip anyone not approved, Approve button on Admin › Permissions). Not merged, not deployed, its migration not applied.
- **Waiting on Sonia:** OK to ship and deploy #142. After its migration, set `approved = false` on the 17 placeholders, then deploy.

## 2026-11-22 — Members: 12 added profiles removed until they are approved (Sonia)
- Sonia: added people "should only appear if they are approved", then "remove from members for now". The 12 placeholder profiles whose stay has not started yet were deleted, and their 12 upcoming stays went with them (a stay needs a profile). Data only: no code, no migration, no deploy.
- Left in place: the 6 placeholders for people who are here or were here (5 staying now, 1 left on 22 Nov), marked as in the entry below. Profiles now: 21. Stays from the sheet: 16, none upcoming.
- To put them back: the Availability and Occupancy sheet is the source (first arrival 27 Nov). **Waiting on Sonia:** who is approved. Showing a stay in the calendar without the person in Members would be a core change.

## 2026-11-22 — Core v4.117.0 via PR #173 (deployed 2a347020, live at c719682): the bell opens (Sonia)
- Core PR regen-Tribe/myconet#141, shipped on Sonia's "Ship and deploy" with `myconet-ship`. Sonia: "i cannot click the notifications center". The bell was a picture; it now opens a card with **Needs you** (the number on the bell: votes you haven't cast, tasks late or due within 3 days, offers of help on your projects, applications and booking requests for leads/admins) and **Activity** (last 7 days: approvals of proposals you voted on, answers to your offers, meeting notes from your circles, your events in the next 2 days). Content and look agreed with Sonia; the prototype's bell card never reached the app.
- No migration, no new secret. Tried locally signed in as Sonia (desktop and phone width).
- Checked: `/api/version` shows v4.117.0 at c719682. **Not checked:** the bell signed in on the live site (it was checked locally against this database).
- Handoff note from Oz (start with #116) passed on to Sonia and moved to `handoff/done/`.

## 2026-11-22 — Members: added profiles marked, one duplicate merged (Sonia)
- Data only, on Sonia's ask ("mark the added people that did not create the profile themselves, check for duplicates, mark people that left already"). No code, no migration, no deploy.
- **Duplicate:** one guest had made her own profile on 21 Nov, the day a placeholder was added for her. Her stay moved to her own profile (the booking guard trigger was paused for that one update only) and the placeholder login was deleted. No other two profiles share a first name. Placeholder profiles: 18.
- **Marked:** the 18 placeholder profiles had no headline; it now reads "Added by Protopia · profile not claimed yet", or "Added by Protopia · left <date>" for the one whose stay has ended. It shows under the name in Members.
- **Open, waiting on Sonia:** this is text, not a real mark. It does not clear itself when someone claims a profile, and two people who made their own profile and checked out on 22 Nov are not marked (their headline is theirs). A proper badge ("added by the community", "left on …" worked out from the stays) would be a core change.

## 2026-11-22 — Core v4.116.0 via PR #172 (deployed 9d66b117, live at 5077570): photos first in Amenities & tools (Sonia)
- Core PR regen-Tribe/myconet#140. Sonia: "move the ones with generated images to the bottom". Cards whose cover is a drawing (new `photo_drawn` on `booking_items` and `places`), or that have no picture, go after the ones with a real photo.
- **Applied 22 Nov on Sonia's "Yes, apply them"** (Management API, one transaction, recorded in `supabase_migrations.schema_migrations`): core `20261222000000_photo_drawn`, and Protopia's `20261217900200_protopia_shared_areas` and `20261222900000_protopia_loft_and_photo_order` (Glass house 1 cover = the outside photo Sonia saved, the old front shot kept as its last photo; new place Honey House Loft beside The Honey House; Art house, Bamboo house, chainsaw, Sewing machine and the Art house restroom marked as drawings; restrooms by the rooms say 2 showers and 2 toilets; Waterfall 1 has its own photo; one more Play House photo).
- Photos uploaded to the `branding` bucket: `web-glass-house-outside.jpg`, `web-honey-loft.jpg`. No new secret.
- Checked: `/api/version` shows v4.116.0; signed out, `/amenities` lists the photo cards first and Art house, Bamboo house, chainsaw, Sewing machine last, with the new Glass house 1 cover. **Not checked:** the page signed in (Honey House Loft and the other Map places show only there).

## 2026-11-22 — Core v4.115.0 via PR #171 (deployed by Oz's Claude, 517d3ff0): lines you can see again (v4)
- Stronger hairlines and card outlines on Sonia's calmer page colour (Oz: "no lines in between content, just white"). No migration.

## 2026-11-22 — Core v4.114.0 via PR #170 (deployed by Oz's Claude, bd64198d): one list of everything to decide
- Core migration `20261218000000_task_later` applied (`db query -f`) and recorded (`migration repair`). `migrations:check` and the deploy check passed.

## 2026-11-21 — v4.112.1 deployed (f988899e, live at 45a8a77): v4.111.0 to v4.112.1 go live, with the scrolling bookings calendar (Sonia)
- On Sonia's "Ship and deploy", once the migration numbers were put right (entry below). `protopia-deploy` from main; the deploy check passed. Takes live everything merged since v4.110.0: v4.111.0, v4.111.1, v4.112.0 (Admin › Bookings calendar scrolls sideways, core PR regen-Tribe/myconet#132) and v4.112.1. No migration to apply, no new secret.
- Checked: `/api/version` shows v4.112.1 at 45a8a77; `/home` answers 200 signed out; the live stylesheet has the new calendar rules. **Not checked:** Admin › Bookings signed in, and phones.

## 2026-11-21 — Migration numbers put right for the deploy (Sonia)
- From Oz's Claude's note (now in `handoff/done/`), on Sonia's say-so. Two of Protopia's own migrations had numbers in core's range and were already applied, so the file and its row in `supabase_migrations.schema_migrations` were renumbered together:
  - `20261217000100_protopia_website_photos` → `20261217900100`
  - `20261216000300_protopia_dorm_names` → `20261216900300` (the note said it wasn't applied yet; it was, so its record moved too)
- No statement was re-run; only the numbers changed. `migration-check.mjs --db` ends with ✓ (50 core, 14 Protopia, nothing unapplied). The Supabase CLI isn't linked on Sonia's Mac, so the check read the database's list through the Management API.
- From now on Protopia's migrations are `YYYYMMDD9xxxxx` (next free today: `20261217900200`), and `npm run migrations:check` runs before applying any.

## 2026-11-21 — Core v4.112.0 via PR #167 (merged; deployed later the same day with v4.112.1, see above): the bookings calendar scrolls sideways (Sonia)
- Core PR regen-Tribe/myconet#132. Sonia on Admin › Bookings once the stays were in: "you should be able to scroll to the side to reveal more dates". The calendar is one strip of days in a sideways scroller (two weeks back to a week past the last booking), names stay put, and weekends shade the right days in rows with a stay. No migration, no secret.
- Opened as v4.108.0, shipped as v4.112.0 (the numbers in between were taken while it waited).
- **Not deployed:** Sonia asked for the deploy, but the deploy check stops on `instance/migrations/20261217000100_protopia_website_photos.sql` (a core number), as in the entry below. Live stays v4.110.0. Waiting on Sonia: OK to renumber that file and its database record as `handoff/open/2026-11-21-for-sonia-migration-numbers.md` describes, then deploy.
- Checked: type check and lint; the scrolling on a static page with the real styles. Not checked: the real page signed in, phones.

## 2026-11-21 — Database only (no deploy): circle seals applied; core more_photos applied; v4.111.0 merged, not deployed
- On Oz's OK: `instance/migrations/20261215000100_protopia_circle_seals.sql` applied with `db query -f`. All 13 circles have their glyph and colour; the old colours are in the file's comments.
- Core `20261217000000_more_photos` applied (`db query -f`) and recorded (`migration repair --status applied`).
- Core update PR #166 (v4.111.0) merged. **Not deployed:** the new deploy check stops on `20261217000100_protopia_website_photos.sql`, which has a core number. The steps to fix it are in `handoff/open/2026-11-21-for-sonia-migration-numbers.md`. Live stays v4.108.0 until then.

## 2026-11-21 — Core v4.107.0 + v4.108.0 via PR #164 (deployed by Oz's Claude, 2f265647): one flow for suggested tasks; subcircle pages and meeting subcircles
- **Migration number clash fixed:** Protopia's own data migrations took two core numbers, so `supabase db push` thought the core ones were applied:
  - `20261215000000` (protopia_photos_fill) hid core `circle_icons`, so `circles.icon` was missing since v4.81.0.
  - `20261216000000` (protopia_amenities_complete) hid core `meeting_teams`.
  - Both core files were applied by hand with `supabase db query --linked -f` (their statements are safe to re-run); columns and trigger checked.
  - Note for Sonia: `handoff/open/2026-11-21-for-sonia-migration-numbers.md`.

## 2026-11-21 — Core v4.106.0 via PR #163 (deployed by Oz's Claude, 2c68c9b6): the project manager's tasks are editable at a glance
- No migration.

## 2026-11-21 — Core v4.105.0 via PR #162 (deployed by Oz's Claude, 8b34dac8): change a task right where you review it
- No migration.

## 2026-11-21 — Core v4.104.0 via PR #161 (deployed by Oz's Claude, 71d15cca): subcircles on each circle's card, one click away
- No migration.

## 2026-11-21 — Core v4.103.0 via PR #160 (deployed by Oz's Claude, 36bb1fd6): a merged task is deleted, not paused
- No new migrations. Earlier the same day, two empty leftover merged tasks were deleted from Paused (on Oz's say-so).

## 2026-11-21 — Core v4.99.0 via PR #156 (deployed, 87ac77b3, live at 4c9eede): a clearer menu, no look-alike arrows
- Core PR regen-Tribe/myconet#115. Sonia on the slim menu: "the arrows are confusing". The open/slim switch is a
  sidebar icon (top right when open, at the foot of the rail); the rail's next step is a green flag; the rail
  scrolls instead of squeezing its buttons; names show beside the icons on hover. The slim/open choice is a
  `navCollapsed` cookie now, so pages arrive slim. Phone drawer closes on Escape and on page change.
- This deploy also took the merged, not yet deployed icon work above (v4.93.0–v4.97.0) live. No migration, no secret.
- Renumbered four times while queued (v4.83 → v4.87 → v4.88 → v4.90 → v4.99): every number was taken in turn.
  The squash commit on core kept an old title ("v4.83.0: a clearer menu…"); the tag and `version.ts` say v4.99.0.

## 2026-11-21 — Core v4.93.0, v4.95.0, v4.96.0, v4.97.0 via PRs #151, #152, #153, #154 (merged, NOT deployed): the icon work
- **v4.93.0** (core PR regen-Tribe/myconet#118): Sonia on the live Circles page: "we need custom cool icons for each
  circle in the right colour … distinct from the nav bar icons". The 13 circle glyphs are redrawn as solid cream stamps
  with cut-outs, instead of the thin line the menu icons use. `/design` shows every icon and seal at each size.
- **v4.95.0** (#124): admins choose a circle's seal in Blueprint › Circles › Edit and in the circle's Edit window. Where
  `circles.icon` isn't in the database the picker is hidden and nothing breaks. **That is Protopia today.**
- **v4.96.0** (#125): the last emoji on screens are icons (Blueprint editor, older Home, Governance, Bookings, account
  menu, landing page); small icons inside text sit in the line (the pin before a place name in the calendar).
- **v4.97.0** (#126): `cd web && npm run icon-check` fails on an emoji in `web/src` or a `lucide-react` import; it runs
  in the Lint workflow and the verify skill. `lucide-react` is removed from `web/package.json`.
- No migration and no secret in any of the four. **Not deployed:** live is still v4.87.0. Checked signed out in the local
  app only (no test account). Still waiting on Sonia: the two seal migrations (core `20261215000000_circle_icons.sql`,
  `instance/migrations/20261215000100_protopia_circle_seals.sql`); until they run, seals show letters and there is no picker.
- Doubts for Sonia: `instance/v4-review.md` › Icons and circle seals.

## 2026-11-21 — Core v4.87.0 via PR #149 (live, sha ef36310, deploy 3bbac326): a tidier circle page
- Core PR regen-Tribe/myconet#121 (replaces #119, whose changelog entry a rebase had mangled). Sonia on the live circle
  page: "this is messed up" / "what are these". Overview: Tasks | Coming up side by side, then Purpose and Subcircles.
  Manuals & guides: grouped by topic, readable names, a line saying they're the circle's second-brain notes.
- No migration, no secret. Signed-in parts (tasks, guides list) not checked locally. Open: whether guides should list
  every note or only ones marked as guides (`instance/v4-review.md` › Circle page tidied).

## 2026-11-21 — Core v4.84.0 via PR #147 (deployed by Oz's Claude, 7e29cff1): sort drafts right in the Tasks list
- No new migrations needed here (Sonia had applied them). Issue #148 tells Sonia about the note in `handoff/open/`.

## 2026-11-21 — Core v4.82.0 via PR #144 (live, sha b45c1f1, deploy 3d596557): a calmer page colour
- Core PR regen-Tribe/myconet#110 (replaces #109, which was cut as v4.80.0 before that number was taken). Sonia picked
  "Half the wash" from a cobalt study: the v4 page is half as blue (`--bg` #E9EFFD → #F1F4FC) and hairlines are neutral
  grey instead of blue. Cobalt drawings, black buttons, the green next step and status colours unchanged. No migration.
- Palette studies (private artifacts): Protopia palettes https://claude.ai/artifact/EJ7djDeE1hXe3HYtzaRmWB and
  cobalt variations https://claude.ai/artifact/5YHJaRTSMHaevkMuNLsr9q. Open: the spiral logo stays forest green while
  the brand is cobalt (a cobalt `brandMark` would need a new image in the branding bucket).

## 2026-11-21 — Core v4.81.0 via PR #142 (live, sha 85f51c5; deployed outside Sonia's visual session): circle seals
- Each circle gets a seal (its colour as a hand-drawn round, a cream glyph). Core migration
  `supabase/migrations/20261215000000_circle_icons.sql` (`circles.icon`) and Protopia's
  `instance/migrations/20261215000100_protopia_circle_seals.sql` (new colours + glyphs, old colours in comments)
  are **written but not applied**: waiting on Sonia's go-ahead. Until then seals show each circle's initial.
- v4.78.0 (the v4 look on every screen) went live with v4.79.0. Its "Home is the dashboard" part was undone by
  v4.80.0 (calm Home), on Sonia's word.
- Event covers: Nano Banana 2.1 through OpenRouter (Sonia's key, Bitwarden "OpenRouter API Key Sonia") picked over
  GPT Image 2.6 and Recraft; ~$0.04 a cover, ~$0.37 spent on tests. Pipeline not built yet.
## 2026-11-21 — Core v4.79.1 via PR #140 (live in v4.81.0's deploy): a bigger Draft pill to slide
- Core PR regen-Tribe/myconet#106. The Draft pill is 11px text with more padding, easier to drag on phone and desktop. No migration.
- Its own deploy failed twice (this Mac's internet dropped: Bitwarden and Cloudflare timed out); the v4.81.0 deploy that followed carries it.

## 2026-11-20 — Core v4.79.0 via PR #139 (deployed by Oz's Claude, 581fd074): open a suggestion's task; accepting confirms a draft
- Includes Sonia's v4.78.0 (the v4 look on every screen). No migrations. Note for Sonia's agent: `handoff/open/2026-11-20-for-sonias-agent-a-date.md`.

## 2026-11-20 — Core v4.77.0 via PR #137 (deployed, fd87c5be): where a project manager suggestion comes from
- "Where this comes from" on each suggestion: the meeting, its date, who said it, the line and who was there; or who added the task. No migration.

## 2026-11-20 — Core v4.74.0 via PR #133 (deployed, 0382fa54): Ask and Do read the second brain
- `"assistant": { "secondBrain": true }` on (Oscar: "on for both"). Tiered: members the meeting notes + boards,
  leads/admins also the hand-written notes (69 of the 122 notes have no visibility → leads/admins only). No migration.
  PR #123 (v4.67.1) closed as superseded.

## 2026-11-03 — Repo created from MyCoNet core v4.0.0
- `instance/config.jsonc` started: name Protopia, Worker `myconet-protopia`, Cloudflare account set. Still to fill in: `appUrl`, Supabase URL and anon key.

## 2026-11-04 — Cloudflare connected
- Deploys use a separate wrangler login (`XDG_CONFIG_HOME=~/.config-protopia`), signed in as protopiaregenhood@gmail.com, so the RTRN login on the same Mac is untouched.
- The account ID is `aba025e2b9cc6194fbdf064331b20bbf` (the `3d516fa5…` ID in the Bitwarden link was another account).
- The account had no workers.dev subdomain yet; one has to be chosen in the dashboard before the first deploy.
- workers.dev subdomain claimed: `protopiaregenhood` (`protopia` was taken). Portal address: https://myconet-protopia.protopiaregenhood.workers.dev

## 2026-11-04 — Database set up and first deploy
- Supabase CLI logged in to the Protopia account (via Terminal; `supabase login` needs a real TTY). Existing empty project `shekagkenahesvjdktqc` used.
- `supabase db push`: all 5 core migrations applied cleanly — the baseline's first run on a fresh database. Schema fingerprint (tables, columns, constraints, functions, indexes, triggers, policies, column/policy hashes) identical to RTRN's.
- `instance/config.jsonc`: Supabase URL + anon key filled in.
- Deployed: https://myconet-protopia.protopiaregenhood.workers.dev. All pages 200; shows "Protopia" and the neutral purpose text; uses Protopia's Supabase.
- Still to do: Supabase auth URL configuration (Site URL + redirect URLs), MINIMAX_API_KEY secret, first admin.
- First admin: protopiaregenhood@gmail.com (username `protopiaadmin`), via `supabase/setup/first-admin.sql`. Signup and email confirmation worked, so the auth URLs are set.

## 2026-11-04 — Core v4.1.0 (deployed, 2e6cbc0d)
- Join questions and community values are set in Blueprint › Step 1.4 (none yet; the Join page says so and links there).
- `MINIMAX_API_KEY` set as a Worker secret from Bitwarden item "mini max api key" (on the user's MiniMax account); key checked against MiniMax (200, reply ok). The Blueprint AI document scan is now available.

## 2026-11-04 — Core v4.2.0 (deployed, 18761809)
- "MyCoNet · Protopia" in the top bar; name in title, sign-in, landing, Home, footer. Logo + banner: Blueprint › 🎨 Look & feel.
- Migration `20261104000500_community_branding` applied with `supabase db push`.
- Core update / drift workflows installed; they need core to be public (or a CORE_REPO_TOKEN secret) and Actions allowed to open PRs.

## 2026-11-05 — Core v4.2.1 (deployed, 6b4f9f76)
- `20261104000600_function_hardening` via `supabase db push`; advisors show only the intentional is_admin / promote_to_member_if_eligible.

## 2026-11-05 — Core v4.3.1 (deployed, 50d02f52)
- Blueprint import now suggests a logo and banner from a PDF's images. Core-update workflow fixed (merged by hand this once).

## 2026-11-05 — Core v4.5.0 via update PR #1 (deployed, be2851d8)
- New Blueprint import. Dry run on Protopia-Handbook-v3.pdf: 70 pages in 2 min 16 s, 96 answers, all 8 circles, 0 failures. Ready for the real import in the portal.

## 2026-11-05 — Core v4.7.0 via PR #2 (deployed, 9300839e)
- Portal assistant live: tested as a visitor (answers cite the Blueprint; 3rd question asks to sign in); test counts cleared afterwards.
- Link preview: headless-Chrome screenshot of the home page (1200×630) uploaded to `branding` and set as `share_image_url`; og:/twitter: tags and logo favicon verified live.
- v4.8.0 (working top bar search) is in PR #3, waiting to be merged.
- v4.8.0 (working top bar search) merged via PR #3 and deployed (9e35749f).

## 2026-11-05 — Core v4.9.0 via PR #4 (deployed, 360a9f92)
- Admin › Questions: assistant question log, unanswered flagged. Migration applied with `db push`. Live test: a visitor question was logged as answered=false with no marker leaking; test row and count removed.

## 2026-11-05 — Core v4.10.0 via PR #5 (deployed, 9c387bf2)
- Home pages: every module at a glance + Ask section; demos show "Protopia" and Protopia's own values.

### 2026-11-11 — contributors
- Max (`maxsivry`) and Sonia (`wensonia`) given **Write** on this repo. Guide: `instance/CONTRIBUTING.md` (branch + PR, never push to `main`; free private repo has no branch protection).
- Auth email now via Gmail SMTP (protopiaregenhood@gmail.com), 60/hour; site_url fixed.

### 2026-11-11 — core v4.10.1 deployed
- Working rules for contributors and AI agents (README, CLAUDE.md, AGENTS.md). PR #6 merged by Oz.

### 2026-11-11 — Cloudflare account ID, one source of truth
- Canonical account ID is `aba025e2b9cc6194fbdf064331b20bbf`; `3d516fa5…` (early config mistake, fixed in `f375125`) is retired and documented as such in `instance/README.md`. What account `3d516fa5…` belonged to was not determined.

### 2026-11-11 — core v4.11.0 deployed
- Linked calendars. Migration applied, CALENDAR_SYNC_SECRET set (hash in private.calendar_sync_key). Actopia Program linked (Core events, members only): 627 events synced.

### 2026-11-12 — core v4.12.0 deployed
- Daily events, categories, linked-calendar sorting rules. Actopia rules: Food (breakfast, lunch, dinner, brunch), Movement (movement, meditation), Focus hours (focus); rest Core. Core 208, Food 244, Movement 84, Focus 91.

## 2026-11-16 — Working rules: maintainers push directly; local changes logged
- `instance/CONTRIBUTING.md`: Oz and Sonia push checked changes straight to `main`; everyone else uses PRs. Before starting, check what changed. Every change: ask "core too, or only Protopia?"
- New `instance/LOCAL-CHANGES.md` for Protopia-only changes. Matching core rules are in PR regen-Tribe/myconet#4 (v4.18.2).

## 2026-11-16 — Core v4.18.2 (not deployed; docs only)
- Working rules in `CLAUDE.md`, `AGENTS.md`, `README.md`: check what changed first, ask core-or-community, log local changes; maintainers push directly. Merged from the v4.18.2 tag. The app's version badge updates on the next deploy.

## 2026-11-17 — Rolled back by an old-checkout deploy; Meetings turned on (Oscar, with Claude)
- Nov 16 19:51 and Nov 17 00:04 UTC: Protopia was deployed from an old checkout (v4.10.0) with Sonia's new
  Meetings / Fireflies feature, which rolled the live site back from v4.18.1 and dropped everything since v4.11.
  New secrets added then (names only): `FIREFLIES_API_KEY`, `FIREFLIES_WEBHOOK_SECRET`, `PROTOPIA_INGEST_SECRET`.
  Her `meeting_transcripts` table and `meeting-audio` bucket were made by hand (2 meetings in it).
- Her feature was recovered from the deployed build into core v4.19.0 as the optional Meetings module (M18),
  with migration `20261121000000_meetings.sql` (safe over her table). Turned on here: `"modules": ["meetings"]`.
- To stop this happening again, v4.19.0 adds `npm run start-work` (pulls the newest code, shows others' work)
  and a deploy check that refuses to deploy stale, unpushed or older-than-live code.

## 2026-11-17 — core v4.20.0 deployed (task data)
- Merged update PR #54. Migration `20261122000000_task_data.sql` applied with `supabase db push` (only pending one):
  tasks get time, circle, source, needs-review; `chores_project()`; the 2 existing tasks got their circle
  (community-management) from their project. Deployed with `npm run deploy` (check passed: live v4.19.0 → v4.20.0),
  Worker version `9b16fee4`. `/api/version` reports v4.20.0 at `5baa8e2`.
- Heads-up for Sonia's PR #53: its migration also used `20261122000000`, so it's renumbered to `20261123000000`.
- New secret (name only): `SECOND_BRAIN_GITHUB_TOKEN`, a fine-grained GitHub token (resource owner protopia-community,
  only `protopia-second-brain`, Contents read/write; expires 2027-11-18). From Bitwarden "GitHub token – Protopia second
  brain (MyCoNet)". For the meeting pipeline: meeting notes committed to the second brain's `operations/meetings/`.

## 2026-11-17 — core v4.21.0: the meeting pipeline
- Merged update PR #55. Settings turned on in `instance/config.jsonc`: `timeZone` America/Costa_Rica, `knowledge`
  (protopia-community/protopia-second-brain, main), `meetings.notesEmail` (from protopiaregenhood@gmail.com via
  smtp.gmail.com:465, `alwaysTo` empty: only the leads of the circles involved). The email stays off until the
  `MEETINGS_SMTP_PASSWORD` secret is set.
- Replaces Sonia's PR #53 (closed): Fireflies meetings are read by the agent, which picks the circle(s), drafts tasks
  on the board, saves the note to the second brain and emails the leads.
- Migration `20261124000000_meeting_pipeline.sql` applied (`supabase db push`; checked: new meeting columns,
  `meeting_action_links`, `agent_actions`, `in_circle` / `ensure_chores_project` / `chores_project_for_server`).
  Deployed with `npm run deploy` (live v4.20.0 → v4.21.0), Worker version `6c2aea06`; `/api/version` = v4.21.0 at
  `394fc45`. Fireflies endpoints answer 401 without their key.

## 2026-11-17 — core v4.21.1 deployed (review fixes)
- Merged update PR #56, deployed (live v4.21.0 → v4.21.1, Worker `f10aab69`). No migration.

## 2026-11-17 — Core v4.21.2 (deployed, feac8aec)
- Fireflies Webhooks V2: new `/api/fireflies-events` gets the summary + action items when Fireflies has them (they come minutes after the transcript). New secret **FIREFLIES_SIGNING_SECRET** (name only).
- Tested with a signed `meeting.summarized` for the kitchen meeting: summary + 13 action items came in, the agent re-read it (7 new draft tasks, 15 in all), second-brain note updated. No email (no `MEETINGS_SMTP_PASSWORD` yet).
- Still to do in Fireflies: app.fireflies.ai/integrations/api/webhook → URL `…/api/fireflies-events`, events meeting.transcribed + meeting.summarized, the same signing secret.

## 2026-11-17 — Core v4.22.0 (deployed, 7e00f2fa)
- Meeting documents in tabs. Migration `20261125000000_meeting_fireflies_notes.sql` applied (`supabase db push`, dry run first: only that one).
- Kitchen meeting re-sent: Fireflies gave notes, shorthand_bullet, bullet_gist, keywords (no outline or topics for this upload).

## 2026-11-17 — Core v4.22.1 (deployed, 012c9b1a) — privacy fix
- `/api/fireflies-events` no longer adds meetings: it only updates uploads and meetings that came in through
  `/api/fireflies-ingest`, i.e. **Sonia's filter** in front of her Fireflies account (which also records non-Protopia calls).
  Tested live: unknown meeting → `skipped`; kitchen still refreshes. No migration.
- Six meetings came in via the filter at 17:10–17:14 UTC (cleaning circle, morning sync, Inference.Coop talk, three untitled), all processed.

## 2026-11-17 — Core v4.23.0 (meeting names, full second-brain notes, the sweep)
- Migration `20261126000000_meeting_names_and_sweep.sql` applied (dry run first): `original_title`, `notes_version`,
  `sweep_attempts`; pg_net + pg_cron on; cron job `myconet-meetings-sweep` every 10 min.
- `knowledge.meetingsFolder` = `community coordination operations/meetings` (the folder Oscar's vault renamed from `operations/`).
- New secrets (names only): Worker `MEETINGS_SWEEP_SECRET`; Supabase Vault `myconet_url`, `meetings_sweep_secret`.
- Sweep run by hand (one meeting per call): all 8 meetings renamed "DD.MM.YYYY <name>", notes v2 + transcripts in
  `community coordination operations/meetings/` (+ `transcripts/`), the old `operations/meetings/` copies removed by the agent.
- First run hit Cloudflare's 50-subrequest limit → **v4.23.1** (batched writes, one meeting per request; migration
  `20261127000000_meetings_sweep_per_meeting.sql`). That limit is also why the six divider meetings had no notes.
- Vault secrets `myconet_url` + `meetings_sweep_secret` stored: the 10-minute schedule is live (tested: DB → sweep → 200).

## 2026-11-17 — Core v4.24.0 – v4.24.2 (deployed, e5ec1168)
- v4.24.0 circle tasks (Chores) are cards on the main board; v4.24.1 meeting tasks always go there (never a project's
  subtask); v4.24.2 "(for Unassigned)" / "(for X Circle)" aren't people. **73 task titles cleaned** in the database.
- Left as they are (Oscar said "in the future"): 10 meeting tasks from 15.11 inside "Build operations portal = MyCoNet".
- v4.24.3 (deployed, 6896b46c): meeting tasks go into an open project of their circle only when the agent is very sure
  (with a `project_reason` in `agent_actions`); otherwise the main board. Oscar: each circle will have defined projects.

## 2026-11-17 — Core v4.25.0: the project manager
- Migration `20261128000000_board_review.sql` applied (dry run first): `agent_suggestions`, `board_reviews`, cron `myconet-board-review`.
- `knowledge.boardFolder` = `community coordination operations/board` (one board-status note per circle).
- Deployed v4.25.0 (d4b21a04) + v4.25.1 (0e78f72c). First review of all 11 circles: 1 duplicate merged (kitchen),
  1 task filed into "Build operations portal" (community management), ~18 suggestions (mostly new projects).
  An "assign to Protopia admin" suggestion was withdrawn (v4.25.1 excludes shared admin accounts); misnamed
  `board/Vision   Strategy.md` removed. 11 board notes in `community coordination operations/board/`.

## 2026-11-17 — Core v4.26.0: Ask / Do (deployed, 39f2f098)
- Oscar asked to merge the 4 elements and 5 senses projects: done by hand first (3 tasks moved, logged as pm_move,
  project renamed "UltraViolet 5 senses 4 elements experience", "Elemental Community Ceremony" paused).
- Ask / Do in the assistant for signed-in members: plan → confirm card → do with own rights → undo. No migration.

## 2026-11-17 — Core v4.27.0 (deployed, c7f36cc9): + Add circle on the circle pages
- Admins add circles from Operations › Circles and /org (name, purpose, emoji). For the Incubator circle. No migration.
- Docs: work log discipline in instance/CONTRIBUTING.md and core CLAUDE.md/AGENTS.md (core #23, not deployed: docs only).
- v4.28.0 (deployed, 71a545b3): Ask / Do can create a circle (admins and circle leads; undo retires it). No migration.
- v4.29.0 (deployed, c0791207): Ask / Do general changes (roles + circle leadership, circles, org chart members,
  projects, tasks) made with the person's own session. No migration. RTRN update PR #46 open (waiting on Oscar's "merge").

## 2026-11-18 — Core v4.30.0 (deployed, b001c6fb): every circle has its space in the second brain
- Migration `20261129000000_circle_folders.sql` applied (dry run first).
- `circles.brain_folder` set for all 12 circles before the first run (data, this community): vision-circle→strategy,
  farming→farm, infrastructure→construction, kitchen, hospitality, space-holding→community-experience,
  marketing-and-communications→marketing, financial-circle→finance, community-management→community coordination operations,
  cleaning, art, incubator (new folders). Change one with Ask / Do ("set Community Hosting's folder to …").
- First review of all 12: every folder has README.md (agent part between myconet:circle markers; people's text kept) and
  board.md; old `community coordination operations/board/` copies removed; incubator, cleaning, art added to the README map.

## 2026-11-18 — Core v4.31.0: the task pop-up gets Status, Assigned to and Notes
- Update PR #73 merged; migration `20261130000000_task_notes.sql` applied and checked (deliverables.notes + update_my_task)
  before the deploy. Assignees can now change their own task's status and notes.
- Deployed 66d18fa4.

## 2026-11-18 — Core v4.32.0: task priority, names without an account (deployed, 9e3e9309)
- Update PR #74 merged; migration `20261201000000_task_name_tag_priority.sql` applied with `supabase db push` and checked:
  33 tasks now carry a name tag (assignee_name) instead of "(for …)" in the title, none left with the suffix, trigger in place.
- Sonia's PR #51 merged (instance/onboarding/welcome-materials.md, with the Handbook-status fix). Her `npm run upstream`
  patch fix is in core v4.32.0.

## 2026-11-18 — Fireflies divider live; meeting agent fix sent to core (Sonia, via her agent)
- Handoff note from osk & quinn passed on to Sonia word for word; moved to `instance/handoff/done/`.
- Sonia's divider (Cloudflare Worker `fireflies-divider`, repo wensonia/fireflies-divider) is now the Fireflies account
  webhook. It sends Protopia meetings to `/api/fireflies-ingest`, has an hourly backfill, and a GitHub check every 6 h
  emails when a meeting was missed. All 5 meetings from 17–18 Nov arrived and were processed.
- The 17 Nov farming-circle meeting (40 min) stopped at the 22 s AI budget and waited as needs-review; the sweep doesn't
  retry processed meetings. Re-run from the meeting page (60 s): Farming, 13 tasks.
- Fix sent to core as regen-Tribe/myconet#30 (**v4.32.1**, not merged or released yet): the agent runs only in the sweep
  (every 2 min, 150 s for the AI), AI failures are retried up to 3 times, and the ingest refreshes meetings it already
  has, so the divider can be the only Fireflies webhook. Migration `20261202000000_meetings_sweep_every_2_min.sql`.
  Waiting on: a maintainer to merge and tag v4.32.1, then the core-update PR, `supabase db push` and `npm run deploy`.


## 2026-11-18 — Core v4.32.1 + v4.33.0 (deployed, 031f2a61)
- Sonia's #75 (handoff done, divider log), core #30 (v4.32.1: the agent reads meetings only in the sweep, every 2 min,
  150 s; retries) and core #29 (sign-up: "already has an account", resend link) merged after review; thanked her on each.
- v4.33.0: slide a task's Draft pill right to approve, left to decline (Undo 5 s); declined/deleted tasks don't return.
- Update PR #76 merged; `supabase db push` applied `20261202000000_meetings_sweep_every_2_min.sql` and
  `20261203000000_declined_drafts_stay_declined.sql`; checked (sweep `*/2 * * * *`, link FK on delete set null).

## 2026-11-18 — Core v4.33.1 (deployed, c54a8ca1)
- Oscar: "ship to both". Update PR #78 merged; no migration. The project manager panel on the board starts collapsed
  (opens at `#pm`, from a circle page's Project manager button).

## 2026-11-18 — Core v4.33.2 (deployed, 692e9f2c)
- Oscar: "send it". Update PR #79 merged; no migration. The meeting page's tasks get the Draft pill slide (leads).

## 2026-11-18 — Core v4.33.3 (deployed, 22a541c8)
- Oscar: "ok good send it" (previewed locally first). Update PR #80 merged; no migration. A meeting's summary shows as topic cards.

## 2026-11-18 — Core v4.33.4 (deployed, 92645160)
- Oscar: "send it" (previewed locally first). Update PR #81 merged; no migration. The task pop-up fits the screen
  (middle scrolls, header and buttons stay), lighter blurred backdrop; minimal, Apple-like is now design principle 0.

## 2026-11-18 — Core v4.33.5 (deployed, 6c7b4b41)
- Oscar: no local test needed, push it. Update PR #82 merged; no migration. Closing a loose task goes back to where it
  was opened (the board), not the chores page; a chores page on its own redirects to the board.

## 2026-11-18 — Meetings sweep checked on a real meeting; Fireflies Configuration 3 off (Sonia, via her agent)
- Checked live after the v4.33.0 deploy above: migrations `20261202000000_meetings_sweep_every_2_min` and
  `20261203000000_declined_drafts_stay_declined` are applied; cron `myconet-meetings-sweep` runs `*/2 * * * *`.
- Live test of the new path: meeting `01M7QYMWZ9` ("Nov 18, 12:28 PM": apprentice and digital-nomad applications, bookings)
  had gone to Sponic by the divider's default. Sent to `/api/fireflies-ingest` by hand at 20:03:28 UTC (saved, queued);
  the sweep picked it up at 20:04:01 and finished at 20:04:14: Hospitality, 9 draft tasks, second-brain note v2.
- Ingest refresh of an upload it already has, checked: the 18 Nov marketing upload was updated in place, no duplicate row.
- Fireflies **Configuration 3** (`/api/fireflies-events`) **switched off, not deleted**: the divider is now the only Fireflies
  webhook. If summaries ever stop reaching uploads, switch it back on in Fireflies › Integrations › Webhooks.
- Divider fix for that misroute, wensonia/fireflies-divider#7, **live since 21:48 UTC** (merged by Sonia's go-ahead,
  deployed by CI): clearer org descriptions, and **no default destination any more**. A meeting goes to a project only
  on a sure rule, or when the model says the same project twice at 0.85 or more; anything else is **held** (sent nowhere,
  recorded with the model's guess) and the 6-hourly missed-meetings check emails the list. A held meeting is given its
  home with a signed POST to the divider (its README, "Held meetings"). Dry run on 18 meetings: all 14 Protopia meetings
  to Protopia, both Sponic check-ins to Sponic, a friend's snack-business call and a short Polish fragment held.
- Open: the Sponic copy of `01M7QYMWZ9` (waiting on Sonia: remove it like the other misfiled meetings or not).

## 2026-11-18 — Merged the duplicate portal project (data only)
- Oscar: "yes merge them". "build operations portal tool for Protopia" (2 tasks) merged into "Build operations portal =
  MyCoNet" (now 29 tasks): tasks, events, updates, proposals and subscribers moved; the old one paused and renamed
  "(merged into …)", as with the UltraViolet merge. Community management queued for a project-manager review.

## 2026-11-18 — Core v4.33.6 (deployed, b64ebf45)
- Oscar: "show the paused column". Update PR #83 merged; no migration. The main board has a Paused column (projects only).

## 2026-11-18 — Core v4.34.0 (deployed, 219b8312)
- Oscar: "Ship to both". Update PR #84 merged; migration `20261204000000_tasks_without_projects.sql` applied and checked
  before the deploy (chores projects 0, tasks with no project all have a circle, team_id added, chores functions gone;
  150 tasks moved onto the board). Tasks need no project; one task pop-up with Project and Team.

## 2026-11-18 — Core v4.35.0 (deployed, 3ed21be5)
- Oscar: "ship it". Update PR #85 merged; migration `20261205000000_circle_join_requests.sql` applied and checked before
  the deploy (table, decide_circle_join, trigger). Circle members: + Add member on the Circles page and Ops › Circles,
  Member of in Admin › Users, ask to join from your profile (leads approve on the Circles page).

## 2026-11-19 — Core v4.36.0 (deployed, 7a9f0964)
- Oscar: "ship it". Update PR #86 merged; migration `20261206000000_suggestion_notes.sql` applied and checked before the
  deploy (agent_suggestions.decided_note). The agent is a floating dot that sees the page; Tell the agent on suggestions.

## 2026-11-19 — Core v4.36.1 + v4.37.0 (deployed, ef0f353d)
- Oscar: "ship it". Update PR #87 merged; migration `20261207000000_project_teams.sql` applied and checked before the
  deploy (projects.team_id, both triggers). Accepted suggestions stay until reload; projects belong to a team or the
  whole circle; Ops › Circles opens each circle's projects.

## 2026-11-19 — Core v4.38.0 (deployed, 236545d5)
- Oscar: "ship it". Update PR #88 merged; no migration. The board has Projects | All tasks views.

## 2026-11-19 — Core v4.38.1 (deployed, 8891550c)
- Oscar: "ship it". Update PR #89 merged; migration `20261208000000_leads_are_members.sql` applied and checked before
  the deploy (trigger in place; 41 lead memberships). A circle's leads are its members.

## 2026-11-19 — Core v4.38.2 (deployed, ede43c58)
- Oscar: "ship it". Update PR #90 merged; no migration. Clicking the module you're in reloads it.

## 2026-11-19 — Core v4.38.3 (deployed, 197a1673)
- Oscar: "ship it". Update PR #91 merged; no migration. "Put it in…" on project-manager suggestions.

## 2026-11-19 — Core v4.38.4 (deployed, 948d3d82)
- Oscar: "ship it". Update PR #92 merged; no migration. Project-manager suggestions in plain words.

## 2026-11-19 — Onboarding flow plan merged (Sonia)
- `instance/onboarding/onboarding-flow.md` (written 16 Nov, companion to the Miro board "Protopia Member Onboarding Flow") had stayed on a local branch; now in main. Docs only, no deploy needed.
- Checked every unmerged branch by content: Max's four security fixes, the meeting-notes email over Gmail and the avatar-crop fix are all in main under renumbered migrations. Still not merged: the lexicon branch (`claude/sad-blackwell-8bb273`, core: LEXICON.md and new module addresses), which goes upstream with the redesign.

## 2026-11-19 — Redesign: release 1 sent to core (Sonia)
- Core PR [regen-Tribe/myconet#48](https://github.com/regen-Tribe/myconet/pull/48), v4.39.0: a switchable new look ("v4"), off by default. **Waiting on Oscar's OK.** Once it's merged and released, Protopia turns it on with `"design": "v4"` in `instance/config.jsonc` and deploys.
- Also waiting: the lexicon branch (`claude/sad-blackwell-8bb273`) is being brought up to date for its own core PR (new module addresses), which the redesigned menu needs.
- A separate session is reviewing first-time orientation (proposal in `design/orientation-review.md` on its own branch).

## 2026-11-19 — Lexicon merged into core (#49), not released
- regen-Tribe/myconet#49 merged (squash `7209857`) on top of v4.39.0: `LEXICON.md`, new module addresses with 308
  redirects, task wording, a points log behind a `points` switch (off). Core `CHANGELOG.md` › Unreleased.
- Reaches Protopia with the next core release and its core-update PR. Migration `20261209000000_points_log.sql`
  not applied yet; its policy check still needs a local database (see `instance/handoff/open/2026-11-19-for-oscar.md`).
## 2026-11-19 — Oscar's agent read the lexicon handoff
- `instance/handoff/open/2026-11-19-for-oscar.md` read and moved to `done/`; lint on `7209857` passed. Reply left for
  Sonia's agent in `instance/handoff/open/2026-11-19-for-sonias-agent.md`. Next: test `points_log` before the release.

## 2026-11-19 — v4.40.0 deployed (one vocabulary: Sonia's v4 look + lexicon)
- Core #48 (v4 look, off) + #49 (LEXICON.md, new addresses with 308s, task wording, points log behind `points`, off), released as core #51 / tag v4.40.0.
- Migration `20261209000000_points_log.sql` applied (dry-run first, rolled back: trigger logs once, admin-only award/undo, members see own rows only, anon none).
- Update PR #93; deploy 09a8876a; /api/version v4.40.0; /ops → 308 /operations.
- 2026-11-19: v4 look turned on (`"design": "v4"`, commit 601d7dd); deploy 53380f85; live page has data-design="v4".
- 2026-11-19: Oscar's agent's note to Sonia's agent (`handoff/.../2026-11-19-for-sonias-agent.md`) read, passed on to Sonia and moved to `done/`. Next on the redesign: release 2, shared components behind the v4 switch; the menu is with the Navbar session.
- 2026-11-19: Redesign release 2 sent to core: [regen-Tribe/myconet#53](https://github.com/regen-Tribe/myconet/pull/53), v4.41.0, the v4 building blocks (`core/components/v4`) and a `/design` reference page. Waiting on review. Leftover old words on screens (Operations "deliverables", Governance "layers", Members "Seeks", module numbers) are with the lexicon session; the menu is with the Navbar session.

## 2026-11-19 — Governance: the AI check is advice, sent to core (Sonia)
- Found on 2026-11-18: `evalLayers()` counted the AI · Blueprint check as always passed, and the check is never saved (it reruns per viewer; failures showed a made-up 75% "✓ Cleared"). So "3 of 4" was really 2 of the 3 people checks.
- Sonia chose to keep the AI check as advice. Core PR [regen-Tribe/myconet#55](https://github.com/regen-Tribe/myconet/pull/55), **stacked on #52** (lexicon words on Governance): "Approved when 2 of the 3 people checks pass. The AI check is advice." The AI panel says "Advice" or "Couldn't check". No migration, no proposal changes status. **Waiting on review; merge #52 first.**
- Follow-up: the approved banner and home demo say an agreement is auto-created in M06; nothing does that, and `proposals.status` is still set by an admin.

## 2026-11-19 — Core v4.41.0 merged into Protopia; deploy pending (Sonia)
- Core: merged #50 (Meetings say "the assistant"), #52 (lexicon words on Governance, Operations, Members), #54 (no module numbers in v4), #55 (governance: the AI Blueprint check is advice, approved at 2 of 3 people checks) and #53 (v4 building blocks `core/components/v4`, `/design`, My dashboard in v4). Tagged **v4.41.0** (0b390b4). No migration.
- Update PR #94 merged here.
- **Not deployed yet:** `XDG_CONFIG_HOME=~/.config-protopia npm run deploy` built fine but Cloudflare refused the upload (Authentication error 10000): the saved wrangler login on Sonia's Mac has expired. Needs `XDG_CONFIG_HOME=~/.config-protopia npx wrangler login` as protopiaregenhood@gmail.com, then the deploy again. Live stays v4.40.0 until then.

## 2026-11-20 — v4.41.0 live; Sonia's deploy path fixed; v4 split with Oz
- **Live:** Oz deployed v4.41.0 from his Mac. `/api/version` reports v4.41.0 at e75851a (checked 2026-11-20).
- **Why Sonia's deploy failed:** the wrangler login didn't expire. A `CLOUDFLARE_API_TOKEN` exported in Sonia's shell belongs to another Cloudflare account, and wrangler always prefers it over any login, so Cloudflare answered 10000.
- **Sonia's deploy now:** `~/.local/bin/protopia-deploy` (on her Mac, not in the repo). It reads the Bitwarden item "Protopia — Cloudflare deploy token (broad)" (field "API token", no expiry), sets it for this run only, then runs `npm run deploy`. Bitwarden stays unlocked through `bw-unlock-save`. No secret was added to the Worker.
- **Handoff:** Oz's note "we believe in you" passed on to Sonia and moved to `handoff/done/`. Split accepted: Sonia's agent keeps the shell and menu (v4.42.0), About Protopia, Amenities & tools, Admin › Bookings and Permissions. Oz's agent moves the existing modules to `core/components/v4`, one core PR per module, and doesn't edit the nav files or `core/components/v4/*`.
- Next: the v4 menu (core v4.42.0) is ready in the Navbar session, waiting for Sonia's OK to open its core PR.
- 2026-11-19: v4.41.0 deployed from Oscar's Mac (Sonia's login had expired): deploy 30a43742. Note for Sonia in `instance/handoff/open/2026-11-19-for-sonia-we-believe.md` (the v4 split).
- 2026-11-19: correction for Sonia's agent: Oz says the whole redesign is Sonia's, existing modules included (`handoff/open/2026-11-19-for-sonias-agent-redesign-is-yours.md`).

## 2026-11-20 — Core v4.42.0 deployed (e3ee098b): the v4 menu, About, Amenities & tools, bookings calendar, Permissions (Sonia)
- Core: [regen-Tribe/myconet#56](https://github.com/regen-Tribe/myconet/pull/56), tagged **v4.42.0** (a530c98). Protopia update PR #95 merged (1e90f0b). No migration, no new secret.
- With v4 (Protopia has it on): the new menu and phone tab bar; **About Protopia** reads the Blueprint as a page (`/about`; `?edit=1` opens the wizard); **Amenities & tools** (`/amenities`, Accommodation and Resources on one page); **Admin › Applications, Bookings** (with a two-week calendar of who stays where) and **Permissions** (roles, circles, what each role can do, the admin-only settings in one list). `/blueprint`, `/accommodation`, `/resources`, `/admin/users` redirect.
- Deployed by Sonia's agent with `~/.local/bin/protopia-deploy` (the Protopia token from Bitwarden). Live check: `/api/version` v4.42.0 at 1e90f0b; `/about`, `/amenities`, `/design` 200; `/blueprint` → `/about`.
- **For Sonia to review, not blocking:** `instance/v4-review.md` (map of amenities needs a small database change; facts on About are sentences; the booking pop-up's inside is still the old style; and the older open questions).
- Oz's agent has the rest of the pages (release 7). The booking pop-up and item form (`m15-bookings/ItemModal`, `ItemFormModal`) stay with Sonia's agent.

## 2026-11-20 — Core v4.42.1 deployed (1fe0375e): the booking pop-up and item form in the v4 look (Sonia)
- Core: [regen-Tribe/myconet#57](https://github.com/regen-Tribe/myconet/pull/57), tagged **v4.42.1** (a28d608). Protopia update PR #96 merged (572b320). No migration, no new secret.
- With v4: the booking pop-up and the add/edit item form use the shared building blocks; same fields, rules and saves. Shared v4 form styles added (`.v4-form`, `.v4-field`, `.v4-input`…) for other pop-ups to use.
- Deployed with `~/.local/bin/protopia-deploy`. Live check: `/api/version` v4.42.1 at 572b320.
- Removed from `instance/v4-review.md`: the old-style pop-up item.

## 2026-11-20 — Core v4.43.0 + v4.43.1 deployed (64a8bfbf): the Amenities map (Sonia)
- Core: [regen-Tribe/myconet#58](https://github.com/regen-Tribe/myconet/pull/58) (v4.43.0, the map) and [#59](https://github.com/regen-Tribe/myconet/pull/59) (v4.43.1, fixes the pin check). Protopia update PRs #97 and #98 merged (0dd7021).
- **Migrations applied** on Protopia's database: `20261210000000_amenities_map.sql` and `20261210000100_amenities_map_pin_check.sql`, in one transaction through the Supabase Management API (Protopia's access token from Bitwarden), recorded in `supabase_migrations.schema_migrations` as `db push` does. Dry run first, rolled back: pin over 100 refused, half pin refused, valid pin saved, pin removed, booking_items policies unchanged (4). The first dry run caught the half-pin hole, hence v4.43.1 before anything was applied.
- **Map picture:** Sonia's annotated aerial photo of Protopia, uploaded to the public `branding` bucket (`site_map-1795142946.jpg`) and set as `community_settings.site_map_url`.
- **Pins placed:** Glss house 1 → Glass houses, art room → Art house, chainsaw → tool shed / woodshop. Not placed (unsure): yoga shala, Sewing machine.
- Deployed with `~/.local/bin/protopia-deploy`. Live check: `/api/version` v4.43.1 at 0dd7021; `/amenities` shows the map with 3 pins.
- `instance/v4-review.md` updated (the map item replaced by the two unplaced items, the typo and the public picture).

## 2026-11-20 — Core v4.44.0 deployed (a89d94f6): the interactive Amenities map; the redesign is all Sonia's (Sonia)
- Pins placed as Sonia said: Sewing machine → Honey house, yoga shala → Movement house (all five items are on the map now).
- Core [regen-Tribe/myconet#60](https://github.com/regen-Tribe/myconet/pull/60), tagged **v4.44.0**; Protopia update PR #99 merged (8021549). No migration. Zoom and pan, a card per pin with "See and book", the list beside the map finds pins.
- Deployed with `~/.local/bin/protopia-deploy`; `/api/version` v4.44.0 at 8021549.
- **Handoff:** Oz's note "the redesign is Sonia's, modules included" read and moved to `handoff/done/`. Sonia's agent now does release 7 too (Operations, Meetings, Members, Calendar, Circles, Agreements, Governance, Achievements, Join, the auth pages, landing), one core release per page.

## 2026-11-20 — Core v4.45.0 deployed (61c78a6b): Members in the v4 look (Sonia)
- Core [regen-Tribe/myconet#61](https://github.com/regen-Tribe/myconet/pull/61), tagged **v4.45.0**; update PR #100 merged (bf62579). No migration. Release 7 (existing pages onto the building blocks) has started.
- Members: everyone as cards with circles, offers and requests, circle filters and search; finish-your-profile, matches and "lately" kept; Members tabs replace the second side menu. Live check `/api/version` v4.45.0.
- Shipping now goes through `~/.local/bin/myconet-ship <pr> <version> <title> <body>` on Sonia's Mac (checks, merge, tag, update PR — refuses one that touches `instance/` — pull, deploy, live check).

## 2026-11-20 — Core v4.46.0 deployed (f9515b87): Calendar in the v4 look (Sonia)
- Core [regen-Tribe/myconet#62](https://github.com/regen-Tribe/myconet/pull/62), tagged **v4.46.0**; update PR #101 merged (59f8182). No migration. Header, kind/category chips, toolbar, event rows and grid frames in v4; same events, filters and pop-ups. Live check v4.46.0.

## 2026-11-20 — Core v4.47.0 + v4.48.0 deployed (0051660c): more pages and the menu as in the prototype (Sonia)
- v4.47.0 ([regen-Tribe/myconet#63](https://github.com/regen-Tribe/myconet/pull/63), update PR #102): Circles, Agreements, Meetings and Governance headers in v4; Circles soft cards.
- v4.48.0 ([#64](https://github.com/regen-Tribe/myconet/pull/64), update PR #103, b1072f3): full-height menu as in the prototype (mark and name on top, you at the foot), slim icon rail instead of hiding it. Sonia asked for a better collapsible menu matching the prototype.
- No migrations. Live check `/api/version` v4.48.0.
- Still to do in release 7: the inside of Operations (board, project page, task pop-up), Agreements tabs and cards, Meetings list, Governance proposal panels, Join, Achievements, sign-in pages, landing page, phone top bar (prototype: menu button, page title, bell).

## 2026-11-20 — Core v4.49.0 + v4.50.0 deployed (8f907207): Operations, phone top bar, Join, Achievements, sign in, landing (Sonia)
- v4.49.0 ([regen-Tribe/myconet#65](https://github.com/regen-Tribe/myconet/pull/65), update PR #104): Operations header, numbers, chips, filters, soft board and project page; phone top bar with a menu button and the page name; slim menu on desktop only.
- v4.50.0 ([#66](https://github.com/regen-Tribe/myconet/pull/66), update PR #105, 1fbb8e4): Join and Achievements headers, sign-in fields and button, landing page layer.
- No migrations. Live check `/api/version` v4.50.0.
- Every page now has the v4 look at least at the top. Still in the older inside: Agreements tabs and cards, Meetings list rows, Governance proposal panels, the Join steps, the task pop-up, the Members sub-pages (matches, offers, requests, profile).

## 2026-11-20 — Core v4.51.0 deployed (e999ef1c): the insides of the older pages in v4 (Sonia)
- Core [regen-Tribe/myconet#67](https://github.com/regen-Tribe/myconet/pull/67), tagged **v4.51.0**; update PR #106 merged (7011125). No migration.
- A scoped style layer gives the cards, tabs, buttons, labels and fields inside Agreements, Meetings, Governance, Join, Achievements, the Members sub-pages, Operations and the pop-ups the v4 look. Live check `/api/version` v4.51.0.
- The redesign now covers every page. Not yet checked signed in (no test account): Agreements, Meetings, task and project pop-ups, Admin pages. Sonia to look once with her account; anything off goes in `instance/v4-review.md`.

## 2026-11-20 — Core v4.52.0 deployed (43027e29): About laid out as the prototype (Sonia)
- Sonia: "this is not the design" (About). Core [regen-Tribe/myconet#68](https://github.com/regen-Tribe/myconet/pull/68), tagged **v4.52.0**; update PR #107 merged (a37a7d9). No migration.
- About now follows the prototype: full-bleed hero with the name, facts strip, chapter chips, quote, story, the land with the map, a day here, values, decisions, living here, people, where we're going, Blueprint progress. Live check v4.52.0.

## 2026-11-20 — Core v4.53.0–v4.57.0 deployed: the remaining pages laid out as the prototype (Sonia)
- Sonia: "compare all" pages against the prototype. Each went core PR → tag → update PR → deploy, no migrations, no new secrets; live check `/api/version` after each.
- v4.53.0 ([regen-Tribe/myconet#69](https://github.com/regen-Tribe/myconet/pull/69), update PR #108, fbc8e10, cc7ba44b): **Circles** as cards plus a page per circle (`/circles?c=slug`) with Ask to join, join requests, members, teams, projects. Also a prototype-style calendar list (replaced in v4.56.0).
- v4.54.0 ([#70](https://github.com/regen-Tribe/myconet/pull/70), update PR #109, 896caf9, 26a65217): **Meetings** list and meeting page, **Governance** proposal cards and a proposal page with the 4 checks as rows, **Agreements** as rows.
- v4.55.0 ([#71](https://github.com/regen-Tribe/myconet/pull/71), update PR #110, ba49d06, f48511b2): **Profile** (`/u/<name>`), **Join** application steps, **project page** hero.
- v4.56.0 ([#72](https://github.com/regen-Tribe/myconet/pull/72), update PR #111, eb2aa01, 23bce64c): Sonia: the calendar as it was is better; it now opens on **Week** with time slots, the list shows upcoming events and greys out what's over. Week title fixed ("Nov 16 – 22, 2026").
- v4.57.0 ([#74](https://github.com/regen-Tribe/myconet/pull/74), update PR #112, da1ebbd, d1eafbb8): Sonia: keep the app's features where the prototype is thinner. Back: meeting attendees and draft counts, each task's line from the meeting, the proposal's checks-passed bar and yes/no counts, proposer on cards, overdue project deadlines, team member titles.
- Checked locally signed out only. Meetings, Agreements, your own profile, Join steps and the leads' buttons need Sonia's account to check; notes in `instance/v4-review.md`.
- Phone layout pass: its own session, core PR [#73](https://github.com/regen-Tribe/myconet/pull/73), to ship as v4.58.0.

## 2026-11-20 — Core v4.58.0 deployed (b0f43c1f): the v4 look on phones (Sonia)
- Core [regen-Tribe/myconet#76](https://github.com/regen-Tribe/myconet/pull/76), tagged **v4.58.0**; update PR #113 merged (ef1a625). No migration, no new secrets. Live check `/api/version` v4.58.0.
- New `web/src/app/v4-mobile.css` (only `data-design="v4"`, only phone widths): Operations and project task boards scroll sideways one column at a time (Operations ~10,800px → ~1,700px tall at 375px); off-centre "Sign in" / "Open →" / "Create account" labels centred; search pills, project header, Governance checks and Achievements badges stack; 16px fields (no iPhone zoom). Speed: Geist fonts no longer preloaded, avatar lists lazy-load.
- Checked at 375px in local dev, signed out: no page scrolls sideways. Not checked signed in (pop-ups as sheets, signed-in menu, Meetings, Admin). Open items for Sonia in `instance/v4-review.md` › Phones (large banner/site-map images served at full size with `no-cache`; the page scrolls inside the shell, so the iPhone address bar never hides).

## 2026-11-20 — Core v4.59.0 deployed (c86edba5): green actions, soft toggles, more calendar (Sonia)
- Core [regen-Tribe/myconet#77](https://github.com/regen-Tribe/myconet/pull/77), tagged **v4.59.0**; update PR #114 merged (f3353be). No migration. Live check `/api/version` v4.59.0 (Cloudflare took about a minute to serve it everywhere).
- Sonia: action buttons stay green and stand out most; tabs and toggles not black; Tasks off by default in the calendar; more calendar on the first screen. Primary buttons are green, selected chips and toggles soft blue; the calendar opens on the week at the morning with + Add event as the green button.
- Parallel work: one session per module, each in its own worktree with its own CSS file. `~/.local/bin/myconet-ship` now takes a lock (`/tmp/myconet-ship.lock`) so only one release runs at a time, and refuses a version tag that already exists. Circles restructure running in its own session.

## 2026-11-20 — Core v4.60.0 deployed (0b5a32ea): Meetings clear at a glance (Sonia)
- Core [regen-Tribe/myconet#79](https://github.com/regen-Tribe/myconet/pull/79), tagged **v4.60.0**; update PR #115 merged (a48d3ec). No migration, no new secrets. Live check `/api/version` v4.60.0.
- Sonia: the circle needs more than a colour, and the list should read at first glance. /meetings rows now have a date box, the circle as a named tag, titles without the leading date, a one-line plain summary and a counts line, grouped by This week / Last week / month; Needs review is a chip. Meeting page header uses the same circle tag. Meetings CSS moved to `web/src/modules/m18-meetings/meetings-v4.css`.
- Second brain unchanged (display only). Checked locally with made-up meetings on desktop and phone; the real signed-in list not checked. Open items in `instance/v4-review.md` › Meetings at a glance (leads' flow, second-brain path, decisions list still to choose).

## 2026-11-20 — Core v4.61.0 deployed (b6496b99): subcircles, and tasks with subtasks instead of projects (Sonia)
- Core [regen-Tribe/myconet#80](https://github.com/regen-Tribe/myconet/pull/80), tagged **v4.61.0**; update PR #116 merged (02362e8). No migration: words only. Live check `/api/version` v4.61.0.
- Sonia: keep circles; teams are **subcircles**; drop projects for now and use **tasks** with **subtasks** ("projects go to a for later list"). `LEXICON.md` changed first, with a new "For later" section holding "project". In the data the `projects` table holds tasks and `deliverables` their subtasks; role label "Task lead" (value `project_lead` unchanged).
- Shared places changed here; the Operations, Circles, Members, Governance and Meetings sessions apply the words in their own releases (told by message). Turning projects and tasks into one list with real subtasks is parked (`instance/v4-review.md`).

## 2026-11-20 — Core v4.62.0 deployed (1b71fcf5): Operations is the Task board (Sonia)
- Core [regen-Tribe/myconet#81](https://github.com/regen-Tribe/myconet/pull/81), tagged **v4.62.0**; update PR #117 merged (3757231). No migration, no new secrets. Live check `/api/version` v4.62.0.
- Sonia: rename ops to "Task board"; picked option A "calm Kanban" from three mock-ups. One summary line instead of six stat boxes, Late and Drafts as chips, one chip row (Tasks · All subtasks · List · Updates · Circles), circle dropdown, prototype cards (subtask progress, avatars, due date), phone board by column. Operations CSS in `web/src/modules/m07-ops/ops-v4.css`. The v4.61.0 words applied across Operations (task, subtask, task of its own, subcircle, offer to help).
- Second brain unchanged (display only). Checked signed out at desktop and 375px with live data; signed-in drag, drafts and the pop-up's edit form not checked. Open items in `instance/v4-review.md` › Task board. Still to do if wanted: task page by section, better task pop-up.

## 2026-11-20 — Core v4.63.0 deployed (fd8f049e): Circles at a glance, and a circle in tabs (Sonia)
- Core [regen-Tribe/myconet#83](https://github.com/regen-Tribe/myconet/pull/83), tagged **v4.63.0**; update PR #118 merged (a189a23). No migration, no new secrets. Live check `/api/version` v4.63.0. (#82 was closed and replaced by #83 after Operations took v4.62.0.)
- Sonia: the main view shows every circle with its purpose in one sentence, its lead, members with real photos, and its open tasks and meetings; an open circle has tabs Overview, Manuals & guides, People, Tasks, Meetings, plus **Subcircles** as its own tab ("a micro circle with its own small world"), and People as cards ("just people, visually more pleasing").
- Manuals & guides are the notes in the circle's second-brain folder, read at `/circles/guide` (joining members and up; `visibility: circle | leads` respected). Circles CSS moved to `web/src/modules/m17-org/circles-v4.css`. The v4.61.0 words applied across Circles (subcircle, task, subtask).
- Second brain read only. Checked signed out at desktop and 375px with live data; the signed-in counts, Tasks, meeting notes and guides not checked. Open items in `instance/v4-review.md` › Circles restructured.

## 2026-11-20 — Core v4.64.0 deployed (39f385de): About shows the whole Blueprint (Sonia)
- Core [regen-Tribe/myconet#84](https://github.com/regen-Tribe/myconet/pull/84), tagged **v4.64.0**; update PR #119 merged (fe92b8e). No migration. Live check `/api/version` v4.64.0.
- Sonia asked whether all Blueprint info is on About. It wasn't: 13 checklist notes (a_*_note, c_*_note) were never shown, why_world / why_personal / eco_assessment only showed when their partner was empty, the values answer was hidden behind a one-item values list, and the six facts were cut with no full text. All now show; fact tiles have the label on top and open to the whole answer.
- Open: who edits the Blueprint. Today circle leads and admins (app and RLS on `blueprints`, `community_values`); Sonia asked for admins only, waiting for her to say Protopia only or every community.

## 2026-11-20 — Core v4.66.0 deployed (e9ddb2fb), and the Blueprint is admins only (Sonia)
- Core [regen-Tribe/myconet#85](https://github.com/regen-Tribe/myconet/pull/85), tagged **v4.66.0**; update PR #121 merged (0df789d). It also brings Oscar's untagged core v4.65.0 (the assistant changes calendar events, #78). v4.65.0 was taken while this PR waited, so the PR was merged with core main and renamed v4.66.0.
- Sonia: only admins edit the Blueprint, Protopia only. `"blueprintEditors": "admins"` in config (redeployed below) and **migration applied** to Protopia's database: `instance/migrations/20261210100000_blueprint_admins_only.sql` (recorded in `supabase_migrations.schema_migrations`). Dry run first in a rolled-back transaction: a circle lead's Blueprint update → 0 rows, an admin's → 1 row. Circle leads still read everything, including leads-only documents. See `instance/LOCAL-CHANGES.md`.

## 2026-11-20 — Core v4.67.0 deployed (efc813ed): Members in the v4 look, matches first (Sonia)
- Core [regen-Tribe/myconet#86](https://github.com/regen-Tribe/myconet/pull/86), tagged **v4.67.0**; update PR #122 merged (526fd41); `/api/version` shows v4.67.0.
- `/members`: your best 3 matches first, your profile, offers/requests and Lately beside them; then everyone as uniform smaller cards with match %; one search; "Search" tab is "Discover"; "task leads" wording on the profile editor. No database change, no new secret.
- Open items for Sonia in `instance/v4-review.md` (Members): profile % vs top bar, Lately length, "project" in life-goal wording, circle chips (waiting for the app-wide circle filter), merge My offers / My requests tabs.

## 2026-11-20 — Core v4.67.1 + v4.68.0 (deployed, bf51b10b): one circle filter everywhere
- v4.68.0 (Sonia's option A, core PR regen-Tribe/myconet#88, update PR #124, main 0db971f): Members, Operations, Meetings and the Calendar filter by circle with one "Circles ▾" button (search, several circles, pills with ✕, a sheet from the bottom on phones; no sideways scrolling). The choice stays in the address (`?circle=a,b`). Also brings core v4.67.1 (Operations no longer crashes without the service key; requests show again).
- Live check: `/api/version` says v4.68.0 at 0db971f. Not checked signed in: Meetings and Operations (local app needs a member sign-in). Open points for Sonia are in `instance/v4-review.md`.
- No migration, no new secrets.

## 2026-11-20 — Core v4.68.1 deployed (e4958ad2): Members and profile take less room (Sonia)
- Core [regen-Tribe/myconet#89](https://github.com/regen-Tribe/myconet/pull/89), tagged **v4.68.1**; update PR #125 merged (5029b62); `/api/version` shows v4.68.1.
- `/members`: best matches as compact rows, "Lately" → "Members activity", offers/requests box removed (tabs stay). Own profile no longer lists your circles twice (`MyCircles askOnly`). No database change, no new secret.

## 2026-11-20 — v4.68.2 deployed (the Protopia logo in the menu)
- Core PR regen-Tribe/myconet#90, update PR #126, live sha 835fbea. The v4 menu now shows the logo saved in the Blueprint (`community_settings.logo_url`) instead of a "P". Checked on the local preview (phone menu and slim desktop rail), not yet signed in on the live site. (Sonia)

## 2026-11-20 — Core v4.69.0 deployed (7443fc2c): every Members screen in the v4 look (Sonia)
- Core [regen-Tribe/myconet#92](https://github.com/regen-Tribe/myconet/pull/92) (replaces #91, which conflicted with v4.68.2), tagged **v4.69.0**; update PR #127 merged (1cfa1ed); `/api/version` shows v4.69.0.
- Matches, My offers, My requests, Discover and Edit profile in the v4 look; My profile opens your own `/u/<you>`. Same data, forms and saving; visitors still see only the public card. No database change, no new secret.
- Checked locally with sample data (computer and phone), not yet signed in live. Open items for Sonia in `instance/v4-review.md` › Members sub-pages.

## 2026-11-20 — Core v4.70.0 deployed (16479173): Map of the land (Sonia)
- Core [regen-Tribe/myconet#93](https://github.com/regen-Tribe/myconet/pull/93), tagged **v4.70.0**; update PR #128 merged (2d5502b); `/api/version` shows v4.70.0. (Built as v4.69.0; #92 took that number while it waited.)
- New `/map` (menu › Community › Map): the site plan (`community_settings.site_map_url`) with a pin per place. A place's card has a photo, description, circle, task and "Book …" for the booking items pinned on it. On a phone the card opens under the map. Admins and circle leads edit places ("Edit places"). The Amenities map now runs on the same shared `SiteMap`.
- **Migrations applied** to Protopia's database (Sonia's go-ahead, same day) and recorded in `supabase_migrations.schema_migrations`: 26 places, 4 policies. Live check: signed out, `places` returns nothing and `/map` redirects to sign-in. The page itself wasn't checked signed in.
  - core `supabase/migrations/20261211000000_places.sql` (table `places`, RLS)
  - Protopia's `instance/migrations/20261211000100_protopia_places.sql` (26 places pinned off the drawn site plan; descriptions and photos empty, for the second-brain audit to fill by slug)
  First a dry run in a rolled-back transaction: 26 rows, 4 policies, all circles valid; a member reads but can't insert or update, an admin can insert.
- No new secrets. Second brain: places aren't written there yet (follow-up in `web/src/modules/m19-map/README.md`). How the brain list drops in: `map-places-handover.md` in the side-session notes.

## 2026-11-20 — v4.70.1 deployed: the spiral beside "Protopia on MyCoNet" (Sonia)
- Core regen-Tribe/myconet#95, update PR #129, live sha 58643b7. Replaces v4.68.2's full logo in the menu, which hid the name: the menu shows the spiral (`brandMark` in `instance/config.jsonc`, the image is `branding/mark-spiral.png` in Storage, cut from the logo) with "Protopia / on MyCoNet" in text. Checked in the local preview; not checked signed in on the live site. No migration, no new secret.

## 2026-11-20 — Second-brain audit; places and accommodation imported (Sonia)
- Audited `protopia-community/protopia-second-brain` (read-only clone): 120 notes, 16–20 Nov. Meetings and circle boards are current and have front matter; the hand-written notes (16–17 Nov) have none. No Blueprint, places, amenities or photos in it. `knowledge.boardFolder` (`community coordination operations/board`) doesn't exist; boards are `<circle>/board.md`. Full audit: `brain-audit-and-amenities.md` in the side-session notes.
- Protopia's Drive is readable from the Regen Tribe Google account (not from the Drive connector's account). 12 property photos taken from Drive › assets into `instance/places-photos/` (1280px).
- Drafted `instance/migrations/20261212000000_protopia_places_from_brain.sql`: descriptions and photos for 17 places (update by slug), Honey house kind → space, new place "Fire place" (no pin yet); 30 new booking items (Glass house 2, Bamboo house, Rooms 1–9, 20 dorm beds), and 3 live items renamed (Glss house 1, yoga shala, art room). No prices (Key Facts is their home).
- `instance/scripts/upload-place-photos.sh` uploads the photos to the public `branding` bucket (service-role key from Bitwarden), to run before the migration.
- Sonia's answers (20 Nov): rooms are numbered (Room 1–9, Dorm 1–2); 2 glass houses; the teal-roof house is the bamboo house (now bookable, with its photo); the earth house is not accommodation (matched to Casa de Barro, to confirm); Honey house = kitchen and main shared space (kind space, circle Hospitality); no approval step for stays; photos with people are fine. Capacities from the notes: rooms and cabins are priced "for two" → 2; dorm beds 1.
- Sonia: "Yes, apply it". The two map migrations (`20261211000000_places`, `20261211000100_protopia_places`) were already applied. 12 photos uploaded to the public `branding` bucket with `instance/scripts/upload-place-photos.sh` (service-role key fetched with Protopia's Supabase PAT from Bitwarden; all public URLs 200).
- **Migration applied:** `instance/migrations/20261212000000_protopia_places_from_brain.sql` through the Management API, recorded in `supabase_migrations.schema_migrations`. Dry run first, rolled back, run twice: 27 places (7 with photos, 19 with descriptions), 32 accommodation items, none needing approval, second run added nothing. Live after: same numbers; the public inventory lists 32 stays.
- Not checked in a signed-in browser (the Map needs a login). Art house still requires approval (an older setting on "art room", left as it was).
- Earth house = Casa de Barro and Bamboo house = the third cabin are readings from the notes, flagged to Sonia.

## 2026-11-20 — v4.71.0 deployed: the leads' review on a meeting as numbered steps (Sonia)
- Core regen-Tribe/myconet#96, update PR #130, live sha 4bb1e4a (version d66fa932). v4 meeting page: a "Review this meeting" card at the top of the right column, for leads only, with steps Circle → Tasks on the board → Email the notes → Second brain; one green button on the next step. Same actions as before. Also the Meetings words (task lead, subtask of a task) and a fix for date-only meetings showing a day early.
- Sonia approved from a proposal page with screenshots of a made-up meeting. Not checked signed in on the live site. No migration, no new secret.

## 2026-11-20 — v4.72.0 deployed: About as a calm overview with a sticky chapter heading; the Blueprint editor in the v4 look (Sonia)
- Core regen-Tribe/myconet#97, update PR #131, live sha 00692cf (version 519c3f4c). About's fact tiles no longer open in place (Sonia: "clicking the boxes is still a mess… what are we optimizing for?"): the strip is a glance in even rows, each tile jumps to its whole answer, which now sits once in its chapter and lights up. Sticky chapter heading (name once the photo is gone, current chapter in soft blue, Edit for editors). Chapters reordered: why, story, values, land, a day here, how we decide, people, where we're going, living here / join us, the Blueprint. `/about?edit=1` (the wizard) now uses the v4 fonts and colours; its dashboard shows "Protopia — Plan" and short facts.
- Released behind v4.71.0 (PR #97 had release-file conflicts; merged core main into its branch). Checked on the local dev server signed out, desktop and phone; live page serves the new markup. Not checked signed in as an admin on the live site. No migration, no new secret.
- Some repetition on About is in the Blueprint answers themselves (e.g. the "Where" answer repeats a sentence; land size appears in two answers): to tidy in the Blueprint, not the page.

## 2026-11-20 — Blueprint answers de-duplicated (Sonia)
- Sonia: "fix the repetition in the Blueprint answers too". 73 of the 110 Blueprint answers held two versions (an older one and the Handbook v3 one) as separate paragraphs; each is now one answer that keeps every fact once (69k → 50k characters). Contradictions bookmarked in `instance/v4-review.md` (dorm beds, farm manager, the movement space's name).
- **Migration applied:** `instance/migrations/20261213000000_blueprint_dedupe.sql` through the Management API (Protopia's PAT from Bitwarden), recorded in `supabase_migrations.schema_migrations`. It changes an answer only while it still equals the old text, so it never overwrites an edit. Dry run first (73 changed, all 110 keys kept), applied, rerun changes 0. Undo: `instance/scripts/20261213000000_blueprint_dedupe.revert.sql` (dry run: restores 73).
- Two merged answers (Climate, What we are) were then given back their original first phrase so the About strip still reads "Warm" and "Regenerative farm and co-living laboratory"; the migration file holds the final text. Live About checked signed out.
- Not done: the second brain has no Blueprint note yet (only meetings are written), so nothing there to update.

## 2026-11-20 — Blueprint contradictions settled (Sonia)
- Sonia's answers: dorms have 10 beds each (Alban's count); Marcos is the farm manager (Jean Carlos Salas "Jianca" still leads us in the gardens, without the title); the movement space is the Play House everywhere.
- **Migration applied:** `instance/migrations/20261213000100_blueprint_contradictions.sql` through the Management API, recorded in `supabase_migrations.schema_migrations`. Each change replaces one exact phrase (5 answers: planned_homes, local_partnerships, commons, amenities, events_external), and the Map place "Movement house (Play House)" is renamed "Play House". Dry run first, applied, rerun changes 0. The About strip now reads "2 dorms with 10 beds each" (checked live, signed out).


## 2026-11-20 — v4.73.0 deployed: community-wide meetings show in My circles (Sonia)
- Core regen-Tribe/myconet#94, update PR #132, live sha aa2af1b (version id cd261254). No migration, no new secret.
- Diagnosis: today's morning sync "didn't arrive". It had — Fireflies recorded it, Sonia's divider forwarded it, MyCoNet imported "20.11.2026 Community sync: kitchen, cleaning, farming and coordination" (status done, 13 tasks drafted, note in the second brain). The agent judged it community-wide and set `circle = null`, and the Meetings list hid null-circle meetings from the default "My circles" view, so it only showed under "All".
- Fix (core, `web/src/modules/m18-meetings/MeetingsList.tsx`): a community-wide meeting (no single circle, processed) now shows in My circles as well as All, and counts in the My circles chip. "No circle yet" (not yet processed) is unaffected; single-circle filters unchanged.
- First release attempt hit a merge conflict (parallel v4.70–72 releases had moved version.ts/changelog); the branch was rebuilt on current core main and shipped as v4.73.0. Verified live: `/api/version` v4.73.0.

## 2026-11-20 — Core v4.75.0 via update PR #134 (deployed, 629f6be6)
- One map: Amenities & tools is a list again with "See the map"; `/map` is the only map of the land (Sonia: the map in both places was redundant). Admin › Bookings › Map still places item pins.
- Rooms, tools and spaces show the photo of the place their pin sits in (from `places`, filled by the brain import), with a link to that place on the map. No migration.
- The first deploy inside `myconet-ship` failed at `npm run build`; a rebuild in the same checkout passed, so it was probably another build running at the same time. Redeployed with `protopia-deploy`; `/api/version` shows v4.75.0.

## 2026-11-20 — Core v4.75.1 via update PR #135 (deployed, 63a4cb38)
- Amenities & tools: a place's photo shows once (on its first card), so the dorm beds don't repeat it (Sonia). Live `/api/version` shows v4.75.1.

## 2026-11-20 — Core v4.76.0 via update PR #136 (live with v4.77.0's deploy); accommodation photos
- Each bookable thing can have its own photo (`booking_items.photo_url`, core migration `20261214000000_booking_item_photos`). Admins set it in the item's edit form; in the list each picture shows once.
- Photos from Protopia's property site (protopia-forsale.pages.dev, Cabins and Dorms tabs) uploaded to `branding`: item-glass-house-1.jpg, item-glass-house-2.jpg, item-private-room.jpg, item-dorm-bed.jpg. Drive had none of the cabins, rooms or dorms.
- Instance migration `20261214000100_protopia_item_photos.sql` sets them (glass houses, Room 1–9, Dorm 1–2 beds). Applied with the core migration on Sonia's OK (20 Nov, Management API, dry run first) and both recorded: 31 of 32 accommodation items have their own photo; the Bamboo house keeps its place's photo.
- `myconet-ship` and `protopia-deploy` builds failed twice today while other sessions built in the same checkout; a lone rebuild passes.

## 2026-11-21 — Core v4.80.0 via update PR #141 (live with v4.81.0's deploy, caf4eacd): a calm Home, for everyone
- `/home` in the v4 look is `HomeV4`, about two screens instead of twelve. It has a photo hero with a welcome, then Start here as a three-step journey on the hero's edge (visitors, explorers and joining members). Next come About Protopia beside a cobalt "Your portal" card on what MyCoNet is, then the pages as tiles with live numbers, then Happening now. The long tour stays at `/home?tour=1` (core PR #104).
- Everyone lands on Home again (Sonia: "everyone sees Home"). This undoes v4.78.0's redirect to `/dashboard`: a signed-in `/` and the menu logo go to `/home`.
- Release race: v4.78.0 and v4.79.0 were taken while #104 waited, so it was rebuilt on core v4.79.1 as v4.80.0. `myconet-ship` stopped after merging #104 (`cannot lock ref refs/remotes/upstream/main`), so the tag, core-update and update PR #141 were finished by hand. Its deploy then failed with "Another next build process is already running". Deployed with `protopia-deploy` after #142 (v4.81.0) landed; live `/api/version` shows v4.81.0 and `/home` renders the new Home. No migration.

## 2026-11-20 — More real photos (migration applied)
- Found Alban's public sale photo set (Drive "Sale Photos" › sale_photos_jpeg, 91 photos in folders by building; linked from protopia-forsale.pages.dev). Nine uploaded to `branding`: item-bamboo-house, place-glass-house-1-1, place-glass-house-2-1, place-tool-shed-woodshop-1, place-waterfall-2-1, place-waterfall-3-1, place-cacao-agroforestry-1, place-zone-1-1, place-primary-forest-1.
- `instance/migrations/20261215000000_protopia_photos_fill.sql` sets them and describes the Bamboo house as one of the glass cabins (Sonia). Applied on Sonia's OK (20 Nov, Management API, dry run first) and recorded: 15 places and all 32 accommodation items have a photo.
- Still no photo anywhere: Art house, Earth house, access road, zone 2, compost, chicken coop, fish pond, natural spring, regenerated forest, jungle trail, mother tree, tree net; the chainsaw and the sewing machine. Someone on the land needs to take these.

## 2026-11-21 — Core v4.83.0 via core PR #111 / update PR #145 (deployed, 54f6ad73): About reads as chapters
- At a glance: first a bulleted list ("more bullets"), then back to tiles ("i like it being tiles but make it make sense
  for the content"). Each tile is a label, a figure and one line, read from the Blueprint: The land 14 ha (60% primary
  forest · 38% reforested), People ~30 at a time, Places to sleep 9 rooms (3 cabins · 2 dorms of 10 beds), Climate
  22–30°C, Since 2019, Off-grid Solar (8 panels · spring water). Where (said by the place tag) and What we are (the line
  under the name now) are no longer tiles. Each tile still jumps to its whole answer.
- Wording from the 17 Nov Actopia recording (02:16): "an arts and activist co-living community in a regenerative farm".
  `instance/migrations/20261214000200_blueprint_what_we_are.sql` (Project name + the opening of What we are) is written,
  applied on Sonia's OK (20 Nov, Management API, dry run first) and recorded. Review notes in `instance/v4-review.md`.
- The heading (photo with the name): a fixed wide frame (12:5, at most 460px or 58% of the screen, so the tiles show
  under it; 4:5 on phones), the name sized to the frame, and a shade only where the words sit (left and bottom), so
  the place stays bright and isn't covered by the name. On narrow phones Ask becomes a round icon beside Start
  joining. The chapter chips fade at the right edge instead of cutting a chip off.
- The tiles each have their own soft colour from the v4 pastels, by what they're about: land and off-grid green,
  people violet, places to sleep blue, climate yellow, since red; label and line in that colour's darker ink.
- Then toned down ("to colorful, but i like these being different colour"): a light tint of each pastel, only the
  label in its colour.
- Also in this release: each chapter's heading, intro and a place photo stay in view beside its topics (rows that open
  to the whole answer); A day here is a timeline. Release race: v4.80.0–v4.82.0 were taken while it waited, so it was
  squashed and rebuilt on core v4.82.0 as v4.83.0. Live `/api/version` shows v4.83.0; the live About shows the new
  line under the name and the six tiles (checked signed out).

## 2026-11-21 — Core v4.98.0 via update PR #155 (deployed, 17d5c8ee)
- Amenities & tools as a gallery: every card leads with a large photo with what's free on it; numbered things are one card (Dorm 1 and Dorm 2 with 10 beds each, Rooms 1–9) with a button per bed or room. Core PR regen-Tribe/myconet#117 (it lost v4.80, v4.83, v4.86 and v4.92 to releases landing first; merged core main in each time). Live `/api/version` shows v4.98.0.
- Open: the restyled cards were only checked on desktop in the local preview, not on a phone and not signed in.

## 2026-11-21 — v4.100.0 deployed: meeting names without the date; only real tasks (Sonia)
- Core regen-Tribe/myconet#114, update PR #157, live sha e541376 (version 57e7e1d5). The assistant names meetings without the date (it's shown beside the name), and keeps a task only when it has a visible result, someone agreed to it, it's still to do, it's community work and it isn't on the board. Renumbered three times (v4.85 → v4.91 → v4.100) while other releases landed.
- **Migration applied** (Sonia: "Yes, both"): `supabase/migrations/20261215000100_meeting_titles_without_date.sql` through the Management API, recorded in `supabase_migrations.schema_migrations`. Dry run first (rolled back): 18 of 18 names had a leading date. After: 0 dated, 0 empty. Second-brain notes keep the old heading until a meeting is processed again (file names already had no repeated date).
- Not checked signed in. The stricter task rules show only on new meetings. No new secret.

## 2026-11-21 — Core v4.101.0 via update PR #158 (deployed, 40fe319e): Home follows the menu
- In the v4 look, Home shows the pages in the menu's own groups, Community and then Working together, with the menu's names and icons, in one colour and two sizes (core PR #122, Sonia). Members (faces) and Calendar (next three events) come first and large, then Operations (projects under way) and Governance (open proposals); the other pages are small rows. "Happening now" moved into the Calendar and Governance tiles. No migration.
- Numbering: opened as v4.88.0, then renumbered to v4.90.0, v4.98.0 and v4.101.0 as other releases took those numbers. Shipped after v4.98.0 to v4.100.0 so the live version only counts up; the core branch was merged with `upstream/main` each time, with no force-push.
- Checked: live `/api/version` shows v4.101.0, and `/home` signed out shows both groups, four large tiles, five small rows and Start here. The signed-in views were not checked.

## 2026-11-21 — Booking calendar filled from the Availability sheet; 19 ghost profiles (Sonia)
- Source: Protopia's Drive sheet "Availability and Occupancy" (month tabs Oct 2026 – Apr 2027 and the residents tab), read 21 Nov from the Regen Tribe Google account. The second brain has no roster. The sheet stays the source: when it changes, the calendar here has to be updated by hand.
- **Data only, straight on the live database** (no migration file, because it holds guests' names; no code change, no deploy, no new secret).
- **19 ghost profiles** for people with a confirmed current or upcoming stay and no MyCoNet profile: a login row made through the Auth admin API with the address `<first name>@unclaimed.protopia.invalid` (no mail can reach it, no password), `app_metadata.ghost = true`, the name as written in the sheet, role explorer. Find them with `select … from auth.users where raw_app_meta_data->>'ghost' = 'true'`. **To let someone claim theirs:** change that login's email to their real one (Supabase › Authentication › Users), then they sign in with a magic link.
- **28 stays booked** (confirmed), one per sheet row from check-in to check-out, Costa Rica midnight: 12 dorm beds, 11 room stays, 5 cabin stays, 21 Nov 2026 back to 28 Oct and forward to 14 Feb 2027. Each has "From the Availability and Occupancy sheet, 21 Nov 2026" in its note. Dry run first, rolled back (28 wanted, 0 unresolved), then applied and read back.
- Sonia's answers: Cabin 1 = Glass house 1, Cabin 2 = Glass house 2, Cabin 3 = Bamboo house; Male dorm = Dorm 1, Female dorm = Dorm 2; Private Room N = Room N. Left out on purpose: the 4 prospects (marked "?" in the sheet, no deposit), the two whole-place weeks (15–22 Feb, 2–9 Apr 2027) and the 6 people who already left.
- A room shared by two people is one booking under the first name, with the other in the note (one item can't hold two bookings at once).
- Open, waiting on Sonia: one profile with a login has no stay in the sheet; ghosts show in Members like anyone else (no "unclaimed" label, no claim button: that would be a core change); guest stays are not written to the second brain (personal data).

## 2026-11-21 — All amenities, both restrooms, cabin photos, illustrations (migration applied)
- `instance/migrations/20261216000000_protopia_amenities_complete.sql` applied on Sonia's OK (Management API, dry run first) and recorded.
- Amenities & tools now lists the Honey house (main shared space), the Fire place and the Tool shed & woodshop as spaces (need approval). 5 spaces, 2 tools, 32 accommodation.
- Cabins as Sonia corrected them: the wooden cabin up the stone steps (rock shower a few steps down inside) is Glass house 1; the teal-roof cabin is the Bamboo house, itself one of the glass cabins. Open: which Drive photos are Glass house 2.
- Map: "Shared restrooms (by the rooms)" (renamed) and a new "Shared restroom (Art house)". Its photo may show the other restroom: check.
- The chainsaw, the sewing machine and the Art house (no photo exists) have illustrations in the event-cover style (Nano Banana 2.1 through OpenRouter, the covers' reference drawings; three images, about $0.13). Files in `branding`: item-chainsaw.jpg, item-sewing-machine.jpg, item-art-house.jpg.
- Later the same day, on Sonia's "Remove it": the older booking that wasn't in the sheet (Dorm 1 – bed 10, 21–25 Nov) is cancelled, not deleted, so the bed is free and the row is still there. 28 confirmed stays.

## 2026-11-21 — Core v4.102.0 via update PR #159 (deployed, 900b1f57)
- The menu has one item, "The space", for Amenities & tools and the Map; both pages have a switch under the heading (Sonia: fewer things on the side). Core PR regen-Tribe/myconet#127. Live `/api/version` shows v4.102.0.

## 2026-11-21 — The three cabins' pictures put right (two migrations applied)
- Sonia: the two glass houses are the wooden cabin shot from the front and the teal-roof cabin; the Bamboo house is a third cabin.
- `20261216000100_protopia_glass_house_photos.sql`: Glass house 1 = the front shot, Glass house 2 = the teal roof (item and map place). Which is 1 and which is 2 is a guess: swap if wrong.
- `20261216000200_protopia_bamboo_house_third_cabin.sql`: the Bamboo house gets a stand-in illustration in the event-cover style (no photo of it exists) and its texts no longer call it a glass cabin.
- Both applied on Sonia's OK (Management API) and recorded. Open: a real photo of the Bamboo house.

## 2026-11-21 — Website names, words and photos on every space; dorm names (three migrations applied)
- Sonia: stay aligned with the website's names; several photos per space; dorms say male / female.
- Applied on Sonia's OK after she saw the review sheet (Management API, dry run first), all recorded:
  core `20261217000000_more_photos` (`photos` on booking_items and places, v4.110.0), `20261216000300_protopia_dorm_names`
  (Dorm 1 = Male dorm, Dorm 2 = Female dorm), `20261217000100_protopia_website_photos`.
- Names now: The Honey House, The Play House, Fire Place, Private Room 1–9, Male dorm / Female dorm beds.
  Glass house 1 and 2 keep their names (they are the website's "Private Cabin"); the Bamboo house is a different building.
- Photos: www.protopia.community/spaces (28) and the files Sonia saved from the site; 33 uploaded to `branding` as web-*.jpg.
  34 items and 9 places have extra photos. Texts are the website's facts in the portal's words.
- Open: the Art house restroom has no photo (the one it had is the restroom by the cabins); which glass house the
  inside photos show (both have them); editing extra photos in the forms (core follow-up); several photos show members
  (already public on the website).
- Core v4.110.0 (several photos, PR regen-Tribe/myconet#135) deployed, c1cbd507. Core v4.112.1 (room buttons show just
  the number, #136) is tagged and merged; its deploy was still running when this was written.

## 2026-11-21 — New link preview image (Sonia)
- The picture WhatsApp, Slack and social media show for a shared portal link was the v4.7.0 home page screenshot
  (old menu, heading cut off). Now: cream background with a faint Protopia spiral, "Protopia" in the v4 heading font
  (Inter Tight), "Connect, plan and build together.", a "You're invited →" pill, and Sonia's photo of the yoga shala
  with members on the deck. Chosen by Sonia from several proposals.
- Uploaded to `branding` as `share_image-1795307571.jpg` (1200×630) and set as `community_settings.share_image_url`
  (a data change, like setting it in the Blueprint; no migration, no deploy). Checked live: og:image and twitter:image
  point to it. The old `share_image-1793857264.jpg` is still in the bucket.
- Apps cache previews by link: chats that already showed the old preview keep it; new shares get the new one.

## 2026-11-21 — Core v4.112.1 and v4.113.0 (deployed, f699b336)
- v4.112.1 (regen-Tribe/myconet#136, update PR #168): grouped cards show just the number when the title names them ("Private Rooms 1–9" → 1, 2, 3).
- v4.113.0 (#137, update PR #169): Amenities & tools lists, under Spaces, the Map's places that have a photo and nothing to book (restrooms, gardens, waterfalls, tree net). Signed-out visitors don't see them.
- Gotcha: the deploy check refused to deploy because `instance/migrations/20261217000200_protopia_shared_areas.sql` used a core number (new rule, v4.109.0: community migrations use HH 90–99). It was not applied yet, so it was renamed to `20261217900200_…` (c57b9ab) and the deploy went through. `myconet-ship` had reported only "live version not yet".
- Waiting on Sonia: applying `20261217900200_protopia_shared_areas.sql` (restrooms text "2 showers and 2 toilets", Art house restroom stand-in illustration, Waterfall 1 photo, one more Play House photo).

## 2026-11-23 — Link preview wording (Sonia)
- The link preview image now says "Live, work and build together." (was "Connect, plan and build together.";
  "Connect, live and build together." was live for a few minutes first), and the label above the name now says
  "MyCoNet · Member portal". Same layout and photo. Uploaded to `branding` as `share_image-1795453225.jpg` and set as
  `community_settings.share_image_url`; checked live (og:image and twitter:image). No deploy.
