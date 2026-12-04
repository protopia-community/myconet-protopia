# Pass C: performance and scalability (review, 2026-11-28)

Code: `main` at 66281ec4. This review only reads code: nothing was built, run or measured against the live database.
Assumptions used throughout:

- **Workers free plan: 50 subrequests per request.** `instance/log.md:595` records the pipeline hitting that limit on
  2026-11-17. Every `fetch` counts, and so does every Supabase REST, RPC or Auth call. OpenNext runs `middleware.ts` in
  the same Worker invocation as the page, so I count the middleware's `getUser()` against the page's budget (medium
  confidence).
- **PostgREST `max_rows` = 1000**, the Supabase hosted default. `supabase/config.toml` isn't in the repo, so this
  can't be confirmed from code. A query with no `.limit()`, or a `.limit()` above 1000, silently returns at most 1000
  rows.
- **URL length.** supabase-js sends `.in(col, ids)` as a GET query string of about 37 bytes per UUID. Gateways
  commonly refuse request lines over about 8–16 KB, which is roughly 200–400 UUIDs. The code already chunks at 150 ids
  in `m07-ops/lib/decisions.ts:42-45` for this reason.
- Scale today is tens of members and a few hundred rows per table. Targets: 100x traffic and 1000x data.

## Ranked by the load at which it breaks

| id | title | breaks at | severity | confidence | file:line |
|---|---|---|---|---|---|
| C1 | Page renders already use up the 50-subrequest budget (duplicated menu and stay loads, legacy dashboard fetches) | **today**: a member or lead on `/dashboard` makes ~49–56 calls | high | medium | `web/src/modules/m00-dashboard/DashboardPage.tsx:35`, `DashboardV4.tsx:40,88,110`, `web/src/app/layout.tsx:54-73`, `web/middleware.ts:23` |
| C2 | Stays daily job: N+1 loops plus a `getUserById` fan-out on every team email | ~2–3 holds ending on the same morning (team of ~5) | high (once wired) | high | `web/src/app/api/stays/daily/route.ts:50-104`, `web/src/modules/m20-stays/lib/mail.ts:44-53` |
| C3 | Ask/Do reads only the **oldest** 400 tasks, done ones included | 400 rows in `deliverables` | high | high | `web/src/modules/assistant/lib/do-actions.ts:40` |
| C4 | Calendar: events are capped at 1000, and the RSVP lookup puts every event id in the URL | ~200–400 events in [−365 d, ∞), and the daily feed adds ~270 future rows by itself | high | medium | `web/src/app/calendar/page.tsx:41-59` |
| C5 | `/meetings` task counts put every meeting id in one URL | ~200–400 meetings | medium | medium | `web/src/app/meetings/page.tsx:13-29` |
| C6 | Stays contacts: the last touch comes from 1000 events shared by all stays, and phones come from an unchunked `.in()` of every stay person | ~50–100 stays (events) · ~200–400 stay people (URL) | medium | medium | `web/src/modules/m20-stays/admin/contacts-server.ts:82-83` |
| C7 | Where suggestions came from: an unchunked `.in('id', ≤300 ids)` | ~200–400 task ids in open suggestions | medium | medium | `web/src/modules/m07-ops/lib/pm-data.ts:39-46` |
| C8 | Board review reads a circle's **oldest** 120 open tasks | 120 open tasks in one circle | medium | high | `web/src/modules/m07-ops/lib/board-review.ts:24,98-99` |
| C9 | An Ask/Do confirmation with ≥5 merges overflows the budget: half-made change, no undo record | 5 `merge_projects` in one confirmation | medium | high | `web/src/app/api/agent/do/route.ts:22-81`, `web/src/modules/assistant/lib/do-actions.ts:172-191` |
| C10 | Meeting email looks up each lead's address separately (`getUserById`) | ~15–17 leads and admins across the circles involved | medium | medium | `web/src/modules/m18-meetings/lib/notes-email.ts:46-49` |
| C11 | Board review makes ~45 subrequests before GitHub retries | 6 auto-merges + moves into ≥5 projects, or a 409 retry | medium | medium | `web/src/modules/m07-ops/lib/board-review.ts:95-262` |
| C12 | Concurrent Fireflies ingests duplicate a meeting, and every hourly resend adds another copy | the first concurrent or retried delivery | medium | medium | `web/src/app/api/fireflies-ingest/route.ts:30-44`, `supabase/migrations/20261121000000_meetings.sql:10` |
| C13 | `/operations` loads the whole board (1000-row cap, tasks with no date are dropped first) in ~14 sequential round trips | 1000 rows in `deliverables` | high | high | `web/src/app/operations/page.tsx:37-45,111,123-154` |
| C14 | Stays admin: people and payments have no limit (1000 cap, **newest** payments dropped), and `listUsers` reads one page | ~1000 stay people or payments (~300–500 stays) · 1000 accounts | high | high | `web/src/modules/m20-stays/admin/admin-server.ts:41-46`, `contacts-server.ts:93` |
| C15 | Members page loads every profile and bio, then runs fuzzy matching against everyone in the request | CPU: a few hundred members (free plan) · list cut off at 1000 | high | medium | `web/src/app/members/page.tsx:56-110`, `web/src/modules/m01-network/MembersV4.tsx:39`, `web/src/modules/m01-network/lib/match-score.ts:54-82` |
| C16 | Agent, pipeline, board review and task picker each load every profile, so people past row 1000 can't be found | 1000 profiles | medium | high | `do-actions.ts:41`, `do-catalog.ts:101`, `pipeline.ts:80`, `board-review.ts:100`, `task-options.ts:11` |
| C17 | One GitHub token serves everything, and the caches are per isolate: assistant reads and meeting writes fail together | ~400 cold assistant questions per hour (5000/h limit) | medium | medium | `web/src/modules/assistant/lib/brain.ts:35-91`, `web/src/modules/m18-meetings/lib/second-brain.ts:225-262` |
| C18 | One Gmail account sends everything, and SMTP runs inside the public booking request | ~500 recipients per day (consumer Gmail) | medium | medium | `web/src/modules/m20-stays/lib/mail.ts:17-53`, `web/src/app/api/stays/request/route.ts:76-79` |
| C19 | No index behind the queries every page runs (`deliverables.assignee_id`, `proposal_votes.user_id`, …) | ~50–100k tasks or votes at 100x traffic | medium | medium | `web/src/core/lib/menu-server.ts:142,226-230`; indexes in `supabase/migrations/*` |
| C20 | 3 Supabase Auth round trips per page, no streaming, and 46 `router.refresh()` calls re-run the whole page | latency grows with distance to Supabase · Auth load is 3x page views | low | medium | `web/middleware.ts:23`, `web/src/app/layout.tsx:54-73` |
| C21 | Meeting sweep: MiniMax is the only provider, there's no backoff, and 3 attempts park a meeting for good | a MiniMax outage longer than ~6 min | low | medium | `supabase/migrations/20261127000000_meetings_sweep_per_meeting.sql:21-27`, `web/src/app/api/meetings/sweep/route.ts:38` |
| C22 | The assistant loads every document's full text on every question | a library of a few MB · up to 300k characters per question | low | high | `web/src/app/api/assistant/route.ts:51-58` |
| C23 | Meeting counts per circle are computed in JS from up to 1000 rows | 1000 meetings | low | high | `web/src/modules/m18-meetings/lib/counts.ts:7` |
| C24 | Stays rate limit is check-then-insert, so parallel requests all pass | N parallel requests from one IP | low | high | `web/src/modules/m20-stays/lib/guard.ts:52-62` |

