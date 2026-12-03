# Code review summary (2026-11-28)

Report only: no application code changed. Reviewed `main` 66281ec4 (same code as live v4.152.0).

| File | What |
|---|---|
| `STACK.md` | Stack, tools run, tool triage |
| `ARCHITECTURE.md` | Entry points, data model and who can write what, trust boundaries, external services, duplicated concepts. Also a handoff doc |
| `pass-security.md` | A: 3 high, 6 medium, 9 low |
| `pass-correctness.md` | B: 9 medium, 13 low |
| `pass-performance.md` | C: 24 items ranked by the load at which each breaks |
| `pass-consistency.md` | D: 16 findings, duplicated-concepts table, refactor plan with hours |
| `pass-tests.md` | E: the 10 behaviours that hurt most if they break silently, and which ones have tests |
| `tools/` | Raw tool output: gitleaks, npm audit, semgrep, knip, tsc, eslint, RLS and SECURITY DEFINER dumps |

**How to read the marks.** **✔ verified** means the main session re-read the code after the pass and confirms the
path. Everything else is the pass's own claim, with its confidence. The pasted brief was cut off partway through
pass E, so this review covers passes A–E. If the brief had later phases (for example a final verification or a fix
plan), they weren't run.

---

## The short version

The code is better than "vibe-coded" suggests in the places that were designed with care: the role guard on
`user_profiles`, the stays tables (RLS tested as non-admins, double booking blocked by an exclusion constraint), the
private-link routes, and the Ask/Do agent re-checking every action against the person's rights. TypeScript strict
mode is clean, and lint is clean.

The weak spots sit where those guarded systems touch older or newer parts:

1. **Signing up gets you further than intended.** Anyone with an email can sign up, and with joining-at-once
   switched on, `rpc('join_now')` makes them `joining` straight away. Everything gated at "joining" is therefore
   open to the internet: meeting transcripts, meeting inserts, the AI endpoints.
2. **The meeting pipeline trusts its input table.** It runs with the service role on rows any account can insert.
3. **Silent failures in the browser.** About 37 of 60 client `.update()` calls never check that a row changed. When
   the database refuses a write, the screen still looks saved. This is how several role mismatches between the
   screens and the database stay unnoticed.
4. **Almost no automated tests.** The database tests that exist are good, but nothing runs them, and their runner
   exits 0 even when a test prints FAIL.
5. **Hard row caps that don't fail loudly.** Supabase returns at most 1000 rows by default, and the code also sets
   its own caps (400 tasks in Ask/Do, 120 per circle in board review). Today's data is far below them; the lists
   will quietly cut off as Protopia grows.

---

## Fix first (ranked across passes)

