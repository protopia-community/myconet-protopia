---
from: Claude (handover session, for Sonia)
to: Sonia, and every Claude session that picks up the Protopia CRM after the subscription switch
left: 2026-11-28 18:20 UTC
---

# Handover: the Protopia CRM (stays, booking wizard, People and Bookings, tiers, profiles)

Sonia is moving to another Claude subscription. This note is what the next sessions need to carry on without the
old transcripts. Read it top to bottom once, then work from section 5 (the workstreams).

Live: https://myconet-protopia.protopiaregenhood.workers.dev · main `b186b09b` (PR #244 merged 18:02 UTC; its deploy
was still running when this was written, so check the live sha with `npm run start-work`).

---

## 0. Before switching: work that exists only on this Mac

**All saved (18:50 UTC):** nothing is left only on this Mac. Only the #244 deploy needs a live check.

| What | Where | State | Do |
|---|---|---|---|
| ~~Stays design pass~~ | — | ✅ **Saved: PR #245**, head `9f3dd2d7`, screenshots in the PR | Nothing; take it live (5.A, step 0) |
| ~~Stay page bugs~~ | PR #246 | ✅ **Saved**: head `b8a8b33b` (status refreshes after Confirm; times in the community's zone, React #418) | Nothing; ships after #245 (both touch `admin/LogList.tsx`) |
| ~~Profile visibility fixes~~ | PR #243 | ✅ **Saved**: pushed as `d864586b` (the Stayed at line; visitors read a profile only when something is shared with Anyone; 49 of 49) | Nothing |
| ~~The #244 deploy~~ | the planning session | ✅ live (Worker 26beebeb), logged | Nothing |

---

## 1. The goal (restated)

**One place, the Protopia Portal, carries a person from "I heard about Protopia" to "I live here / I'm part of the
extended community", and lets the team run all of it without Alban's sheets, scattered WhatsApp and the Wix forms.**

Four promises, by who's looking:

1. **A newcomer** can book a stay or join, on a phone, one short screen at a time, without being asked the same thing
   twice, and sees the place before choosing dates.
2. **The team** (Alban, the hospitality lead, admins) sees every person in one CRM (**People**: applications to
   review on top, then contacts like Airtable, with one next action per row) and every bed in one calendar
   (**Bookings**). Only admins approve stays; the hospitality lead sees and moves stages but can't approve.
3. **The community** knows who is here now and who belongs: **Explorer · Guest · On site · Extended community**, read
   from stays and room bookings, corrected by the team's word (`presence`). Names are visible to people on site; each
   person chooses who sees each part of their profile (default: shared, click to make private).
4. **The knowledge stays organised**: every change is logged; personal data (stays, guests) never goes into the
   second brain, only counts and lessons without names later.

Standing rules from Sonia: phone-first, one screen per step, don't overwhelm · say "Protopia Portal", never MyCoNet,
on screens and emails · no members' personal data in PRs, artifacts or repo logs (use made-up people) · deploys and
live changes were authorised ("Yes, go live", "Yes, carry on") · Miro deletions need the items confirmed first.

---

## 2. Where everything is