---

## Findings

### C1. Page renders already use up the 50-subrequest budget

- **Location:** `web/middleware.ts:23`; `web/src/app/layout.tsx:54-73`; `web/src/core/lib/menu-server.ts:137-232`;
  `web/src/modules/m20-stays/lib/my-stay.ts:20-38`; `web/src/modules/m00-dashboard/DashboardPage.tsx:35-101`;
  `web/src/modules/m00-dashboard/DashboardV4.tsx:40-110`; `web/src/modules/home/HomeV4.tsx:60-90`.
- **Failure scenario:** Protopia runs with `design: "v4"`, `designReview: true` and stays on. Static count for one
  signed-in **member** loading `/dashboard`:
  - middleware `getUser`: 1
  - layout: `getUser`, circles, branding, profile, `loadMyStay` (2–4), and `reviewMenuState` (tasks count, task,
    proposals, votes, and `loadProfileCompletion` ×4): 14–16 in all
  - `DashboardPage`: `getUser`, then **14 "publicFetches" for the v3 dashboard, which are thrown away when
    `DESIGN === 'v4'`** (line 124), then profile, application and `profile_details`: 18
  - `DashboardV4`: 6 parallel queries, then `loadMyStay` **again** and `loadMenuState` **again** (neither is wrapped
    in React `cache()`): 16–18

  Total: ~49–53. A circle lead adds the applications count, `lead_circles` and the drafts query to each of the two
  menu loads, plus `pendingApps`: ~56. Past 50, the 51st `fetch` throws "Too many subrequests" and the page fails.
  `/home` is ~35 for a member and ~43 for a lead, because `HomeV4` also calls `loadMenuState`. `/operations` for a lead
  is ~45 and grows by 2 per 150 drafts (`decisions.ts:44-45`).
- **Breaks at:** today, or as soon as one more query is added to the layout, assuming the free plan and that the
  middleware shares the budget.
- **Fix direction:**
  - Wrap `loadMenuState`, `loadMyStay`, `loadProfileCompletion` and the "who am I" profile read in React `cache()`.
  - Drop the v3 `publicFetches` when `DESIGN === 'v4'`.
  - Have `DashboardV4` and `HomeV4` take the menu from the layout instead of reloading it.
  - Fold the menu counts into one RPC.
  - Or move to Workers Paid.
- **Confidence:** medium. The counts come from reading the code. Whether a page fails today depends on the account's
  plan and on OpenNext sharing one budget between middleware and page.

### C2. Stays daily job: N+1 loops plus a `getUserById` fan-out on every team email