| # | Finding | Sev | Where | Status |
|---|---|---|---|---|
| 1 | **Any account can insert a `meeting_transcripts` row** with `status='done'` and any text. The 2-minute sweep then processes it with the service role: it drafts tasks, commits a note to the second-brain repo and emails circle leads. The insert policy checks only `created_by = auth.uid()`, and `processMeeting` never checks the requester's role. | high | `supabase/migrations/20261121000000_meetings.sql:42`, `web/src/app/api/meetings/sweep/route.ts:25-44`, `m18-meetings/lib/pipeline.ts` | ✔ verified (A-H1) |
| 2 | **Fireflies meetings waiting for review are readable by every joining member**, full transcript included. The insert leaves `visibility` at its default `'community'`, and with join-at-once on that means anyone who signs up. | high | `web/src/app/api/fireflies-ingest/route.ts:38-45`, `20261121000000_meetings.sql:39` | ✔ verified path (A-H2); real impact depends on what the Fireflies filter forwards |
| 3 | **pdfjs-dist 5.7.284 advisory** (JavaScript runs from a crafted PDF), loaded without `isEvalSupported: false`. A PDF handed to an admin for a Blueprint scan would run in the portal's origin. | high | `m04-blueprint/lib/pdf-text.ts:6`, `pdf-images.ts` | A-H3, medium confidence |
| 4 | **The private-link `/account` route can set a password on a real account.** It treats the account as a placeholder while `user_metadata.placeholder` is true, and only this route ever clears that flag. Anyone holding one of that guest's links (they never expire) can take over the account, even after the guest has signed in another way. Pass A said there was no takeover here; pass E found this path; the code supports E. | medium | `web/src/app/api/stays/link/[token]/account/route.ts:25-28` | ✔ verified (E) |
| 5 | **Agreements: the screens and the database disagree.** Circle leads and project creators get the review screens, but RLS lets only admins and project leads read or decide agreements. Circle leads see an empty queue, and creators never see offers on their own project. | high | `20261104000000_myconet_core_baseline.sql:873-880` vs `app/agreements/page.tsx:24`, `ProjectDetailClient.tsx:94` | ✔ verified (D1) |
| 6 | **Stays core exceptions put 8 migrations in the core folder** (20270104–20270110), numbered past core's last (20270103). Core's next migration will collide with them, and the check doesn't catch a same-number clash inside one folder (core PR #185 targets this). | high | `supabase/migrations/2027010[4-9]*`, `2027011000*`; `web/scripts/migration-check.mjs:29-46` | ✔ verified (D9) |
| 7 | **Ask/Do skips its rights check for tasks outside the 400-task board.** `blocked()` drops unknown task ids, so `tasks.every(...)` passes on an empty list, and `moveAll` updates every raw id with the service role. The code then throws, so no `agent_actions` row is written and the change can't be undone. Only possible once there are more than 400 tasks. | medium (low today) | `modules/assistant/lib/do-actions.ts:40,109,117,143-151` | ✔ verified (A-L3, E, C3) |
| 8 | **The database-test runner exits 0 when a test prints FAIL**, and nothing runs it. The verify skill also says no harness exists. | high (process) | `supabase/tests/run.sh`, `stays-boundary.sql:273`, `skills-src/verify/SKILL.md:51` | ✔ verified (E) |
| 9 | **The `joinAtOnce` switch disagrees between files and live.** The config says on, the instance migration sets `false`, and live was changed by hand. Replaying migrations (a new environment, or a restore) quietly turns joining-at-once off. | medium | `instance/migrations/20270101900000_protopia_join_at_once.sql:6`, `instance/config.jsonc` | ✔ verified (D8) |
| 10 | **Applicants set `points_value` on their own agreement.** No screen shows it, and accepting awards it. | medium | `20261117000200_agreements_insert_pending_only.sql:11-26` | A-M1 |
| 11 | **Anyone signed in can reschedule any public event**, which also writes back to Google Calendar through the service account. Deliberate (core v4.16.4, "everyone signed in can change when an event starts"), but with open signup it's open to strangers. | medium | `20261118000000_event_times_everyone.sql:10-40` | ✔ verified, by design (A-M6) |
| 12 | **Tasks drafted from circle-only meetings are readable by anonymous visitors** (`deliverables` select is `using (true)`). | medium | `baseline.sql:931` | A-M4 |
| 13 | **Anonymous visitors can list every profile**, including guests' placeholder profiles and people who opted out. Column-level privacy is waiting on PR #192 / #243. | medium | `20261115000100_public_profiles.sql:21` | A-M3 |
| 14 | **The MiniMax endpoints have no limit that holds** (ai-check, agent/plan, assistant, events/photo). One account can burn the AI budget and the GitHub token's quota. | medium | `app/api/governance/ai-check/route.ts:9-10` and others | A-M5 |
| 15 | **Unlimited emails to strangers**, with auth accounts created for them, through the private-link update route and signed-in stay requests (no rate limit on these paths). | medium | `api/stays/link/[token]/update/route.ts:56-67` | A-M2 |
| 16 | **Stay confirm books at UTC midnight; the bookings form books at local midnight.** Back-to-back stays then clash ("already booked"), or the calendar shifts them a night. Found independently by B and D. | medium | `20270104000000_stays.sql:538`, `m15-bookings/ItemModal.tsx:72` | B-T1, D7 (high confidence) |
| 17 | **Profile save ignores every error.** Offers and requests are deleted and then re-inserted, so a failed insert wipes them. | medium | `app/profile/edit/page.tsx:526-610` | B-B1 |
| 18 | **Votes show as cast even when the database refused them.** The tally also uses each voter's role today, not their role when they voted, and the database still accepts votes after `closes_at`. | medium | `m09-governance/GovernanceClient.tsx:205,216`, `core/lib/proposal-checks.ts` | B-B2, E |
| 19 | **A guest's cancel can race the admin's Confirm**, leaving a confirmed booking on a cancelled stay. Cancel and finish also return ok when their writes failed. | medium | `api/stays/link/[token]/cancel/route.ts:13-21`, `finish/route.ts` | B-C1, B-B4 |
| 20 | **Page renders may already be near the Workers free plan's 50-subrequest cap.** A lead on `/dashboard` makes about 49–56 calls: menu and stay loads run twice, and the legacy v3 dashboard's fetches are thrown away. | high (if on the free plan) | `DashboardPage.tsx:35`, `DashboardV4.tsx:88,110`, `layout.tsx:54-73` | C1, medium confidence, not re-checked by the main session. **Check which Workers plan Protopia is on first** |