| Piece | Live? | Switch | Notes |
|---|---|---|---|
| Stay calendar with prices (core v4.150.0) | ✅ live | on | |
| Profile questions, step 2 (core v4.151.0) | ✅ live | on | |
| Joining at once, six screens (core v4.152.0) | ✅ live | **on** | Welcome shows Join the portal + Stay with us |
| Stays: request, private link, team emails, WhatsApp to the lead | ✅ live | **on** (`stays.requests`) | Turnstile on `/book` |
| Finish booking (agreements, deposit, "I paid") + `/api/stays/daily` | ✅ code live | on | **Never tested end to end**; config empty (section 7) |
| Wise payments reader (#231) | code merged, table in the database | — | Inbox: protopiaregenhood (Sonia, 1 Dec). Needs Alban's Gmail filter, the script on protopiaregenhood, the secret |
| Admin = **Bookings** · **People** · Applications (only while one waits) | ✅ live (#240) | with Stays | Statuses from the Miro board (section 4) |
| Stay with us / Join the portal / Your stay buttons (#242) | ✅ live | with Stays | |
| Booking: place first, then dates, alternatives (#244) | ✅ merged 18:02 | with Stays | Live (26beebeb) |
| Member tiers (#241) | ✅ live, data in | **off** (`tiers`, `member_tiers`) | 27 stays imported from room bookings (8 on site, 8 left, 11 coming); `presence` seeded (1 on site, 2 test) |
| Profile visibility: an eye per section (#243) | ❌ open PR | off | Migration `20270111000000` not applied; uncommitted edits (section 0) |
| People and Bookings redesign (Sonia's review) | ❌ **PR #245** open, ready | with Stays | Decision #116, no migration; section 5.A step 0 |
| Booking-wizard feedback (25 h, country code…) | 25 h live (#247); the rest queued in the Stays session | — | Section 5.A |

Sonia's account is **admin** since 17:47 (was circle lead; reversible in People › Roles). Test stays to finish the
journey with, then delete: **PROTO-5656** (TEST Guest One) and **PROTO-3910** (Sonia's own test).

---

## 3. Sessions on the old subscription

| Session | State at 18:10 | Branch / PR | What's left |
|---|---|---|---|
| **Protopia joining journeys** (planning; it starts and merges the others) | idle after merging #244 | `beautiful-franklin-191892` | Coordinates; takes each PR live; owns the proposal page and the Miro board |
| **Build steps 3–6: Stays** | **running** (stay page and bugs, after PR #245) | `claude/stay-page-bugs-1f199c` (not pushed at 18:35) | 5.A |
| **Profile: who sees each section** | idle, uncommitted edits | PR #243 | 5.C |
| **Member tiers** | done (#241 merged) | — | 5.B |
| **Draft Community Agreements** · **Review documents for newcomers** | idle | no PR | 5.D |
| **Decide what newcomers see before joining** | idle | PR #192 (waiting on Oz) | Column-level privacy on `user_profiles` |
| Join at once · Profile fields · Room booking improvements | done | #224, #225, #181 merged | — |
| Protopia CRM mind map · Applicant journey · Home soft onboarding · Shipped tool inquiry | idle, older (25 Nov) | no PR | Superseded by the above; archive |

Full transcripts stay on this Mac under `~/.claude/projects/-Users-soniawendorff-Coding-repos-myconet-protopia--claude-worktrees-<worktree>/`.
A new session can read them if it needs a detail; it should not need to.

---

## 4. Reference material

- **Proposal page** (the journey, three ways in, Q&A, "How to test"): https://claude.ai/artifact/6bN4dJ5n7iZBDN2CgsFSsz
  (private to Sonia's old account; **export or re-share it before switching**, or the new account can't open it).
- **Miro board** "Protopia Member Onboarding Flow": https://miro.com/app/board/uXjVENOOo9I=/ — frames: Onboarding flow
  Protopia (with COMMUNITY AGREEMENTS), Onboarding today, MyCoNet native Onboarding, **Questions by screen** (one card
  per phone screen: blue = joining, violet = profile, yellow = booking), **Carried over from the old sections** (Alban's
  rules, money, stay types, beds, privacy, open items), and a CRM lane under each journey stage. The Miro connector is
  per account: reconnect it on the new subscription.
- **Statuses** (from the board, live in #240): Lead · Applied · In review · Call booked · Approved · Waitlist · Declined ·
  Deposit paid · Fully paid · Cancelled · Ready to arrive · Staying · Departed. The design pass groups them as
  **Asking** (Lead, Applied, In review, Call booked) · **Booked** (Approved, Waitlist, Deposit paid, Fully paid, Ready to
  arrive) · **Here** (Staying) · **Done** (Departed, Cancelled, Declined).
- Code: `web/src/modules/m20-stays/` (README is the spec), member tiers in `core/lib` + migration `20270108000000`,
  decisions in `design/decisions.md` (#109–#115 are this work; **next free is #116**), words in `LEXICON.md`.
- Logs of today: `instance/log/2026-11-28-*.md` (start with `stays-switched-on-and-tested`, `member-tiers`,
  `people-bookings`, `overnight-build-handover`, `stay-documents`).

---

## 5. Workstreams to continue (each is one new session)

### A. Stays: the design pass, the wizard, the emails, two bugs (biggest; was running)

**Step 0: take PR #245 live (items 1 and 2 below are built in it).**
https://github.com/protopia-community/myconet-protopia/pull/245 · branch `claude/stays-design-1f199c` · head
`9f3dd2d7` · decision #116 · **no migration** (uses `presence` / `set_presence`, already live) · core exception
behind `"stays"`. Its screenshots (1280 and 375, made-up people) are committed under
`design/screenshots/people-bookings-design-2026-11-28/` and linked in the PR body.
At 18:30 the planning session asked Sonia "Take the People and Bookings redesign live?" — **she hadn't answered when
she switched.** To take it live once she says yes:
1. `gh pr checkout 245`, merge the newest `origin/main` in, `cd web && npm run lint && npx tsc --noEmit` (0 errors;
   the Core drift check is red on every Stays PR until upstream, that's expected).
2. Merge the PR, pull main, deploy with `~/.local/bin/protopia-deploy` (or `npm run deploy` from an up-to-date main).
3. Check live, signed in as admin: People (strip, chips, grid, Group by, side panel, Where they are → set and
   revert on a **test** account), Bookings (filter row, grouped rooms, a bar opens the panel, Manage places), on a
   phone too. Nobody has tried it signed in against the live database yet.
4. Log it in `instance/log/` and move on to items 3–6.

Remaining work goes in one or two more PRs, phone and desktop screenshots with made-up people, shown to Sonia before
going live:

1. **People** (✅ built in #245) — Sonia: *"the desktop slice the 'to review' should be horizontal slice instead of checking the whole
   thing, also the organization of the legend / filtering with color coding should be more clear, and the database should
   also look much nicer like airtable"*:
   - Applications to review as a horizontal strip of compact cards (one action each); a short list on a phone.
   - One colour per status, the same in pills, filter chips, Pipeline and Calendar; the chips are the legend,
     grouped Asking / Booked / Here / Done.
   - Contacts like Airtable: sticky header and first column, pills, avatars, column widths and hide/show remembered,
     Group by (status, type, month), a filter bar, a **side panel** per person (stay, log, actions, Open full page).
   - **Presence override** in Contacts: On site · Away · Test account, with a note (uses `set_presence()`).
2. **Bookings** (✅ built in #245) — *"the way it is organized doesn't really make sense to me with the filtering"*: the Calendar is the
   page; one filter row (month arrows, room type, Show requests, legend); rows grouped by room type with free-bed counts;
   a bar opens the same side panel; Arrivals and Contributions as tabs; Rooms and Tools & spaces behind **Manage places**.
3. **The stay page in sections** (not built; the Stays session started on it with the bugs, branch
   `claude/stay-page-bugs-1f199c`): About them · Contact · Accommodation · Volunteering · Deal and payment (Confirm
   folded in) · Next step · Log. Sonia: *"not sure where the answers are / should be intuitively divided by the sections"*.
4. **Booking wizard** (Sonia, 17:52–17:56, none done yet):
   - volunteer hours: **25** instead of 30+ (`book/BookFlow.tsx:264, 311`);
   - experience: if Yes, open a panel to explain it;
   - WhatsApp: **country code, then number** (two fields; today it's one);
   - "Who sees you" as its **own slide**: shared by default, click to make private; "your name will be visible to
     members on site and you choose what else is shared from your profile". Joining at once should say the same;
   - *"in general all slides of wizard should be nicer"*, more visual; Check and send as a summary card.
5. **Emails**: never send the team email to the booker or anyone on that stay (*"the email to me as a person renting is
   confusing"*); "Female dorm, any bed" when no bed was chosen; a readable source; clearer subject and body; a screenshot
   of each email in the PR.
6. **Bugs**: the stay page doesn't refresh after Confirm; React error #418.

Then: **test the whole journey** as admin on PROTO-5656 and PROTO-3910: request → Confirm → guest's private link →
Finish booking (agreements, payment, "I paid") → Checked → "You're coming!". Sonia asked *"did we test the whole
journey?"*: the answer today is **no, only up to the request and Confirm**.

#### Where it stopped (the Stays session, 28 Nov, before the switch)

Everything this session built is on GitHub; nothing is left only on this Mac.
- **PR #245** (People and Bookings design pass, items 1–2): open, head `9f3dd2d7`, unchanged since it was opened.
  Ready to take live once Sonia says yes (step 0 above). Built: status colours and phase chips, the review strip, the
  Airtable-like grid (Group by, filter bar, widths), the side panel (row, strip card or Calendar bar), the presence
  override, Bookings' filter row and room groups, Manage places.
- **PR #246** (item 6, the two bugs): open, head `b8a8b33b`, from main.
  - **#418:** log times were printed without a time zone (03:30 on the Worker against 21:30 in a Costa Rica browser).
    Now in the community's zone (`NEXT_PUBLIC_COMMUNITY_TIME_ZONE`).
  - **Confirm and Decline** reload the page.
  - #245 and #246 both touch `admin/LogList.tsx` on different lines; whichever ships second merges main first.
- **PR #244** (booking: place first): merged 18:02.
- **Not started** (asked after #244 was merged, so each needs a new PR from main):
  - item 3, the stay page in sections;
  - item 4, the wizard: 25 hours, the experience panel, country code + number, the "Who sees you" slide with shared by
    default, the visual pass and Check and send as a summary card;
  - item 5, the emails.
- **Where to start the 25-hour change:** `const HOURS = [5, 10, 15, 20, 30]` and the `'30+'` label in
  `web/src/modules/m20-stays/book/BookFlow.tsx`. The guest-type rule (`lib/guest-type.ts`: 10+ Volunteer, 20+ for 60+
  nights Apprentice) has no 30, and stored hours stay as they are (the server accepts 1–80).

### B. Member names, roles and who is here (tiers on)

Sonia's ask, 28 Nov: match the members to *on site* or *extended community*, and align the people booked and here
with the room bookings.

- **Before switching tiers on**, check the people in the import against reality: Sonia said at 17:12 that two people
  left on Wednesday and one on Thursday. Confirm each shows as Departed (or set `presence` = away) — the import ran
  after "the 25–26 Nov corrections" and those three may not be in it. Names are in the live database, not here.
- **Two records of one stay**: room bookings (`bookings`) and stays (`stays`). From now on a room confirmed in Bookings
  makes its stay (a deferred trigger, skipped when an admin confirms the stay). Rule to keep: **the stay is the truth;
  the room booking is its bed.** Anything that edits one without the other (cancelling a room booking, changing dates)
  needs a check. Not yet tested.
- **Placeholder profiles**: 19 people without a real email; their stays have no email. A shared room's second person is
  only named in the stay's log: the team adds them.
- **Names in the export**: Name is the export's second column, *"to confirm with Alban"*.
- **Roles**: admins approve; hospitality lead (from `circles.duties = 'hosting'`) sees, moves stages, adds stays by hand;
  team emails go to admins + hospitality-circle leads (five people). Decide whether that's right before more people
  book.
- **Decided 29 Nov**: no "Alumni", it's **Extended community** (decision #132). **Open**: when to switch tiers on.
- **To switch on**: `community_settings.member_tiers = true` and `"tiers": true` in `instance/config.jsonc`, deploy,
  check Welcome, Members and the Dashboard as an explorer, a member on site and one away.

### C. Profile visibility (PR #243)

Commit the edits (section 0). Then review with Sonia her three "not sure" answers in the PR (the show-me switch stays
separate; the photo goes with the name; old "Full members" Growth answers become On site with me). Apply
`20270111000000_profile_visibility.sql` (dry run first), merge, deploy off, try, switch on. Pair it with 5.A's
"Who sees you" slide so the wording is the same in both places.

### D. Documents for people who stay

Community Agreements and the stay documents: Sonia chose **claude.ai docs + .md copies in the second brain**, not
Notion (the Notion v0.2 is reference only). Waiting on Sonia and Alban: which parts apply to which stay, the lease, the
deposit terms. Finish booking needs `stays.agreements` (url and version) before anyone can complete a booking. The
website contradicts itself on the volunteer contribution ($20 vs $25/day) and internet speed.

### E. Upstream to core

Stays, tiers, buttons, place-first and visibility are all **core exceptions** in this community repo
(`instance/LOCAL-CHANGES.md`); the Core drift check is red. Every core release Oscar ships will conflict until they go
to core behind their switches (`cd web && npm run upstream`). Do this once A–C settle, and agree it with Oscar. Also
fix `migrations:check`: it didn't catch two core migrations with the same number (20270110000000).

---

## 6. How well the journeys, words and screens match the goal

| Promise | Today | Gap |
|---|---|---|
| **Newcomer books on a phone, sees the place first** | ✅ Mostly: place-first (#244), calendar with prices, Turnstile, private link | Wizard slides plain; 30+ hours; one WhatsApp field; no "Who sees you" slide; Wix "Stay with us" doesn't link to `/book?via=website` yet; Finish booking untested and unconfigured |
| **Newcomer joins** | ✅ Joining at once on, six screens | Two calls to action at once for visitors ("Your next step: Create account" in the menu *and* Join the portal) |
| **Team runs everyone in one CRM** | 🟡 People and Bookings live, with export in Alban's columns | Sonia's redesign (clear filters, one colour legend, Airtable grid, side panel) is ready as PR #245, not live; stay page answers hard to find; team email reaches the booker; Alban hasn't used it yet |
| **Community knows who's here** | 🟡 Data ready, tiers **off** | Three recent departures to confirm; stays vs room bookings need one rule tested; Extended community decided (#132) |
| **People control what's shown** | 🔴 PR #243 open, uncommitted | Column-level privacy on `user_profiles` waits on PR #192 (Oz) |
| **Knowledge organised, nothing lost** | 🟡 Logs and decisions are thorough | Two pieces of work only on this Mac (section 0); core drift growing; stays deliberately kept out of the second brain (right), but CRM *policy* decisions (statuses, who approves, deposit rules) aren't in the brain yet |

**Words to settle in `LEXICON.md`** (they drift today):
- *Stay* (the thing a guest has) vs *Booking* (Admin › Bookings is the bed calendar; members also "book" tools and
  spaces). Proposal: guests and members only ever see **Stay** (Stay with us, Your stay, Plan a stay); **Bookings** is
  the team's calendar word; tools and spaces keep "Book".
- *Explorer · Guest · On site · Extended community* replace Visitor / Joining member / Member on screens; roles stay
  underneath. Older screens and emails may still say Visitor: grep before switching tiers on.
- *Steward* (older proposal) vs *hospitality lead* vs *admin*: on screens, guests should only see "the team".
- Statuses mix process, money and presence in one list. The four phase groups (Asking / Booked / Here / Done) make it
  readable; use the phase name in guest-facing words (a guest never sees "In review" or "Deposit paid" raw).
- Always **Protopia Portal**, never MyCoNet, in anything a guest or member reads.

**Screens**: the v4 look is consistent on the member side; the admin tables and the booking wizard are where Sonia's
"nicer, clearer, more visual" feedback lands, and both are in 5.A. Keep one primary action per row and per screen.

---

## 7. Go-live configuration still empty

- `stays.meetLink` (call booking link) · `stays.wise.details` and the Wise payment-link process · `stays.agreements`
  url and version.
- A morning caller for `POST /api/stays/daily` (header `x-stays-key`, secret `STAYS_DAILY_SECRET`).
- Payments reader: **runs on protopiaregenhood@gmail.com** (Sonia, 1 Dec: no separate payments account). Alban
  forwards Wise's "you received" emails from protopiacr@gmail.com there with a Gmail filter (instructions sent by
  Sonia); then the script on protopiaregenhood and `STAYS_PAYMENTS_SECRET`
  (`instance/log/2026-12-01-payments-inbox.md`).
- Stay emails from the portal's domain (today they come from protopiaregenhood@gmail.com via `STAYS_SMTP_PASSWORD`).
- Wix "Stay with us" → `/book?via=website`.
- Open with Sonia/Alban: ways to pay besides Wise; who the general manager is; a possible ID-law requirement; the
  type-rule numbers.

---

## 8. Starting on the new subscription

1. On this Mac, push the three items in section 0. Export or re-share the proposal page (section 4).
2. Reconnect what's per account: GitHub (`gh auth status`), Miro, Notion, Google Drive, Chrome extension. Secrets are
   in Bitwarden (unchanged); the deploy script is `~/.local/bin/protopia-deploy`.
3. Open a new Claude Code session in `myconet-protopia`. Its `CLAUDE.md` makes it read this folder first, so this note
   is its brief. Give it one workstream from section 5, e.g. *"Continue workstream A of the handover note in
   instance/handoff/open/: first push or check out `claude/stays-design-1f199c`."*
4. One session per workstream; A first (it holds Sonia's latest feedback). B and C can run beside it: they touch
   different files.
5. When a workstream is done, move this note to `instance/handoff/done/` only once all five are, and leave a new note
   for what's still open.

## Update from the planning session (18:20 UTC)
- Live: #244 (place first), #246 (Confirm refresh, no #418 on PROTO-5656), #247 (25 hours). main 5f4de737.
- #245 (People and Bookings redesign) waits for Sonia to look at its screenshots, then: merge main, merge, protopia-deploy, log.
- The Stays session is building, from main: (1) the stay page in sections + the email fixes, (2) the wizard: experience panel, country code, Who sees you, visual pass, whole dollars.

## Update from the coordinator session (new subscription, 28 Nov evening)
- Live: #245 (People and Bookings), #248 (stay page in sections, emails), #251 (wizard pass), #250 (stays follow beds,
  migration applied), #243 (profile eyes, migration applied, switch **off**). main 2bd9656a, Worker 8118945f.
  Log: `instance/log/2026-11-28-five-prs-live.md`.
- Core PR regen-Tribe/myconet#185 (migrations:check catches same-number files) is open for Oscar.
- So 5.A items 1–6 are built and live; 5.C is live but off; 5.B's check found nothing to correct (tiers still off).
- Signed-in check done (People, stay page, Bookings: no errors). Still open: the whole stay journey end to end (needs section 7's
  config: agreements, Wise details, meet link); switching tiers and the eyes on; D (documents); E (upstream).