- **Location:** `web/src/app/api/stays/daily/route.ts:50-64` (hold loop), `69-77`, `80-83` (one update per stay),
  `104`; `web/src/modules/m20-stays/lib/mail.ts:44-53` (`teamEmails`: 3 queries plus one `auth.admin.getUserById` per
  team member, up to 20).
- **Failure scenario:** each ended hold makes these calls:
  - payment-claims select, booking update, stay update, `logStay`
  - `teamEmails`: 3 queries plus T `getUserById` calls
  - `peopleOf`, and `logStay` again inside `sendStayMessage`

  With a team of T = 5 that's ~14 per stay. The run itself adds ~10 base queries, one update per arriving or departing
  stay (up to 20 + 20), and a morning summary that calls `teamEmails` again (~9). Three holds ending on the same
  morning come to ~65 calls. The Worker throws partway through: some bookings are cancelled while their stays still
  say confirmed, and the arriving/left updates and the summary never run. With `PER_JOB = 6` the job tries up to 6
  ended holds per run, so it is designed past its own limit.
- **Breaks at:** ~2–3 ended holds in one run with a team of ~5, fewer with a bigger team. `teamEmails` makes the same
  fan-out on the request path of `/api/stays/request`, `/link/[token]/paid`, `/cancel`, `/update` and `/finish`.
- **Fix direction:** read team emails once per run, through one SECURITY DEFINER RPC that joins `auth.users` instead
  of N `getUserById` calls. Batch the stage updates (`update … where id in (…)`). Cap the job by a subrequest
  counter, not per-job counts.
- **Confidence:** high on the per-stay count; medium on the exact threshold. The job isn't wired to a scheduler yet
  (`ARCHITECTURE.md` §1.3), so this bites at go-live.

### C3. Ask/Do reads only the oldest 400 tasks

- **Location:** `web/src/modules/assistant/lib/do-actions.ts:40`:
  `deliverables … .order('created_at').limit(400)`, with no status filter.
- **Failure scenario:** once `deliverables` holds more than 400 rows (done tasks included; the meeting pipeline adds
  several per meeting), the newest tasks aren't on the `Board`. The planner never sees them (`do-plan.ts:23`).
  `describe()` and `blocked()` can't find them (`do-actions.ts:57`), so `/api/agent/do` answers "A change that no
  longer fits the board" for exactly the tasks people just created. `loadRefs` passes the same truncated list to the
  general catalog.
- **Breaks at:** 400 rows in total. Today's "few hundred" puts this close.
- **Fix direction:** load only open tasks (`.neq('status','done')`), newest first. On `do`, load the task ids the
  actions name instead of the whole board.
- **Confidence:** high.

### C4. Calendar: events capped at 1000, RSVP lookup by URL

- **Location:** `web/src/app/calendar/page.tsx:41-45` (events from 365 days ago onward, no upper bound, no limit,
  ascending), `57-59` (`event_rsvps.in('event_id', eventIds)`).
- **Failure scenario:** the feed sync writes every occurrence 90 days ahead (`feed-url.ts:5`), including daily
  categories (Food, Movement, Focus hours). `calendar_feed_apply` only deletes rows from today forward
  (`20261112000000_event_categories.sql:60-61`), so past occurrences pile up.
  - With three daily series, the future alone is ~270 rows. The RSVP query then carries ~270 × 37 bytes ≈ 10 KB of ids
    in its URL. A rejected request comes back as `data: null` (the error is ignored), so every signed-in person sees
    no RSVPs.
  - After about a year of daily series, past + future > 1000. PostgREST returns the oldest 1000 and the **upcoming**
    events vanish from the calendar.
- **Breaks at:** RSVPs at ~200–400 events in the window (possibly already, depending on the feeds); the event list at
  1000.
- **Fix direction:** query a visible range (month or week) with `.lte('starts_at', end)`. Fetch RSVPs by
  `user_id = me` or with an RPC instead of an `in` list of event ids. Leave daily series out of the default load.
- **Confidence:** medium, because the URL limit and the real event count aren't verified; high for the 1000 cap
  (assuming the default).

### C5. `/meetings` task counts put every meeting id in one URL

- **Location:** `web/src/app/meetings/page.tsx:13-15` (all meetings with `summary` and `action_items`, no limit),
  `27-29` (`deliverables.in('source_meeting_id', ids)` over every meeting).
- **Failure scenario:** at ~200–400 meetings the query string goes over the gateway limit. The error is ignored, so
  every meeting shows 0 tasks and 0 drafts. At 1000 meetings the list itself is cut off.
  `deliverables.source_meeting_id` has no index, so the count query also scans the table.
- **Breaks at:** ~200–400 meetings, which is about a year at today's pace.
- **Fix direction:** paginate the list (for example 50 at a time), and count in SQL (an RPC or view grouped by
  `source_meeting_id`) instead of shipping ids. Add an index on `deliverables(source_meeting_id)`.
- **Confidence:** medium.

### C6. Stays contacts: last touch and phones break early

- **Location:** `web/src/modules/m20-stays/admin/contacts-server.ts:82` (`stay_events … order('at', desc).limit(3000)`
  over **all** stays) and `83` (`stay_contacts.in('person_id', data.people.map(p => p.id))`, every stay person).
