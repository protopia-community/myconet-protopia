# Pass D: consistency and maintainability (review, 2026-11-28)

Code: `main` at 66281ec4 (live v4.152.0). Report only: no application code was changed. Paths are relative to the
repo root unless they start with `web/src/` shorthand `src/` (= `web/src/`). Line numbers are from this commit.

Method: read `docs/review/STACK.md`, `ARCHITECTURE.md` §5, `CLAUDE.md`, `tools/knip.txt`, `tools/eslint.txt`,
`tools/rls-effective-by-table.txt`, `tools/security-definer-functions.txt`; then grep and read every call site cited
below. Every TS-vs-SQL claim was checked against the policy text in the migration, not only the dump.

---

## 1. Summary of findings

| # | Finding | Severity | Confidence | Core / instance |
|---|---|---|---|---|
| D1 | Agreements: the UI gives the review screens to circle leads and project creators, the database lets only admins and project leads read or decide them. Circle leads get an empty admin list; creators never see offers on their own project; the person the DB *does* allow (project lead) gets the member view | high | high | core |
| D2 | A project's creator sees "Post an update"; the insert is refused by RLS, the error is ignored, the text is cleared and nothing is saved | medium | high | core |
| D3 | Core default (`blueprintEditors` = leads): circle leads get the Blueprint circles step, but `circles` writes are admin-only. Edits "save" (local list patched) and are silently not written. Protopia is not affected (admins only) | medium | high | core |
| D4 | The Do agent lets a circle lead create a circle (service role); the database and the UI say admins only | medium | high | core |
| D5 | Meeting settings / confirm-all: the API lets any lead (any circle, including project leads with no circle) move a meeting to another circle or make it circle-only, via the service role; the decisions UI on the same page limits deciding to that circle's leads | medium | high | core |
| D6 | `deliverables` RLS lets any circle lead or project lead edit or delete any task in any circle; every TS copy narrows it to the task's circle/project, and two code comments claim the database enforces the narrow rule | medium | high | core |
| D7 | Room bookings are written in two incompatible time representations (stay_confirm: date at UTC midnight; bookings form: browser-local midnight as a real instant), and `booking_day()` assumes the first. Back-to-back stays clash or shift a day | medium | high | core (m20 is a core exception) |
| D8 | Joining at once: config says on, the instance migration says off, the live database was flipped by hand. Any replay of migrations turns the DB switch off while the UI still offers the flow, so `join_now()` refuses everyone | medium | high | instance |
| D9 | Core drift: 230 core files (+9,287 lines) differ from v4.152.0, including 8 migrations in `supabase/migrations/` numbered 20270104000000–20270110000000 that core doesn't have. Core's next migration naturally takes 20270104000000 | high | high | core + instance |
| D10 | Client writes don't check that a row changed. Supabase returns no error when RLS filters out an UPDATE; ~37 of 60 client `.update()` calls never look. This is what makes D1, D3 (and any future TS/SQL drift) silent | medium | high | core |
| D11 | Stay stage sets copied with different contents: `contacts-server.ts` OPEN lacks `lead`; `next-action.ts` redefines EARLY differently from `stages.ts`. A Lead with a missed follow-up shows "Late" in the table but never reaches today's action list | low | high | core (m20) |
| D12 | "Open / overdue task" is defined four ways; the bell reports parked (`later`) and idea (`pending`) tasks as late, and the menu counts parked tasks as open | low | high | core |
| D13 | Date-only values parsed as UTC or in the Worker's zone: project deadlines show a day early in Costa Rica; the board header's "at risk" count (server, UTC) disagrees with the cards (browser) every evening 18:00–24:00 | low | high | core |
| D14 | Two "who decides a task" rules on the same screen: a project lead can confirm a draft but not accept the project manager's suggestion about that same task; task circle vs project circle differ between the Do agent and the decisions list | low | high | core |
| D15 | Dashboard and bell tell circle leads to "Accept or decline" join applications; only admins can decide (UI and RLS) | low | high | core |
| D16 | CLAUDE.md's AI rules are stale against the code (model M2.7 / 8192-token cap vs MiniMax-M3 / M3.1-Flash and a 16,000-token call); the next agent "fixing" one to match the other breaks a working call | low | medium | core |

---

## 2. Findings in detail

### D1. Agreements: UI and RLS disagree on who manages them (high / high)

- RLS (`supabase/migrations/20261104000000_myconet_core_baseline.sql:873-880`, unchanged since): SELECT of all agreements
  and UPDATE of any agreement = `role in ('admin','project_lead')`. Everyone else: own rows only
  (`:891`, `20261117000200_agreements_insert_pending_only.sql:23`, with `status = 'pending'` in the CHECK).
- `src/app/agreements/page.tsx:24-26`: admin screen for `isCircleAdmin(role)` = circle_lead + admin (not project_lead).
- `src/modules/m06-agreements/AgreementsAdminClient.tsx:70-76`: `takeAction` updates, ignores the result, and sets
  the new status locally.
- `src/app/operations/[id]/page.tsx:30-34,112-113` + `src/modules/m07-ops/ProjectDetailClient.tsx:94`: offers shown and
  acceptable when `isOpsAdmin(role) || created_by/lead_user_id`.
- `src/core/lib/bell.ts:108-116`: tells a project's creator about pending offers.

Failure scenarios:
1. A circle lead opens `/agreements` → `AgreementsAdminClient` with an empty list (RLS returns only their own). If they
   had a row to click, `takeAction` would update 0 rows with no error and show "accepted".
2. A project lead (the only non-admin the DB lets decide) opens `/agreements` → the member view; the admin queue is
   unreachable for them.