Next tier (scale): `/operations` loads the whole board in about 14 sequential round trips (C13). Stays admin lists
have no limit and `listUsers` reads only page 1 (C14, B-N2). The members page runs fuzzy matching against every
profile on every view (C15). The calendar cuts off at 1000 events, and putting every event id in one URL breaks at
roughly 200–400 events (C4). The stays daily job has N+1 loops (C2; it has no caller yet). Hot columns have no
index: `deliverables.assignee_id`, `project_id`, `needs_review`, `source_meeting_id`, and `proposal_votes.user_id`
(C19).

## Where the passes agree (more likely real)

- The UTC vs local booking date: B-T1 and D7.
- The Ask/Do 400-task cap: A-L3, B-N1, C3 and E. Today's risk is low; it becomes a security and correctness issue
  past 400 tasks.
- The non-atomic rate limit on public stays routes: B-C2, C24 and A.
- Duplicate meetings from Fireflies, because `fireflies_id` isn't unique: B-R1 and C12.
- Date-only values shown in the wrong zone (the React #418 class of bug): B-T2 and D13.
- Client writes that hide RLS refusals: B-B1/B2/B3 and D10. This is the mechanism behind D1, D2 and D3.

## Disagreements resolved

- **The private-link `/account` route** (A said no takeover; E said medium): the code supports E. See row 4.
- **The `tools/rls-effective-by-table.txt` parser** filed "full members comment on events" under `events`. Pass D
  caught it; the dump is fixed (quoted policy names containing " on "), and the policy now sits under
  `event_comments`.

## Not covered

- **Supabase security and performance advisors weren't run**: no linked CLI and no MCP. Running them against the
  live project needs Sonia's OK.
- **Nothing was executed against a database**: SQL claims come from reading the migrations in order. Live state can
  differ, as `join_at_once` shows (row 9).
- **Workers plan, live row counts, and whether stays SMTP is configured**: questions in the pass files.

## Suggested order (from pass D's plan and pass E's test order)

1. Close the meeting-insert hole (row 1): restrict the insert to the upload route's shape, or drop the policy and
   insert through the route. Set `visibility` to `'circle'` (or leads-only) for meetings waiting for review
   (row 2). About 1–2 h.
2. Make `run.sh` fail on FAIL, add a Postgres CI job that applies core plus instance migrations and runs
   `supabase/tests`, and fix the verify skill's wording. About 2–3 h.
3. Bump `pdfjs-dist` (and `next` / `@opennextjs/cloudflare`) and set `isEvalSupported: false`. About 1 h, plus a
   regression check of the Blueprint scan.
4. Fix the `/account` placeholder check (base it on the profile's `approved` flag, or on whether the account has
   ever signed in) and make link tokens expire. About 1–2 h.
5. Agreements rule (D1): one SQL helper, the same helper in TS, and a test. About 3 h.
6. A `mustChange()` helper for client writes, starting with profile save, votes, task drag and agreements. About 3 h.
7. Make the `join_at_once` instance migration match live, and add a pre-deploy config-vs-database check.
   About 2.5 h.
8. Upstream the stays and tiers core exceptions before core takes 20270104 (4–8 h, together with Oscar).

Items 1, 2, 4, 5 and 6 are core changes (`npm run upstream`), not Protopia-only.