- **Failure scenario:**
  - The 3000 limit is capped at 1000. Every email, link opened, payment and note writes a `stay_events` row (~10–20
    per stay). Past ~50–100 stays, `lastEvent` (line 84-85) is empty for every stay whose newest event isn't among the
    newest 1000 events overall.
  - The phone/arrival query lists **every** stay person's id. At ~200–400 people the URL is refused, the error is
    ignored, and every phone and arrival column goes blank.
- **Breaks at:** ~50–100 stays (last touch); ~200–400 stay people (phones).
- **Fix direction:** get the last event per stay with an RPC or a `distinct on (stay_id)` view. Read contacts only for
  the visible rows, or join them server-side in one RPC.
- **Confidence:** medium.

### C7. Where suggestions came from: an unchunked `.in()`

- **Location:** `web/src/modules/m07-ops/lib/pm-data.ts:39-46`. `withSources` sends up to 300 task ids in one
  `.in('id', ids)` and one `.in('deliverable_id', ids)`. The same team chunked at 150 in `decisions.ts:42-45`.
- **Failure scenario:** with open suggestions naming more than ~200–400 tasks, both queries are refused. Their errors
  aren't checked, so every suggestion on `/operations` loses its source (meeting, who said it). This runs on every
  `/operations` render for signed-in people.
- **Breaks at:** ~200–400 task ids across open suggestions.
- **Fix direction:** reuse the `chunks(ids, 150)` helper, or one RPC.
- **Confidence:** medium.

### C8. Board review reads the oldest 120 open tasks

- **Location:** `web/src/modules/m07-ops/lib/board-review.ts:24` (`MAX_TASKS = 120`), `98-99`
  (`.order('created_at').limit(MAX_TASKS)`).
- **Failure scenario:** a meeting adds drafts to a circle that already has 120 open tasks.
  `requestBoardReview` asks for a review because of the **new** tasks, but the review reads the 120 oldest. The new
  drafts are never merged, filed or offered to anyone, and `board.md` leaves them out. Dedup stops working exactly
  for busy circles.
- **Breaks at:** 120 open tasks in one circle.
- **Fix direction:** order by `created_at desc` (or put drafts and tasks without a project first), and say in the
  prompt that older tasks were left out.
- **Confidence:** high.

### C9. Ask/Do with ≥5 merges overflows the budget mid-change

- **Location:** `web/src/app/api/agent/do/route.ts:22-81`; `web/src/modules/assistant/lib/do-actions.ts:144-191`.
- **Failure scenario:** before the loop the route makes 7 calls (middleware, `doMe` ×2, `loadBoard` ×4). Each
  `merge_projects` makes:
  - `moveAll` 1–2, a rename 0–1, 4 table re-points, a `select *` and a delete
  - an `agent_actions` insert

  That's 8–10 per merge. A confirmation with 5 merges (the planner allows 8) passes 50. The fifth merge throws partway
  through (for example after re-pointing updates and before the delete). `execute` catches the error, but the
  `agent_actions` insert that carries `rows/removed` is itself a subrequest and fails. The change is half made and
  **has no Undo record**.
- **Breaks at:** 5 merges, or about 6 event changes (`do-events.ts`: 3 row reads plus 1–3 writes each), in one
  confirmation.
- **Fix direction:** do each merge in one SECURITY DEFINER RPC (one subrequest, and atomic). Cap the actions per
  confirmation by cost, not by count.
- **Confidence:** high on the count.

### C10. Meeting email looks up each lead's address separately

- **Location:** `web/src/modules/m18-meetings/lib/notes-email.ts:46-50`. It makes one `auth.admin.getUserById` per
  recipient **before** `slice(0, MAX_RECIPIENTS)`.
- **Failure scenario:** the sweep request makes ~32 calls before the email step:
  - selects and claims
  - Fireflies refresh
  - 5 reads, the AI call, link/task/log batches
  - two `saveNote` calls (2+ each), updates and logs

  A meeting that touches circles with more than ~15–17 leads and admins combined, plus `MEETINGS_EMAIL_ALWAYS_TO`,
  overflows. The email step and `release()` fail, so `processing_started_at` stays set. The meeting is re-run after
  10 minutes (AI cost again, the note saved again) up to `sweep_attempts`, and the email is never sent.
- **Breaks at:** ~15–17 recipients, fewer when a renamed meeting also triggers `listPaths` and deletes.
- **Fix direction:** one RPC returning the leads' emails (SECURITY DEFINER over `auth.users`); apply the cap before
  the lookups.
- **Confidence:** medium.

### C11. Board review: ~45 subrequests before GitHub retries

- **Location:** `web/src/modules/m07-ops/lib/board-review.ts:95-101,148,199-262`;
  `web/src/modules/m07-ops/lib/circle-space.ts:31,71-80`; `web/src/modules/m18-meetings/lib/second-brain.ts:193-262`.