3. A member who proposed a project: the Ideas column's offers query returns nothing (RLS), the bell's offers query
   returns nothing, so offers to help on their project are invisible. `menu-server.ts:84-86` tells the offerer "A task
   lead is reading your agreement". Since an accepted agreement is what promotes a joining member to member
   (`core/lib/promotions.ts`), a stuck offer also blocks the promotion.
4. Circle lead in `ProjectDetailClient.acceptProposal` (`:261-300`) if a row were visible: agreement update affects 0 rows
   (no error) → the code proceeds to insert a deliverable with `from_agreement_id` (allowed by `can_manage_project`) →
   a task exists while the agreement stays pending; reload shows the offer again; accepting twice makes two tasks.

Pick one rule (CLAUDE.md's role table says circle leads manage Agreements; the project page says creators/leads), write
it once as `private.can_manage_agreement(project_id)` and use the same helper in TS.

### D2. Project creator's "Post update" is silently lost (medium / high)

`ProjectDetailClient.tsx:94` `canManage = isAdmin || isProjectCreator` shows the composer (`:925`); `postUpdate`
(`:328-339`) inserts into `project_updates`, ignores the error, clears the text and refreshes. RLS
(`baseline:1018-1021`) allows inserts only for `admin, project_lead, circle_lead`. A joining member or member who
created the project types an update → it vanishes.

### D3. Core default lets circle leads edit circles they can't write (medium / high; core only)

`src/core/lib/roles.ts:21-23` `canEditBlueprint` = circle leads + admins unless `blueprintEditors: "admins"`;
`src/app/blueprint/page.tsx:18` passes it as `isAdmin`; `BlueprintClient.tsx:2168` gives the circles step
`canEdit={isAdmin}`. `CirclesStep.tsx:148` (insert), `:174-195` (update, then `patchCircle` locally), `:199`
(archive) write `circles`, whose policies are admin-only (`supabase/migrations/20261104000200_circles.sql:20-22`;
no later migration opens them, while `20261117000000_blueprint_leads_edit.sql` opened only `blueprints`). In a core
community a circle lead renames a circle → `upErr` is null (RLS-filtered update), the edit closes, every screen shows
the new name from the patched context until reload. Inserts do error. Protopia sets `blueprintEditors: "admins"`
(`instance/config.jsonc:56`), so it is consistent here.

### D4. Agent creates circles for circle leads; DB says admins only (medium / high)

`src/modules/assistant/lib/do-actions.ts:113` `create_circle` allowed when `me.role === 'circle_lead'`; executed with the
service client at `:154-163` (`admin.from('circles').insert`). `circles` insert = admin only (`20261104000200_circles.sql:20`);
the UI's Add circle button is admin-only (`src/modules/m17-org/OrgChartClient.tsx:240,245`, `CirclesV4.tsx:165`).
The module README (`src/modules/assistant/README.md:39`) documents the agent rule, so either the DB rule or the agent
rule is wrong; today the service role makes the agent the way around the database's rule.

### D5. Meeting management: "any lead, any circle" in the API, "this circle's lead" in the UI (medium / high)

`src/app/api/meetings/[id]/route.ts:20-22` lets any `isOpsAdmin` (admin, circle_lead, project_lead) act; `settings`
(`:33-63`) writes `circle`, `team_id`, `visibility` with the **service role**; there is no UPDATE policy on
`meeting_transcripts` for people, so this route is the only rule. The same page's deciding rule is admin or lead of that
circle (`src/modules/m18-meetings/MeetingDetail.tsx:297`, `MeetingsList.tsx:76`, `src/modules/m07-ops/lib/pm-access.ts:11`).
Scenario: a project lead with no circles opens a community meeting of circle A, sets circle = B and visibility =
`circle` → the RESTRICTIVE policy (`20261124000000_meeting_pipeline.sql:53`) now hides it from everyone not in B,
including circle A and the project lead themself. It is logged in `agent_actions` but nothing prevents it.

### D6. Task writes: the DB is far looser than every TS copy, and comments say otherwise (medium / high)

`private.can_manage_project` (`baseline:510-514`) is true for **any** `admin, circle_lead, project_lead`, on any
project (and for NULL project_id), plus the project's creator/lead; it is the only gate on deliverable
insert/update/delete (`baseline:934-945`). TS narrows it everywhere: `src/core/lib/ops-permissions.ts:56-85`,
`src/modules/m07-ops/lib/decisions.ts:51-54`, `src/modules/assistant/lib/do-actions.ts:102-123`,
`OpsClient.tsx:592,617`. Two comments rely on the DB for the narrow rule:
`src/app/api/ops/drafts/[id]/route.ts:26` ("RLS decides who may delete it (a lead of its circle or project, or an
admin)") and `src/app/api/meetings/[id]/route.ts:73` ("the board's own rule (can_manage_project) applies").
Scenario: a project lead calls `supabase.from('deliverables').delete().eq('id', <any task>)` from the console → it
succeeds. Same shape for `projects` UPDATE (`baseline:1026-1029`: any project_lead, any project; the comment in
`ops-permissions.ts:5-7` acknowledges this one). Security severity is pass A's call; for consistency, the two comments
are wrong and the next "rely on RLS" route inherits the hole.

### D7. Two time representations for one booking (medium / high)

- `stay_confirm` (`supabase/migrations/20270104000000_stays.sql:536-539`) inserts `check_in::timestamp` into a
  `timestamptz` column → midnight in the DB session zone (UTC on Supabase): `2026-12-10 00:00Z`. The comment says
  "as the bookings form does".
- The bookings form builds `new Date(`${start}T00:00`)` (browser-local midnight, `src/modules/m15-bookings/ItemModal.tsx:72-73`)
  and sends `toISOString()` (`BookingsClient.tsx:119`): from Costa Rica `2026-12-10 06:00Z`, from Europe
  `2026-12-09 23:00Z`.
- `private.booking_day()` (`20270108000000_member_tiers.sql:41-45`) reads `(p at time zone 'UTC')::date`, assuming the
  first form; `stay_confirm` also matches an existing booking by `starts_at = check_in::timestamp` (`stays.sql:531`).

Scenarios: a form booking Dec 8–10 made in Costa Rica is `[Dec 8 06:00Z, Dec 10 06:00Z)`; confirming a stay for the
same room Dec 10–14 inserts `[Dec 10 00:00Z, …)` → `bookings_no_overlap` (`baseline:380`) refuses a legal back-to-back
stay ("room taken"). A form booking made from UTC+1 for Dec 10 has `booking_day` = Dec 9, so tiers/stays_from_bookings
place the guest a day early. With stays on and the v4 calendar, Protopia's accommodation form is replaced by "Plan a
stay" (`ItemModal.tsx:202-208`), so today's exposure is legacy form-made rows and the admin/non-calendar paths; core
communities without stays use the form for everything.

### D8. `joinAtOnce`: three sources of truth disagree (medium / high)

`instance/config.jsonc:49` `"joinAtOnce": true` → `NEXT_PUBLIC_JOIN_AT_ONCE` (`web/scripts/instance.mjs:120`) →
`JOIN_AT_ONCE` (`src/core/lib/instance.ts:25`). `instance/migrations/20270101900000_protopia_join_at_once.sql:6`
sets `community_settings.join_at_once = false`; its own comment (`:8-9`) and `instance/log/2026-11-28-stays-switched-on-and-tested.md:3`
say the live DB was set to true by hand. `public.join_now()` (`20270101000000_join_at_once.sql:122-124`) raises when the
DB flag is false. Scenario: local `supabase db reset`, a new staging project, or a rebuild from migrations → the portal
shows the six-screen join flow and every new person hits "Joining at once is not turned on for this community". It also
breaks the repo rule "never change the database by hand". Same two-switch shape exists for `tiers`
(`member_tiers`), `blueprintEditors` (`instance/migrations/20261210100000_blueprint_admins_only.sql`) and `timeZone`
(`community_settings.time_zone`, set by `20270108900000_protopia_member_tiers.sql:14`), currently in agreement.

### D9. Core drift and core-numbered community migrations (high / high)

`git diff --name-only v4.152.0 HEAD -- . ':(exclude)instance/**' ':(exclude)docs/**'` = 230 files, +9,287/-60, mostly
`src/modules/m20-stays` (54), `src/app/api` (15), `src/app/admin` (10). It includes eight migrations in the **core**
folder: `20270104000000_stays.sql` … `20270110000000_stays_lead.sql`; core at v4.152.0 ends at `20270103000000`.
`web/scripts/migration-check.mjs:31-44` compares core files with instance files only, so two core-folder files with the
same version (Protopia's `20270104000000_stays.sql` and a future core `20270104000000_x.sql`) pass the check; the DB
records one version and `supabase db push` skips the other without a word (the 2026-11-21 incident class). The log
mentions core PR #185 for same-number detection; until it is released here the hole is open. Every core release also
merges into these 230 files.

### D10. RLS-filtered writes look like success (medium / high)

Supabase returns `{ error: null, data: [] }` when RLS's USING removes every row from an UPDATE/DELETE. Of 60 client-side
`.update(` calls (in the 132 `'use client'` files), only ~23 chain `.select(...)` on the same line, and few check the
length. Examples that turn a permission mismatch into a fake success: `AgreementsAdminClient.tsx:72-76` (ignores the
error too), `CirclesStep.tsx:175-195`, `ProjectDetailClient.tsx:279-283` (then inserts a task), `postUpdate` (`:331`,
an insert, error ignored). The right pattern already exists: `src/app/api/ops/drafts/[id]/route.ts:27-29`
(`.select('id')`, 403 when empty).

### D11. Stay stage lists copied with different contents (low / high)

`src/modules/m20-stays/lib/stages.ts:44,46` EARLY = lead,new,talking,call_booked; OPEN includes `lead`.
`src/modules/m20-stays/admin/contacts-server.ts:75` OPEN **without** `lead` (written before `20270110000000_stays_lead.sql`
added it); `src/modules/m20-stays/admin/next-action.ts:23-24` defines its own EARLY (talking, call_booked, waiting_list)
and OPEN (with lead). Scenario: a Lead whose next step was due yesterday: `ContactsTable.tsx:142` shows "Late", but
`contacts-server.ts:153` never adds the `overdue` need (and `:163` skips the link reminder), so `nextAction` returns
"Set a next step" with `now: false` and the contact is missing from Admin › Stays' today list (`next-action.ts:54`).

### D12. Four definitions of an open / late task (low / high)

`src/core/lib/tasks.ts:34` late excludes done, review, pending, later. `src/core/lib/bell.ts:70` excludes only done and
review, so a parked (`later`) or idea (`pending`) task with a past date is announced as late; `bell.ts:71` also cuts the
window with `toISOString().slice(0,10)` (UTC date). `src/core/lib/menu-server.ts:54,142,227`,
`src/modules/m00-dashboard/DashboardV4.tsx:59`, `YourTasks.tsx:16-18` count every non-done task, parked ones included,
as "your open tasks".

### D13. Date-only values in the wrong zone (low / high)

`src/core/lib/format.ts:13-15` `formatDeadline(new Date('2026-12-05'))` (midnight UTC) renders "Dec 4, 2026" in a
Costa Rica browser (`projects.deadline` is `date`, used at `AgreementsClient.tsx:135,544`; `fmtDate` at `:7-9` has the
same shape). `src/core/lib/tasks.ts:12-16` `taskDate` uses the runtime's local zone: `src/app/operations/page.tsx:120`
computes `atRiskCount` on the Worker (UTC) while `OpsClient`/`DeliverablesTab.tsx:135` compute per card in the browser,
so from 18:00 to midnight Costa Rica time the header counts tasks due today as at risk that no card marks late.
The stays module does it right (`src/modules/m20-stays/lib/show.ts:59-70,86`); `core/lib` has no shared equivalent.

### D14. Same screen, two "who decides" rules (low / high)

`src/modules/m07-ops/lib/decisions.ts:51-54,63` (admin, project lead of own project, circle lead of the **project's**
circle) sets `can_decide` on the row; `DecisionList.tsx:251` gates the project manager's suggestions with
`canDecide(circle)` from `OpsClient.tsx:439` / `MeetingDetail.tsx:297` (admin or circle lead only), matching
`/api/ops/suggestions/[id]/route.ts:22`. A project lead sees Keep/Decline on their draft but no Accept on the
suggestion about it. `do-actions.ts:109` (`leadsTask` = task circle **or** project circle) disagrees with
`decisions.ts:63` (project circle only) when a task's circle differs from its project's.

### D15. Circle leads told to decide applications they can't decide (low / high)

`src/modules/m00-dashboard/DashboardV4.tsx:38,99-100` ("Accept or decline them this week", `isLead` also includes
project leads via `roleAtLeast`), `src/core/lib/bell.ts:56,121`; deciding is admin-only (`src/app/join/page.tsx:33`,
`src/app/admin/applications/page.tsx:18`, RLS "only admins decide applications" `baseline:825`). `DashboardV4.tsx:95`
tells applicants "A circle lead answers within a week".

### D16. CLAUDE.md AI rules vs code (low / medium)

CLAUDE.md: "MiniMax M2.7 … `max_completion_tokens: 8192` — do not raise". Code: `src/app/api/scan/route.ts:34`
(`MiniMax-M3.1-Flash` / `MiniMax-M3`), `src/app/api/events/photo/route.ts:7,82` (16,000 tokens),
`src/app/api/governance/ai-check/route.ts:61-64` (full `MiniMax-M3`, 512 tokens, no timeout), four others with
`AbortController` and `reasoning_effort: 'low'`. Seven call sites each re-implement the call and the `<think>` strip
(`scan/route.ts:7`, `ai-check:74`, `events/photo:37`, `do-plan.ts:78`, `board-review.ts:176`, `draft-tasks.ts:156`,
`assistant/route.ts:97-100`). An agent obeying CLAUDE.md lowers events/photo to 8192; one obeying the code ignores the
524 warning.

---

## 3. Duplicated concepts

| Concept | Canonical (keep / create) | Call sites to migrate |
|---|---|---|
| Role checks (TS) | `src/core/lib/roles.ts` helpers; add a `Role` union type and `canLeadCircle(role, leadCircles, circle)` moved from `src/modules/m17-org/lib/org.ts:9` | ~80 inline comparisons: `app/api/agent/plan/route.ts:41`; `app/api/calendar/sync/route.ts:11`; `app/blueprint/page.tsx:19`; `app/calendar/page.tsx:79,119`; `app/circles/guide/page.tsx:39`; `app/circles/page.tsx:36,42,49`; `app/u/[username]/page.tsx:70`; `core/lib/ops-permissions.ts:60,62,67,90,113,115`; `core/lib/promotions.ts:17`; `core/lib/proposal-checks.ts:10,11`; `modules/admin/UsersAdminClient.tsx:186,392`; `modules/assistant/lib/brain.ts:93-94,99`; `modules/assistant/lib/do-actions.ts:103,104,113`; `modules/assistant/lib/do-catalog.ts:27,180,182`; `modules/home/HomeClient.tsx:268,402`; `modules/m00-dashboard/DashboardPage.tsx:271`; `DashboardV4.tsx:38`; `modules/m04-blueprint/CirclesStep.tsx:93`; `modules/m05-join/JoinClient.tsx:63,401,480,489,503,537,554,619`; `modules/m06-agreements/AgreementsClient.tsx:214`; `modules/m07-ops/CirclesTab.tsx:62,64,73`; `OpsClient.tsx:439,592,617`; `lib/decisions.ts:52-54`; `lib/pm-access.ts:11`; `modules/m09-governance/GovernanceClient.tsx:360,370,372,647,650,658`; `modules/m14-events/EventsClient.tsx:542`; `lib/permissions.ts:21,22`; `modules/m15-bookings/BookingsClient.tsx:286`; `ItemFormModal.tsx:79,163,214,343`; `lib/inventory.ts:53,59,60`; `modules/m17-org/CirclesV4.tsx:129,165,576,577`; `MyCircles.tsx:33`; `OrgChartClient.tsx:100,240,245,275,315,318`; `modules/m18-meetings/MeetingDetail.tsx:297`; `MeetingsList.tsx:76`; `lib/notes-email.ts:39`; `modules/m19-map/MapV4.tsx:224,225,278`; `PlaceFormModal.tsx:35,43,48,107`; `lib/places.ts:55,56`; `modules/m20-stays/lib/server.ts:134,135` (all under `src/`) |
| Role checks (SQL) | `private.my_role()`, `private.can_lead_circle()`, `private.in_circle()`; add `private.role_at_least(text)` | ~50 effective policies with inline role arrays or `exists (select … user_profiles where role …)` (`tools/rls-effective-by-table.txt`): `projects` (baseline:1026,1034,1039,1044), `collaboration_agreements` (:873,878), `project_updates` (:1018), `cv_write` (now instance), `events` (:965-977, 20261112000000:18), `bookings` (:867,870), `booking_items` (:850-859), `proposals`/`proposal_votes` (:1070-1082), `meeting_transcripts` (20261121000000:39), `places` (20261211000000:51-71); functions `can_manage_item` (:491), `can_manage_project` (:510), `is_admin` (20261115000000:9), `hosts_guests` (20270103000000:27) |
| "Who am I + role" on the server | New `src/core/lib/viewer-server.ts`: `getViewer = cache(async () => ({ user, role, leadCircles, … }))` (React `cache`, as `circles-server.ts` already does). Keep `staysTeamApi` (`m20-stays/admin/api-auth.ts:9`) as the model for API routes | `src/app/layout.tsx:56-64`; `app/circles/page.tsx:23`; `app/circles/guide/page.tsx:23`; `app/admin/permissions/page.tsx:13`; `app/admin/people/page.tsx:23`; `app/admin/people/roles/page.tsx:18`; `app/admin/questions/page.tsx:11`; `app/admin/applications/page.tsx:13`; `app/u/[username]/page.tsx:24`; `app/about/page.tsx:18`; `app/operations/[id]/page.tsx:103`; `app/governance/page.tsx:57`; `app/agreements/page.tsx:14-19`; `app/blueprint/page.tsx:13-17`; `app/join/page.tsx:~25`; `app/api/calendar/sync/route.ts:10`; `app/api/site-text/route.ts:12`; `app/api/scan/route.ts:45`; `app/api/meetings/[id]/route.ts:20`; `app/api/meetings/upload/route.ts:15`; `app/members/layout.tsx:12`; `app/members/page.tsx:59`; `app/members/matches/page.tsx:35`; `app/meetings/page.tsx:16`; `app/meetings/[id]/page.tsx:20`; `modules/assistant/lib/do-access.ts:9` (`doMe`); `modules/assistant/lib/brain.ts:110`; `modules/home/HomeV4.tsx:68`; `modules/home/HomePage.tsx:92`; `modules/m07-ops/lib/pm-access.ts:8`; `modules/m14-events/lib/google-push.ts:48`; `modules/m20-stays/lib/server.ts:132` (`stayAccess`); `modules/m18-meetings/lib/access.tsx:24`; `modules/m05-join/JoinNowPage.tsx:51`; `modules/m17-org/MyCircles.tsx:29`; `modules/m19-map/MapPage.tsx:30` |
| Circle-lead / task-manager rights | One TS module `src/core/lib/permissions.ts` whose functions are named after and mirror the SQL helpers (`canLeadCircle` ↔ `private.can_lead_circle`, `canManageProject` ↔ `private.can_manage_project`, `canDecideTask`, `canManageMeeting`, `canManageAgreement`), plus a truth-table test in `supabase/tests/` | `core/lib/ops-permissions.ts:56-99`; `modules/m07-ops/lib/pm-access.ts:4-12`; `lib/decisions.ts:51-54`; `OpsClient.tsx:439,592,617`; `ProjectDetailClient.tsx:94-96`; `modules/m14-events/lib/permissions.ts:18-23`; `modules/m18-meetings/lib/access.tsx:17-30`; `MeetingDetail.tsx:297`; `MeetingsList.tsx:76`; `app/api/meetings/[id]/route.ts:20-22`; `modules/assistant/lib/do-actions.ts:102-123`; `modules/m15-bookings/lib/inventory.ts:52-66`; `modules/m19-map/lib/places.ts:53-58`; `modules/m17-org/lib/org.ts:9-20`; `app/circles/page.tsx:36,42,49`; `app/circles/guide/page.tsx:39`; `modules/m07-ops/CirclesTab.tsx:64`; `modules/m17-org/OrgChartClient.tsx:100`; `MyCircles.tsx:33` |
| Dates / time zones | New `src/core/lib/dates.ts`: `communityTz()` (one env name, readable on both sides), `todayKey()`, `addDays()`, `parseDateOnly()`, `fmtDateOnly()`, `isTaskOverdue()` taking the zone; move from `m20-stays/lib/show.ts:7-101` which already does this right. SQL: `private.community_today()` reading `community_settings.time_zone` | `core/lib/format.ts:7-16`; `core/lib/tasks.ts:12-38`; `core/lib/tiers.ts:77-84`; `core/lib/bell.ts:71`; `app/operations/page.tsx:120`; `modules/m14-events/lib/calendar.ts:18-36,133` (dead `toLocalDateInput`); `modules/m15-bookings/lib/inventory.ts:84-104`; `StayCalendar.tsx:17`; `lib/pricing.ts:91`; `modules/m18-meetings/lib/draft-tasks.ts:67-75`; `MeetingsList.tsx:33`; `MeetingDetail.tsx:33`; `modules/m07-ops/DecisionList.tsx:158`; `modules/m17-org/CirclesV4.tsx:68`; `modules/m00-dashboard/DashboardV4.tsx:319-321`; `modules/home/HomeV4.tsx:32-33`; `modules/assistant/lib/do-events.ts:18,46`; `do-plan.ts:27`; `modules/m20-stays/admin/next-action.ts:28`; `lib/guest-type.ts:15`; bookings writers `ItemModal.tsx:72-73`, `BookingsClient.tsx:119` vs `stays.sql:536-539`, `member_tiers.sql:41-45` |
| Project / task status | `src/core/lib/project-status.ts` (add `OPEN_PROJECT_STATUSES`, `isOpenTask`, `isParked`) | inline lists `app/circles/page.tsx:71,72`; `app/agreements/page.tsx:56`; `modules/m07-ops/lib/task-options.ts:12`; `lib/board-review.ts:97`; open/late filters `core/lib/bell.ts:70`; `core/lib/menu-server.ts:54,57,142,227`; `core/lib/tasks.ts:34`; `modules/m00-dashboard/DashboardV4.tsx:59`; `YourTasks.tsx:16,18`; `modules/m07-ops/ProjectDetailClient.tsx:38` (agreement statuses) |
| Stay stages | `src/modules/m20-stays/lib/stages.ts` (add named sets: `PAYABLE`, `OVER`, `ROOM_EDITABLE`, `CANCELLABLE`) | `admin/contacts-server.ts:75,145,146,175`; `admin/next-action.ts:23,24,41`; `admin/StayPage.tsx:92,225`; `admin/ContactsTable.tsx:165,170`; `admin/StaysAdminPage.tsx:128,302`; `book/PrivateStay.tsx:40,44`; `app/api/stays/admin/[id]/send-link/route.ts:21,26`; `[id]/check/route.ts:32`; `daily/route.ts:80,92`; `link/[token]/cancel/route.ts:16`; `link/[token]/paid/route.ts:23`; `lost-link/route.ts:24`. SQL copies: `20270104000000_stays.sql:592`; `20270105000000_stays_members.sql:43,51,65`; `20270108000000_member_tiers.sql:116,144,164,253,316`; `20270110000000_stays_lead.sql:7-9,17` |
| Data fetching | No single winner today; keep "server loaders in `*-server.ts`, client writes through small module functions that check affected rows" | 49 of 132 client files query Supabase directly; only `m14-events/lib/queries.ts`, `m15-bookings/lib/queries.ts`, `admin/users-server.ts`, `m05-join/applications-server.ts` are query modules; 77 files read `user_profiles` (inventory, no severity) |
| Email | Move `src/modules/m18-meetings/lib/smtp.ts` to `src/core/lib/email/smtp.ts`; one `sendMail(profile: 'stays' \| 'meetings', …)` | `modules/m20-stays/lib/mail.ts:10,14,29-32` (imports the meetings module); `modules/m18-meetings/lib/notes-email.ts:11,17,86-93`. Auth mail stays in Supabase/Resend (inventory) |
| MiniMax calls | New `src/core/lib/minimax.ts` (model names, timeout, `<think>` strip, JSON extract) | the seven sites listed in D16 |
| Config vs DB switches | Config stays the source; `scripts/deploy-check.mjs` (or `migration-check --db`) compares each switch with `community_settings` before deploy | `joinAtOnce` ↔ `join_at_once`; `tiers` ↔ `member_tiers`; `blueprintEditors` ↔ `blueprint_admins_only` policies; `timeZone` ↔ `community_settings.time_zone` and the two env names `COMMUNITY_TIME_ZONE` / `NEXT_PUBLIC_COMMUNITY_TIME_ZONE` (`instance.mjs:130,132`); `stays.requests` ↔ `stay_settings` |
| Module switches | `src/core/lib/modules.ts` `moduleOn()` | stays uses its own switch (`m20-stays/lib/config.ts:53-56` `STAYS_ON`); `instance.mjs:45` keeps a third copy of the known list (inventory) |
| Secrets compared with `!==` | one `safeEqual()` helper | every shared-secret route (pass A owns this) |

---

## 4. TS vs SQL disagreements

UI allows what the DB refuses (broken or fake-success buttons):

| What | TS (allows) | SQL (refuses) | Result |
|---|---|---|---|
| Review/decide agreements | circle_lead: `app/agreements/page.tsx:24`; creator/any lead: `ProjectDetailClient.tsx:94` | admin, project_lead only: `baseline:873-880` | D1 |
| Post a project update | creator: `ProjectDetailClient.tsx:94,925` | admin, project_lead, circle_lead: `baseline:1018` | D2 |
| Edit circles from the Blueprint (core default) | circle_lead: `roles.ts:22`, `CirclesStep` | admin: `20261104000200_circles.sql:20-22` | D3 |
| Create a circle via the agent | circle_lead: `do-actions.ts:113` (service role) | admin: `circles.sql:20` | D4 (works, bypassing the DB rule) |
| Move / hide a meeting | any lead: `api/meetings/[id]/route.ts:20` (service role) | no people-facing UPDATE policy; circle-only reading per `in_circle` | D5 (works, bypassing the narrower UI rule) |

UI hides what the DB allows (not a hole by itself, but the code assumes the DB matches):

| What | TS (narrower) | SQL (wider) |
|---|---|---|
| Edit/delete tasks | circle/project-scoped: `ops-permissions.ts`, `decisions.ts:51-54`, `do-actions.ts:102-123` | any circle_lead/project_lead, any project: `can_manage_project` (`baseline:510`) — D6 |
| Update projects | project_lead only own: `ops-permissions.ts:62-65` | any project_lead: `baseline:1026` |
| Decide a PM suggestion | admin / circle lead of circle: `pm-access.ts:11` | `agent_suggestions` writes are service-role only, so this is the API's own rule (consistent API↔UI) |
| Read join applications count | `DashboardV4.tsx:38` includes project_lead | RLS returns 0 for project_lead (`20261115000000:25`) — harmless |

Checked and consistent: events create/edit (`m14-events/lib/permissions.ts` ↔ `baseline:965-977`, `20261112000000:18`);
booking items and `admins_approve` (`inventory.ts:52-66` ↔ `baseline:850-871` + trigger `20261231000000_admins_approve.sql:65`);
places (`places.ts:53-58` ↔ `20261211000000:51-71`); stays access and stage moves (`stays/lib/server.ts:130-141`,
`stages.ts:55-59` ↔ `hosts_guests`, `stays_guard`); governance layers (`GovernanceClient.tsx:562-564` ↔ `baseline:1070-1073`);
org chart (`m17-org/lib/org.ts` ↔ `can_lead_circle`, `can_edit_org_unit`); Protopia's Blueprint editors (config `admins` ↔
`20261210100000_blueprint_admins_only.sql`).

---

## 5. Dead code and unused dependencies

Confirmed by reading (knip's 79 "unused exports" are mostly used inside their own file; only these have no reference at all):

| Item | Evidence | Note |
|---|---|---|
| `web/src/core/types/database.ts` (135 lines) | no importer; types from the pre-v2 multi-community product (`CommunityPhase`, `MemberRole 'co_creator'`) | **Docs still send people to it**: `web/CONTRIBUTING.md:89,142`, `web/src/core/README.md:44`. Table types are hand-written per module instead |
| `web/src/core/components/ThemeToggle.tsx` | no importer | listed in `web/src/core/README.md:17` |
| Exports with zero references | `TIER_LABEL`, `loadStayedLine` (`core/lib/tiers.ts:17,65`); `isBoardTaskId` (`m14-events/lib/board-tasks.ts:23`); `toLocalDateInput` (`m14-events/lib/calendar.ts:133`); `dottedDate` (`m18-meetings/lib/draft-tasks.ts:75`); `BOOKINGS_VIEWS`, `StayTimeline` (`m20-stays/admin/StaysAdminPage.tsx:41,298`); `ComingNote` (`m20-stays/book/FinishFlow.tsx:215`); `unitOf` (`m20-stays/book/kinds.ts:14`); `stageLabel` (`m20-stays/lib/stages.ts:51`) | abandoned directions in the newest (stays, tiers) code |
| Tables `communities`, `community_members`, `user_connections` | created `baseline:92,109,286`; no `.from()` anywhere in `web/src`; `points_log`, `presence_log` are written by triggers only (keep) | dead schema from the multi-community era; `ARCHITECTURE.md` §2 still lists the first two under Settings |
| v3 look | 77 `DESIGN === 'v4'` / `!== 'v4'` switches in 39 files, plus `DESIGN_REVIEW` forks (`RV`, `V4`) | dead for Protopia (v4 + review on); live only if another community runs `design: ""` — see Questions |
| Legacy imports `@/lib/`, `@/components/`, `@/contexts/`, `@/types/` | none found | |
| `archive/` referenced from `web/src` | none found | |

knip false positives: `open-next.config.ts` (read by the OpenNext CLI), `cloudflare` (`cloudflare:sockets` built-in),
`scripts/build-towns.mjs` (a hand-run generator, documented in `core/components/v4/HomePicker.tsx:5`), `postcss`
(transitive via `@tailwindcss/postcss`). No unused npm dependency found: every Radix package and `tailwindcss-animate`
(`globals.css:3`) has a user. The shadcn `ui/*` unused variants (`badgeVariants`, `DialogFooter`, …) are library
surface; leave them.

---

## 6. Changes that need edits in several files

| Change | Files that must change together |
|---|---|
| Add a role | `src/core/lib/roles.ts` (`MEMBER_ROLES`, `JOINING_OR_ABOVE`, `isCircleAdmin`, `isOpsAdmin`, `isAdvisorOrAdmin`, `ROLE_RANK`, `ROLE_LABELS`); `src/modules/assistant/lib/brain.ts:93-94` (its `MEMBERS` means joining-or-above, unlike `roles.ts`' `MEMBER_ROLES`); `src/modules/m05-join/JoinClient.tsx:63`; `src/modules/assistant/lib/do-catalog.ts:27`; the admin role picker (`modules/admin/UsersAdminClient.tsx`, `PermissionsV4`); `user_profiles_role_check` (`20261104000100_allow_advisor_role.sql:5-6`); ~50 policies and 4 functions with role arrays (§3); `LEXICON.md`; CLAUDE.md role table. Nothing checks that TS and SQL lists match |
| Add a project/task status | check constraints (`20261225000000_later_status.sql:6-12`); `project-status.ts` (4 lists); `tasks.ts:34`; `bell.ts:70`; `menu-server.ts:54,142,227`; inline lists in `circles/page.tsx:71-72`, `task-options.ts:12`, `board-review.ts:97`, `agreements/page.tsx:56`; Do agent enums (`do-plan.ts`, `do-catalog.ts`). D12 is what happened when `later` was added |
| Add a stay stage | `stays_stage_check` + `stays_guard.v_early` (`20270110000000_stays_lead.sql`); 9 SQL functions with stage lists (§3); `stages.ts`; the 20 TS sites in §3. D11 is what happened when `lead` was added |
| Add an optional module | `instance/config.jsonc` `modules`; `web/scripts/instance.mjs:45` known list; `src/core/lib/modules.ts:7` type; `src/core/lib/nav.ts`; a `moduleOn` guard in every page and API route of the module (meetings has 11); pg_cron jobs keep calling a module that's off (`/api/meetings/sweep` answers 404). Stays uses a different mechanism (`STAYS_ON`) |
| Add a config switch the DB must match | `instance/config.jsonc` + `instance.mjs` env mapping + `core/lib/instance.ts` constant (most gated on `DESIGN_REVIEW`) + core migration adding the `community_settings` column + an instance migration setting it + each DB function reading it. D8 is what happens when one side is set by hand |
| Change who may manage circle things | the ~20 TS copies in §3 "Circle-lead rights" + the SQL helpers; nothing ties them |
| Rename a circle | name: safe (one column). Slug: not editable in the UI, and must stay so: FKs without `on update cascade` (`20261104000300_circles_foreign_keys.sql:5-13`), `user_profiles.lead_circles text[]` (trigger-validated only), and text `circle` columns on `meeting_transcripts`, `agent_suggestions`, `deliverables`, `places`, `circle_join_requests` |
| Ship a community migration | must use hour 90–99 (`migration-check.mjs:39-41`); 12 older instance files use core hours and are allow-listed by date (`BEFORE_RULE`); a community migration put in `supabase/migrations/` (D9) isn't checked at all |

---

## 7. Refactor plan (risk removed per hour)

| # | Item | Hours | Removes | Where |
|---|---|---|---|---|
| 1 | Fix the agreements rule (D1): decide the owners, add `private.can_manage_agreement(project_id)` + policies, gate `/agreements`, the project page and the bell with the same TS helper; DB test in `supabase/tests/` | 3 | the broken member → full-member path | core |
| 2 | Make `join_at_once` true in `instance/migrations/20270101900000_protopia_join_at_once.sql` (or a new 90-numbered migration) so files match live; add a pre-deploy check comparing config switches with `community_settings` | 0.5 + 2 | D8 and its siblings | instance + core |
| 3 | Upstream the stays/tiers core exceptions (230 files, 8 core-folder migrations) before core's next migration takes 20270104000000; until then, ask core to skip those numbers; ship the same-number check (core PR #185) | 4–8 | D9 silent skipped migrations, merge conflicts on every release | core + instance |
| 4 | Small write helper `mustChange(res)` (`.select('id')` + empty → error) and use it on every client update/delete that changes someone else's row; start with D1–D3 sites | 3 | D10: every future TS/SQL mismatch becomes a visible error instead of fake success | core |
| 5 | `core/lib/permissions.ts` mirroring the SQL helpers by name, plus a role × action truth-table test that runs both sides; migrate the §3 circle-lead sites; fix D2, D4, D5, D14, D15 on the way; tighten `can_manage_project` or correct the D6 comments | 6–8 | the whole permission-drift class | core |
| 6 | Bookings in one representation (D7): the form sends `${date}T00:00:00Z` like `stay_confirm`; one data migration moves legacy accommodation rows to UTC midnight (dry run first, `stays_from_bookings` style) | 3–4 | clashes and day shifts between stays and bookings | core |
| 7 | `core/lib/dates.ts` (from `m20-stays/lib/show.ts`), one time-zone env name, fix `formatDeadline`/`fmtDate`, server-side `isTaskOverdue`, `bell.ts:71` | 3 | D13 | core |
| 8 | `isOpenTask` / `OPEN_PROJECT_STATUSES` in `project-status.ts`; replace the D12 sites and inline lists | 1.5 | D12, next status addition | core |
| 9 | Import stay stage sets from `stages.ts` in `contacts-server.ts` and `next-action.ts`; name the inline sets | 1 | D11, next stage addition | core (m20) |
| 10 | `getViewer()` cached helper; migrate the 36 lookups | 3 | 2–3 duplicate queries per page, divergent defaults | core |
| 11 | `core/lib/minimax.ts` + update CLAUDE.md's AI section to the real models/limits | 2.5 | D16 | core |
| 12 | Delete `core/types/database.ts`, `ThemeToggle.tsx`, the 10 dead exports, and fix the docs that point to them; drop `communities`, `community_members`, `user_connections` in a core migration after checking RTRN | 1.5 + 1 | stale guidance for agents | core |
| 13 | Move `smtp.ts` to `core/lib/email` | 0.5 | stays depending on the meetings module | core |

Everything except item 2 (and the instance half of item 3) is core: Protopia's repo should only send it upstream
(`cd web && npm run upstream`), per the repo's rules.

---

## 8. Questions (could not show a failure)

1. `src/app/api/governance/ai-check/route.ts:61-64` uses the full `MiniMax-M3` with `max_completion_tokens: 512`. If M3
   reasons before answering (CLAUDE.md says the earlier model always emitted `<think>`), 512 tokens may end before the
   JSON and the check returns `confidence: null` every time. Needs one live call to know.
2. Does any community still run the v3 look (`"design": ""`)? If not, the 77 `DESIGN` switches and the v3 components
   (`HomeClient`, `DashboardPage`, the non-V4 halves of `UsersAdminClient`, `AgreementsAdminClient`…) are dead code.
3. `npm run deploy` (`opennextjs-cloudflare deploy`) vs `npm run deploy:cf` (`wrangler deploy`): CLAUDE.md requires one
   and forbids it in another paragraph. Which one does `ship.mjs` use, and do the two produce the same Worker?
4. `docs/review/tools/rls-effective-by-table.txt` attributes "full members comment on events"
   (`20261114000000:55`) to `events`; it is a policy on `event_comments`. Other passes using the dump should know the
   parser can mis-assign a table.
5. Demoting a circle lead keeps `lead_circles` (`UsersAdminClient.tsx:113-116` writes it unchanged), and
   `private.in_circle()` counts `lead_circles` regardless of role, so a former lead keeps reading that circle's
   circle-only meetings. The leads-are-members trigger keeps them a member anyway (`20261208000000:20-24`), so the
   effect may be intended.
6. `next-action.ts:23` EARLY (talking, call_booked, waiting_list) may deliberately differ from `stages.ts` EARLY (it
   decides when "Confirm" is the next action, and `new` is handled earlier). If so it needs another name.
7. Is `project_lead` meant to update every project and every task at the database level (D6)? The `ops-permissions.ts`
   comment says yes for projects; nothing says so for tasks.