- **Failure scenario:**
  - Base cost ~21: `board_reviews` read and upsert, 5 reads, undone actions, the AI call, the stale-suggestions
    update, the insert, the log, `listPaths`, `org_units`, meetings, the README read, two `saveNote` calls (GET+PUT
    each) and the final update.
  - Up to 6 auto-merges at 3–4 calls each (`mergeTasks`), plus one update per project that receives moves.

  Six merges and five target projects reach ~50. A GitHub 409 (two reviews writing at once, which the code expects:
  v4.121.0) adds 1–2 calls per retry. The overflow hits the GitHub writes and the final `board_reviews` update. The
  circle is reviewed again next sweep with `attempts` incremented, and the AI is billed again.
- **Breaks at:** about 6 merges plus ≥5 move targets, or fewer with 409 retries.
- **Fix direction:** batch the merges in an RPC. Skip rewriting the README when it's unchanged (it's read already;
  compare before `saveNote`). Count subrequests and stop before the second-brain writes, leaving them for the next
  run.
- **Confidence:** medium.

### C12. Concurrent Fireflies ingests duplicate a meeting

- **Location:** `web/src/app/api/fireflies-ingest/route.ts:30-44`; `meeting_transcripts.fireflies_id` has no unique
  constraint or index (`supabase/migrations/20261121000000_meetings.sql:10`).
- **Failure scenario:** the filter resends a meeting (the code says every hour) while an earlier call is still in
  `fetchTranscript`. Both see no row and both insert.
  - From then on `.maybeSingle()` on `fireflies_id` finds 2 rows and returns an error with `data: null`. The error is
    ignored, so `existing` is null and **every later resend inserts another copy**.
  - Each copy runs the meeting pipeline, so tasks and notes are duplicated.
  - `/api/fireflies-events` hits the same `maybeSingle` error and answers "not a meeting of this community".
- **Breaks at:** the first overlapping delivery; more likely at 100x meetings.
- **Fix direction:** a partial unique index on `fireflies_id`, and `insert … on conflict do nothing`. Check `error`
  on the lookups.
- **Confidence:** medium. The race depends on delivery timing; the amplification once two rows exist is certain.

### C13. `/operations` loads the whole board in ~14 sequential round trips

- **Location:** `web/src/app/operations/page.tsx`:
  - 37-40: every project, done ones included, no limit
  - 42-45: every task, no limit, ordered by `due_date` ascending (NULLs last)
  - 87-111: every subscription; `user_profiles.in(uniqueUserIds)` over all project creators and leads
  - 123-154: every await runs in sequence
- **Failure scenario:**
  - At 1000 rows in `deliverables` (done tasks are never archived), PostgREST returns the first 1000 by due date. Tasks
    with **no date** (most meeting drafts and ideas) disappear from the board without a word.
  - At ~200–400 distinct project leads and creators, the profile `.in()` is refused and leads show without names.
  - The page waits on ~14 sequential round trips (getUser → profile → promote → projects → tasks → updates → subs →
    profiles → directory → decisions (4+ steps) → meeting counts → circle members (2) → task options). On top of that
    come the layout's ~5 levels and no `loading.tsx` (no streaming). Time to first byte is the sum: ~1–2 s at
    50–100 ms per round trip from a far PoP.
  - All tasks go into the RSC payload.
- **Breaks at:** 1000 tasks (rows lost); latency degrades all along.
- **Fix direction:** load open tasks plus recently done ones (for example done in the last 30 days), paged per
  column. Run the independent loads in one `Promise.all`. Add `loading.tsx` to stream.
- **Confidence:** high, given the 1000-row default.

### C14. Stays admin: people and payments have no limit

- **Location:** `web/src/modules/m20-stays/admin/admin-server.ts`:
  - 41: `stays.limit(2000)`, which PostgREST caps at 1000
  - 42: every `stay_people`
  - 43: every `stay_staff`
  - 44: every `stay_payments`, **oldest first**

  Also `contacts-server.ts:93`: `listUsers({ page: 1, perPage: 1000 })`.
- **Failure scenario:**
  - Past 1000 payment rows the newest payments are the ones dropped: the stays most in need of checking show unpaid.
  - Past 1000 stay people, stays show with no booker or party names.
  - Past 1000 auth accounts, `/admin/people` marks later people as "guest" with no email.
- **Breaks at:** ~1000 stay people or payments (~300–500 stays at 2–3 people each); 1000 accounts.
- **Fix direction:** load per visible page or filter, or per open stays (by stage); page through `listUsers`, or use
  an RPC over `auth.users`.
- **Confidence:** high, given the 1000-row default.

### C15. Members page: every profile and bio, matched in the request

- **Location:** `web/src/app/members/page.tsx:56-66` (every listed profile; `user_bio.select('*')` for everyone),
  `92-110` (`computeMatch` against every profile); `web/src/modules/m01-network/MembersV4.tsx:39-45` (every profile,
  offer, request and bio again); `web/src/modules/m01-network/lib/match-score.ts:54-82` (allocating Levenshtein),
  `109-135` (4 cross products of skill and interest lists per pair). The same loads happen in
  `web/src/app/members/discover/page.tsx:21` and `web/src/app/members/matches/page.tsx:81`.
- **Failure scenario:**
  - **CPU.** With ~10 skills and ~10 interests each, one pair costs ~400 `fuzzyMatch` calls, each allocating two
    arrays and doing ~100 cell operations: ~40k operations and ~800 allocations per pair. At 300 members that's
    ~12M operations per `/members` view, well past the free plan's 10 ms CPU, so the Worker answers 1102.
  - **Cut-off.** At 1000 listed members, PostgREST cuts the people list, bios and offers at 1000. Members alphabetically
    after the 1000th never appear on `/members`, and matches are computed over an arbitrary 1000.
  - Every view also sends every bio (`select('*')`, long text fields) from Supabase.
- **Breaks at:** CPU at a few hundred members (free plan; ~10k on paid); the list at 1000.
- **Fix direction:** precompute matches when a bio changes (a table of top matches per person, or a SQL function)
  instead of N matches per page view. Paginate the member list. Select only the matched columns.
- **Confidence:** medium. CPU is estimated, not measured.

### C16. Whole-profile loads in the agent, pipeline, board review and task picker

- **Location:** `web/src/modules/assistant/lib/do-actions.ts:41`, `web/src/modules/assistant/lib/do-catalog.ts:101`,
  `web/src/modules/m18-meetings/lib/pipeline.ts:80`, `web/src/modules/m07-ops/lib/board-review.ts:100`,
  `web/src/modules/m07-ops/lib/task-options.ts:11`, `web/src/app/circles/page.tsx:44`.
- **Failure scenario:** past 1000 profiles (placeholder and ghost profiles from stays count too), each of these gets
  an arbitrary 1000 (the agent and pipeline queries have no `order`):
  - `matchPerson` can't assign a meeting task to someone beyond them
  - Ask/Do says "Never invent people" yet can't see them
  - the task pop-up's person picker leaves them out

  The planner prompt also lists **every** person (`do-catalog.ts:131-132`), so it grows linearly (~40 characters per
  person).
- **Breaks at:** 1000 profiles.
- **Fix direction:** pass only the candidates (people in the circle, the leads, names fuzzy-matched in SQL to the
  instruction or meeting attendees), and paginate the pickers through an RPC search.
- **Confidence:** high.

### C17. One GitHub token, caches per isolate

- **Location:** `web/src/modules/assistant/lib/brain.ts:35-37` (module-level `listing`, `notes` Map),
  `51-68` (recursive tree, 3-minute TTL), `81-91` (one contents call per note, up to 10 per question);
  `web/src/modules/m18-meetings/lib/second-brain.ts:181-262` (meeting and board writes on the same
  `SECOND_BRAIN_GITHUB_TOKEN`).
- **Failure scenario:** caches live per isolate, and Workers spreads traffic across many short-lived isolates and
  PoPs. A question on a cold isolate costs 1 tree call plus up to 10 note fetches. At ~400–450 such questions an hour
  (100x traffic, `DAILY_CAP = 200` per person), the shared 5000/h limit runs out.
  - The assistant fails quietly (`brainSources` returns `''`).
  - Meeting-note and `board.md` writes throw `GitHub 403`. The meeting's `notes_version` isn't set, so the sweep
    retries it until `sweep_attempts = 3`, then stops for good.
  - The recursive tree response grows with the vault and is parsed on every cold isolate. `truncated` isn't checked,
    so past GitHub's 100k-entry / 7 MB cap, notes and `listPaths` lookups go missing quietly.
- **Breaks at:** ~400 cold questions per hour; tree truncation at 1000x vault size.
- **Fix direction:**
  - Separate tokens for reads and writes (or a GitHub App, with a higher limit).
  - A shared cache (Workers KV or Cache API keyed by tree and blob sha) instead of module memory.
  - Mirror the vault into Supabase on write (the pipeline already writes every note), so questions read Postgres.
- **Confidence:** medium. Isolate reuse in production isn't known.

### C18. One Gmail account for all mail, and SMTP on the public request path

- **Location:** `web/src/modules/m20-stays/lib/mail.ts:17-41` (one SMTP session per message batch; team lists up to
  20); `web/src/app/api/stays/request/route.ts:76-79` (two SMTP sessions in sequence before the public booking form
  answers); `web/src/modules/m18-meetings/lib/notes-email.ts:14,46-50` (up to 30 recipients per meeting);
  `web/src/modules/m18-meetings/lib/smtp.ts:69-83,127-142` (30 s per reply timeout).
- **Failure scenario:**
  - **Daily cap.** At 100x, say 30 booking requests a day: each sends 1 guest mail plus ~10 team mails, and the
    stays-daily summary adds more. Add 10 meetings a day × up to 30 recipients, and consumer Gmail's ~500 recipients a
    day is gone by midday. Later mail fails with a 5xx. Each failure is logged as `email_not_sent` but not retried or
    queued.
  - **Latency.** The visitor's "Send request" waits on two TLS SMTP handshakes plus AUTH with Gmail (seconds each, up
    to 30 s per step when Gmail is slow).
- **Breaks at:** ~500 recipients per day per account (Workspace: ~2000).
- **Fix direction:** queue outgoing mail in a table and send it from the scheduled job. Move bulk and team mail to a
  transactional provider (Resend is already used for auth mail). One message with several RCPTs instead of one per
  recipient.
- **Confidence:** medium. Which kind of Gmail account it is isn't in the repo.

### C19. No index behind the queries every page runs

- **Location:** every index is listed in `supabase/migrations/*.sql` and `instance/migrations/*.sql`. **None** exists
  on:
  - `deliverables(assignee_id)`: `menu-server.ts:142,226-228` (two queries per page for every signed-in person),
    `bell.ts:69`, `DashboardV4.tsx:42-43`
  - `proposal_votes(user_id)`: `menu-server.ts:230`, `DashboardV4.tsx:46`. The unique key
    `(proposal_id, user_id, layer)` starts with `proposal_id`, so it can't serve a filter on `user_id`.
  - `deliverables(project_id)`: `/operations/[id]` and `undoRows` at `do-actions.ts:248`
  - `deliverables(needs_review)`: `menu-server.ts:196` (leads, every page), `decisions.ts:36`
  - `deliverables(source_meeting_id)`: C5
  - `collaboration_agreements(user_id)`: `menu-server.ts:179`, `bell.ts:77`. The unique key starts with `project_id`.
  - `agent_actions(undone_at)`: `board-review.ts:148` filters on `undone_at` and `detail->>circle`, so it can't use
    `agent_actions_created_idx`. This table grows fastest (every pipeline and agent step logs).
  - `meeting_transcripts(status, …)` for the 2-minute sweep scan
- **Failure scenario:** at 1000x data (~300k tasks, ~100k votes, ~1M agent actions), every page view by every
  signed-in person runs 2–3 sequential scans of `deliverables` plus one of `proposal_votes`. At 100x traffic that's
  hundreds of full scans a second on a small Supabase instance. Postgres CPU saturates and every query slows,
  including the RLS checks.
- **Breaks at:** ~50–100k rows in `deliverables` or `proposal_votes` under 100x traffic.
- **Fix direction:** add one migration with the indexes above: partial
  `deliverables(assignee_id) where status <> 'done'`, partial `deliverables(created_at) where needs_review`,
  `proposal_votes(user_id)`, `agent_actions(undone_at) where undone_at is not null`.
- **Confidence:** medium. Plans weren't checked against the database, and at today's size sequential scans are
  cheaper.

RLS note, no finding: the hot SELECT policies already wrap their helpers in a select (`(select private.my_role())`,
`(select private.stays_host())`), or read `using (true)`. The policies with an unwrapped `auth.uid()`:

- `collaboration_agreements` select: `auth.uid() = user_id OR auth.uid() IN (subquery)`
- `projects` update and insert
- `applications`, `user_connections`, `user_offers` (manage own)

These run one cheap STABLE call per row on small or write-path tables. `private.my_stay(id)` and
`private.in_circle(circle)` are correlated, so they run per row whatever the wrapping. Each is one or two index
lookups on `stays`/`stay_people` (both indexed), and is reached only when the cheaper OR branch is false. No
demonstrable breaking point at 1000x.

### C20. Auth round trips, no streaming, whole-page refreshes

- **Location:** `web/middleware.ts:23` (`supabase.auth.getUser()` on every request the matcher lets through,
  including `/api/*` webhooks and every RSC request); `web/src/app/layout.tsx:54-73` (getUser → profile →
  `loadMyStay` (up to 3 steps) → `loadMenuState` (up to 3 steps), in sequence); no `loading.tsx` anywhere under
  `web/src/app`; 46 `router.refresh()` calls (each re-renders the root layout plus the page); `AppTopBar.tsx:75-108`
  makes 6 more browser→Supabase calls per hard load, re-reading the profile completion the layout's menu just
  computed.
- **Failure scenario:** a signed-in page load makes 3 Auth round trips (middleware, layout, page), each a network call
  to GoTrue that can't be cached. The layout adds ~5 sequential DB round trips before anything renders, and nothing
  streams. A visitor far from the Supabase region (no Smart Placement in the generated `wrangler.jsonc`) pays ~8–20 ×
  RTT before the first byte. Dragging a card calls `router.refresh()` and pays it again. At 100x traffic, Supabase
  Auth sees 3x the page views.
- **Breaks at:** a soft limit: latency grows with distance and Auth load grows 3x.
- **Fix direction:** `getClaims()` (local JWT verification) in middleware and layout. Read the user once per request
  (React `cache`). Add `loading.tsx` on heavy routes. Turn on Smart Placement. Have the top bar take the layout's
  `me` and completion.
- **Confidence:** medium.

### C21. Meeting sweep: one AI provider, no backoff, 3 attempts

- **Location:** `supabase/migrations/20261127000000_meetings_sweep_per_meeting.sql:21-27` (`sweep_attempts < 3`),
  `20261202000000_meetings_sweep_every_2_min.sql` (every 2 min); `web/src/app/api/meetings/sweep/route.ts:38`
  (attempts incremented before work); `web/src/modules/m18-meetings/lib/pipeline.ts:100-104`.
- **Failure scenario:** MiniMax is the only model behind meetings, board review, assistant, agent and scans. During a
  MiniMax outage, every waiting meeting uses up its 3 attempts in ~4–6 minutes (2-minute cadence, no backoff) and is
  then parked until a lead acts by hand. Nothing alerts anyone: the chain pg_cron → pg_net → Worker has no
  dead-letter or failure signal. If the Worker URL or the sweep secret goes wrong, pg_net fires 5 requests every 2
  minutes into 401s forever, and `sweep_attempts` never moves because the Worker never runs.
- **Breaks at:** any MiniMax outage longer than ~6 min (meetings parked); any sweep-secret drift (silent stop).
- **Fix direction:** exponential backoff (`next_try_at`), separate counts for "AI unavailable" and "AI refused".
  Surface stuck meetings (rows past N attempts, `net._http_response` non-200s) on an admin page. A fallback model.
- **Confidence:** medium.

### C22. The assistant loads every document's full text on every question

- **Location:** `web/src/app/api/assistant/route.ts:51-58`:
  `community_documents.select('title, visibility, content')` with no limit, then `sourcesText` up to 300k characters.
- **Failure scenario:** each question downloads the full text of every readable document from Supabase, scores it on
  the Worker (CPU), and sends up to ~300k characters (~75–100k tokens) to MiniMax. At 100x traffic, egress and AI
  input tokens grow in step. Time to first token grows with input size. At 1000 documents the 1000-row cap leaves
  documents out without a word.
- **Breaks at:** egress, cost and latency grow with library size; cut-off at 1000 documents.
- **Fix direction:** keep page-level chunks in Postgres with full-text search (or pgvector), and fetch only the top N
  pages per question.
- **Confidence:** high on the behavior; low as a breaking point.

### C23. Meeting counts computed in JS from up to 1000 rows

- **Location:** `web/src/modules/m18-meetings/lib/counts.ts:7` (every `meeting_transcripts.circle`, counted in JS;
  runs on `/operations`).
- **Failure scenario:** at more than 1000 meetings the per-circle counts on the board stop growing and are wrong. The
  restrictive RLS policy also runs `in_circle()` per row for non-admins.
- **Breaks at:** 1000 meetings.
- **Fix direction:** `count(*) … group by circle` in an RPC.
- **Confidence:** high.

### C24. Stays rate limit is check-then-insert

- **Location:** `web/src/modules/m20-stays/lib/guard.ts:52-62`. It counts `stay_request_log` rows, then inserts one.
- **Failure scenario:** N parallel `/api/stays/lost-link` requests from one IP all read the same count before any
  insert, so all N pass. Each sends a link email through Gmail, which adds to C18's daily cap. `/api/stays/request` is
  partly protected by Turnstile.
- **Breaks at:** N parallel requests (a script).
- **Fix direction:** one RPC that inserts and counts in a single statement (or uses an advisory lock) and returns
  allowed or not.
- **Confidence:** high.

### Categories with nothing to report

- **In-process state that breaks with several instances:** none found. The only module-level state is caches
  (`brain.ts:35-37`, `m14-events/lib/google-calendar.ts:29`) that lose effectiveness, not correctness, across isolates
  (see C17). Rate limits and question counts live in Postgres.
- **Bundle size:** none found with a failure I can show. `pdfjs-dist` is loaded with a dynamic `import()`
  (`m04-blueprint/lib/pdf-text.ts:3`, `pdf-images.ts:120`). Server-only modules aren't imported from client files, as
  far as I checked.

---

## Questions

1. **Which Workers plan is the account on now?** C1, C2 and C9–C11 assume the free plan's 50 subrequests and 10 ms
   CPU. The log confirms the free plan on 2026-11-17. If it's still free, `/dashboard` for leads should already fail
   from time to time with "Too many subrequests". A `wrangler tail` while a lead opens `/dashboard` would settle it.
2. **Is PostgREST `max_rows` still the default 1000** on the Protopia project? C3–C6, C13–C16, C22 and C23 depend on
   it.
3. **What request-line limit does the Supabase gateway enforce?** It decides the exact breaking point of C4–C7. The
   150-id chunking in `decisions.ts` suggests someone hit it already.
4. **CPU on the free plan (10 ms):** server-rendering pages like `/operations`, which serializes every task into the
   RSC payload, may already go past the CPU limit on cold isolates. That needs a measurement (`wrangler tail` CPU
   time), not a reading of code.
5. **Long synchronous AI calls on user requests:** `/api/meetings/[id]` (120 s), `/api/agent/plan` (60 s) and
   `/api/ops/board-review/now` (90 s) keep the browser's request open. Does anything between the browser and the
   Worker (Cloudflare's 100 s proxy read timeout, mobile networks) cut these off before the AI answers? Not provable
   from code.
6. **Does OpenNext 1.19 run `middleware.ts` in the same invocation as the page?** That sets whether its `getUser()`
   counts against the page's 50 (C1, C20).
7. **How many `events` rows exist in [now − 365 d, ∞)?** If it's over ~250 today, C4's RSVP lookup is already failing.
