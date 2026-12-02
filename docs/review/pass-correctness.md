# Pass B: correctness and robustness (review, 2026-11-28)

Code reviewed: `main` at 66281ec4 (this worktree). Report only: nothing was changed, run against a live system, or
committed. Line numbers are from this checkout. "Latest definition" was checked for every SQL function cited.

## Summary

| id | title | severity | confidence | file:line |
|---|---|---|---|---|
| T1 | Stay confirm books the room at UTC midnight; the bookings form books browser-local midnight: false "already booked", nights shifted on the calendar | medium | high | `supabase/migrations/20270104000000_stays.sql:538`, `web/src/modules/m15-bookings/ItemModal.tsx:72` |
| C1 | Private-link cancel / update act on a stale stage and write without a condition: a cancel racing Confirm leaves a confirmed room booking on a cancelled stay | medium | medium | `web/src/app/api/stays/link/[token]/cancel/route.ts:13-18` |
| R1 | Fireflies ingest can create duplicate meetings (no unique `fireflies_id`; a `maybeSingle()` error is read as "not found", so duplicates multiply) | medium | medium | `web/src/app/api/fireflies-ingest/route.ts:31-45` |
| N1 | Ask/Do loads only the **oldest** 400 tasks: past 400, new tasks can't be planned or changed | medium | high | `web/src/modules/assistant/lib/do-actions.ts:40` |
| B1 | Profile save ignores every error; offers/requests are deleted then re-inserted, so a failed insert wipes them silently | medium | high | `web/src/app/profile/edit/page.tsx:526-610` |
| B2 | Governance votes show as cast (or removed) when the database refused them | medium | high | `web/src/modules/m09-governance/GovernanceClient.tsx:205,216` |
| B3 | Task drag and proposal accept: optimistic UI, errors unchecked; accept is two client writes that can half-succeed | medium | high | `web/src/modules/m07-ops/ProjectDetailClient.tsx:258,280-310` |
| B4 | Stay cancel / finish return `ok` when their writes failed (guest and team told "cancelled" / "agreed") | medium | high | `web/src/app/api/stays/link/[token]/cancel/route.ts:17-21`, `finish/route.ts:33,62,69` |
| E2 | Second-brain `saveNote` retries a 409 with the new sha but the old content: concurrent writers' changes are overwritten | medium | medium | `web/src/modules/m18-meetings/lib/second-brain.ts:251-254`, `web/src/modules/m07-ops/lib/circle-space.ts:83-95` |
| B5 | Suggestion accept ignores update errors, then marks the suggestion accepted; two accepts create two projects | low | high | `web/src/app/api/ops/suggestions/[id]/route.ts:21,84,91,96` |
| P1 | Stay request: a failure after the stay is written returns "try again" (duplicate stay on retry); the booker's phone insert error is ignored | low | high | `web/src/modules/m20-stays/lib/create.ts:53-54`, `web/src/app/api/stays/request/route.ts:68-71` |
| R2 | Board review has no per-circle lock: "Review again" + sweep duplicate open suggestions; a request made during a review is swallowed | low | medium | `web/src/modules/m07-ops/lib/board-review.ts:40,247-249,262` |
| R3 | `GET /stay/me` mints a new private-link row on every request, including the menu link's prefetch | low | medium | `web/src/app/stay/me/route.ts:29`, `web/src/core/components/shell/MenuV4.tsx:224` |
| R4 | Stays daily job marks reminders "sent" even when the email failed; overlapping runs double-send (job not wired yet) | low | high | `web/src/app/api/stays/daily/route.ts:52-54,75-76` |
| R5 | "Record and check" inserts a new payment per call; "I paid" dedupe is check-then-insert | low | high | `web/src/app/api/stays/admin/[id]/check/route.ts:22-27`, `link/[token]/paid/route.ts:32,46` |
| C2 | Public-booking rate limit is check-then-insert and fails open on database errors | low | high | `web/src/modules/m20-stays/lib/guard.ts:52-63` |
| E1 | No timeout on GitHub, Fireflies, Google, Turnstile and four MiniMax calls; SMTP socket leaked when the handshake fails | low | high | `second-brain.ts:183,196,237`; `fireflies.ts:10`; `assistant/route.ts:60`; `smtp.ts:141` |
| T2 | Date-only deadlines parsed as UTC: one day early in Costa Rica, and a server/browser text mismatch (#418) | low | high | `web/src/core/lib/format.ts:13-15`, `web/src/modules/m06-agreements/AgreementsClient.tsx:135,544` |
| M1 | Stay estimate lines, discount and VAT are never rounded to cents: shown lines can differ from the shown total | low | high | `web/src/modules/m15-bookings/lib/pricing.ts:116,136,142-145` |
| N2 | Stay lists ask for 2000/3000 rows but PostgREST returns at most 1000; `listUsers` reads page 1 only | low | medium | `web/src/modules/m20-stays/admin/admin-server.ts:41-44`, `contacts-server.ts:82,93,101` |
| O1 | Middleware sends any signed-in user off every `/auth*` page, including a password-reset link | low | medium | `web/middleware.ts:28,38-42` |
| O2 | Assistant stream stops releasing text at the first `[[` (Obsidian links from the second brain) until the end | low | high | `web/src/app/api/assistant/route.ts:109-115` |

---

## 1. Swallowed errors and errors turned into success

### B1. Profile save ignores every error; offers and requests can be wiped
- **Location:** `web/src/app/profile/edit/page.tsx:526-610` (delete at 575/600, insert at 586/602).
- **Failure scenario:** A member edits their profile and goes to the next step ("Saved when you go to the next step",
  line 734). Every write is `await supabase.from(...)...` with the result discarded. If the session JWT expired, the
  `guard_profile_own_choices` trigger raises, or the network drops between the `user_offers` delete and the insert,
  nothing tells the person: the offers/requests are already deleted and the re-insert failed.
- **Impact:** Silent loss of a member's offers, requests and profile edits; they believe it saved.
- **Fix direction:** Check `{ error }` on each write and show it; replace delete-then-insert with an upsert/diff (or an
  RPC that does both in one transaction).
- **Confidence:** high (no result is read anywhere in `save()`).

### B2. Votes shown as cast when the database refused them
- **Location:** `web/src/modules/m09-governance/GovernanceClient.tsx:205` (delete), `:216` (upsert).
- **Failure scenario:** The vote insert is guarded by a RESTRICTIVE layer-eligibility policy (ARCHITECTURE §2). A
  person whose role isn't eligible for that layer, or whose session expired, clicks a vote: the upsert returns an
  error, which is ignored, and `setMyVotes` / `setProposals` add the vote to the tally on screen.
- **Impact:** People see a vote counted that doesn't exist (until reload); a proposal can look approved when it isn't.
- **Fix direction:** Read `{ error }` and only update state on success (or reload the votes after writing).
- **Confidence:** high.

### B3. Task drag and proposal accept: optimistic UI, errors unchecked; accept half-succeeds
- **Location:** `web/src/modules/m07-ops/ProjectDetailClient.tsx:255-258` (`updateTaskStatus`), `:260-312` (`acceptProposal`).
- **Failure scenario:** (a) A task is dragged to another column; the card moves before the update and the update's
  result is ignored. Under RLS an UPDATE the person may not make matches 0 rows **without an error**, so the card stays
  in the new column on screen while the database is unchanged. (b) Accept: the agreement is set to `accepted`, then the
  deliverable is inserted from the browser. If the insert fails (the deliverables RESTRICTIVE `can_manage_project`
  policy, network), the optimistic card is removed with no message, the agreement stays `accepted` with no task, and the
  proposal has already left the Ideas column. Also, an agreement update blocked by RLS returns no error, so the code goes
  on to insert a task for a proposal that is still pending.
- **Impact:** The board on screen disagrees with the database; accepted offers of help with no task behind them.
- **Fix direction:** Check results (and `.select()` the updated row to detect 0-row updates); do accept as one RPC.
- **Confidence:** high.

### B4. Stay cancel and finish return ok when their writes failed
- **Location:** `web/src/app/api/stays/link/[token]/cancel/route.ts:17-21`; `.../finish/route.ts:33,47,62,69`.
- **Failure scenario:** Cancel: the booking is cancelled (`:17`), then `stays.update` (`:18`) fails (e.g. a guard or a
  transient error): the result is ignored, the team gets the "cancelled" email, the guest sees "cancelled", but the stay
  stays `confirmed` with its room already freed. Finish: `agree` writes `agreed_at` and ignores the error, then returns
  `ok`; the next step ("I paid", `paid/route.ts:24`) refuses with "Please agree to the agreements first".
- **Impact:** Guest-facing state and team emails that don't match the record; a guest stuck in Finish booking.
- **Fix direction:** Check each write and return 500 before telling anyone; do cancel (booking + stay) in one RPC.
- **Confidence:** high.

### B5. Suggestion accept ignores update errors and marks accepted
- **Location:** `web/src/app/api/ops/suggestions/[id]/route.ts:84,91` (updates, results ignored), `:96` (close),
  `:21` (status read).
- **Failure scenario:** The move/assign update fails; the route still closes the suggestion as `accepted` and returns
  `ok`. Separately, two leads (or a retry) accept the same `new_project` suggestion: both read `status = 'open'` and
  both insert a project (`:69`).
- **Impact:** A lead believes tasks moved when they didn't; duplicate projects.
- **Fix direction:** Check update results; claim the suggestion first with `update ... where status = 'open'` and
  proceed only if one row changed.
- **Confidence:** high.

## 2. External calls without timeout, retry or backoff

### E1. No timeout on several outside calls; SMTP socket leak
- **Location:** GitHub: `web/src/modules/m18-meetings/lib/second-brain.ts:174,183,196,205,220,237,243`,
  `web/src/modules/assistant/lib/brain.ts:55,85`. Fireflies: `web/src/modules/m18-meetings/lib/fireflies.ts:10`.
  Google: `web/src/modules/m14-events/lib/google-calendar.ts:43,55`. Turnstile: `web/src/modules/m20-stays/lib/guard.ts:34`.
  MiniMax without a signal: `web/src/app/api/assistant/route.ts:60`, `app/api/governance/ai-check/route.ts:57`,
  `app/api/scan/route.ts:80`, `app/api/events/photo/route.ts:75`. SMTP: `web/src/modules/m18-meetings/lib/smtp.ts:141-143`.
- **Failure scenario:** GitHub or Fireflies hangs during a meeting run: the pipeline holds its claim
  (`processing_started_at`) until pg_net gives up after 300 s and the Worker is cancelled; the meeting is then blocked
  for the 10-minute stale window and loses one of its 3 sweep attempts. A hung Turnstile call holds the public booking
  form's request open. In SMTP, a failed greeting/AUTH returns without `conn.close()`, leaving the socket open for the
  rest of the request.
- **Impact:** Slow or stuck runs, burned retries; mostly availability, no data loss.
- **Fix direction:** `AbortSignal.timeout()` on every outside fetch (the codebase already does this in
  `feed-sync.ts`, `site-text.ts`, `draft-tasks.ts`); close the socket in the handshake `catch`.
- **Confidence:** high (no signal on these calls).

### E2. `saveNote`'s 409 retry overwrites concurrent writers
- **Location:** `web/src/modules/m18-meetings/lib/second-brain.ts:251-254`; read-modify-write callers
  `web/src/modules/m07-ops/lib/circle-space.ts:63-79` (circle README) and `:83-95` (root `README.md` map).
- **Failure scenario:** `board_review_sweep()` posts up to 5 circles at once (`20261128000000_board_review.sql:65-77`).
  Two new circles are reviewed in parallel: each reads the root `README.md`, adds its own map line, and saves. The
  second save gets 409; the retry takes the sha GitHub names but re-sends the content built from the **old** file, so
  the first circle's line is lost. Same for a person editing a circle README in Obsidian while a review runs.
- **Impact:** Lost lines/edits in the community's second brain (against the design goal "stays current").
- **Fix direction:** On 409, re-read the file and re-apply the change (pass a `(current) => next` function), or give
  up and retry on the next sweep instead of overwriting.
- **Confidence:** medium (needs two writes to the same file within seconds; the 5-at-once sweep makes it plausible).

## 3. Retries that aren't safe to repeat

### R1. Fireflies ingest can create duplicate meetings, and duplicates multiply
- **Location:** `web/src/app/api/fireflies-ingest/route.ts:30-45`; `web/src/app/api/fireflies-events/route.ts:33-35`;
  `supabase/migrations/20261121000000_meetings.sql:10` (`fireflies_id text`, no unique constraint anywhere).
- **Failure scenario:** The same Fireflies meeting reaches ingest twice at about the same time (the divider's hourly
  resend plus a slow first call, or an upload whose `fireflies-webhook` hasn't yet stored `fireflies_id` when the divider
  forwards the same recording without `client_reference_id`). Both lookups find nothing and both insert. From then on
  `.eq('fireflies_id', id).maybeSingle()` returns an error (more than one row) with `data: null`; the error is ignored,
  so ingest inserts **another** row each time, and `fireflies-events` answers "not a meeting of this community".
- **Impact:** The sweep processes each copy: duplicate draft tasks, duplicate second-brain notes and duplicate notes
  emails to circle leads.
- **Fix direction:** Unique index on `meeting_transcripts(fireflies_id)` and `insert ... on conflict do nothing`; treat a
  `maybeSingle` error as an error.
- **Confidence:** medium (the race needs concurrency; the multiplication after one duplicate is certain from the code).

### R2. Board review: no lock per circle; requests during a review are swallowed
- **Location:** `web/src/modules/m07-ops/lib/board-review.ts:40` (request), `:247-249` (stale + insert suggestions),
  `:262` (`reviewed_at = now()`); `web/src/app/api/ops/board-review/now/route.ts:16`; `.../board-review/route.ts:14-15`.
- **Failure scenario:** (a) A lead taps "Review again" while the 10-minute sweep reviews the same circle: both mark the
  open suggestions stale, then both insert their own set, leaving two open copies of each suggestion. (b) A meeting adds
  tasks and sets `requested_at` while a review that read the board earlier is still running; the review then sets
  `reviewed_at` to a later time, so `reviewed_at < requested_at` is false and the new tasks aren't reviewed until the next
  meeting. (c) `attempts` is read then upserted (`route.ts:14-15`), so concurrent runs lose increments.
- **Impact:** Duplicate suggestions for leads; reviews silently skipped.
- **Fix direction:** Claim the circle with a conditional update (`review_started_at`), and set `reviewed_at` to the time
  the board was read, not the time the review finished.
- **Confidence:** medium.

### R3. `GET /stay/me` creates a private-link row on every request, including prefetch
- **Location:** `web/src/app/stay/me/route.ts:29` (`issueLink` inserts into `stay_links`); linked with `<Link>` in the
  always-visible menu `web/src/core/components/shell/MenuV4.tsx:224` and `web/src/modules/m20-stays/StayButtons.tsx:16`.
- **Failure scenario:** A signed-in guest with a stay browses the portal; Next's `<Link>` prefetches `/stay/me` with a
  GET, which runs the handler and inserts a fresh, never-expiring token hash each time (the token itself is thrown away).
- **Impact:** Unbounded growth of `stay_links` (each a valid credential row) and a database write per page view.
- **Fix direction:** `prefetch={false}` on those links, and reuse a recent link for the same person instead of minting.
- **Confidence:** medium (depends on App Router prefetching a route-handler URL in production, which it does for
  `<Link>` in the viewport).

### R4. Stays daily job: reminders marked sent when the email failed; not safe under overlap
- **Location:** `web/src/app/api/stays/daily/route.ts:52-54` (hold reminder), `:75-76` (balance), `:41-45` (`sent`/`mark`),
  `:56-63` (hold ended).
- **Failure scenario:** With `STAYS_SMTP_PASSWORD` unset or Gmail refusing, `tellBooker` only logs `email_not_sent`
  (it never throws), then `mark()` writes `data.job`, so `sent()` is true forever and the guest is never reminded. Two
  overlapping calls (a retry by the caller) both pass `sent()` before either marks: two reminders. A guest's "I paid"
  arriving between the claims check (`:57`) and the cancel (`:59-60`) loses the room while they paid.
- **Impact:** Missed or doubled guest emails; a paid guest's room released. Not live yet (no caller, handover §7).
- **Fix direction:** Mark only after a successful send (have `sendStayMessage` return the result); claim each job with a
  unique `(stay_id, job)` row before sending; do hold expiry in one RPC that re-checks claims under `FOR UPDATE`.
- **Confidence:** high (code path is unconditional).

### R5. Money writes that aren't idempotent
- **Location:** `web/src/app/api/stays/admin/[id]/check/route.ts:22-27`; `web/src/app/api/stays/link/[token]/paid/route.ts:32,46`.
- **Failure scenario:** "Record and check" inserts a new `stay_payments` row on every call and then checks it. A
  retried request (flaky network, two admins on the same stay) records $500 twice; `stay_payment_check` sums checked
  payments, so the stay can move to Fully paid on half the money. If the RPC fails after the insert, an unchecked manual
  row is left behind and the next attempt adds another. "I paid" checks for an open claim, then uploads, then inserts:
  two concurrent submits both pass the check. (The buttons are disabled while busy, which covers a plain double click.)
- **Impact:** Wrong paid totals and stages; duplicate team emails.
- **Fix direction:** An idempotency key from the form (unique column), or do record+check in one RPC.
- **Confidence:** high for the mechanism; the trigger needs a retry or two people.

## 4. Read-then-write races

### C1. Private-link cancel/update act on a stale stage and write without a condition
- **Location:** `web/src/app/api/stays/link/[token]/cancel/route.ts:13-18`; `web/src/app/api/stays/link/[token]/update/route.ts:24,40-44`.
- **Failure scenario:** The guest taps Cancel while an admin taps Confirm. Cancel reads the stay (stage `talking`,
  `booking_id` null). `stay_confirm` commits: room booked, stage `confirmed`. Cancel then updates the stay to
  `not_coming` using its stale `booking_id` (null), so the new confirmed booking is never cancelled. `stays_follow_booking`
  doesn't help: it only follows bookings for stays that came *from* Bookings. Same with Update: the booker's new dates
  and room are written over a stay the admin just confirmed for the old dates.
- **Impact:** A confirmed booking holds the room for a stay that says Cancelled (`bookings_no_overlap` then blocks the
  room for others); or a confirmed stay whose dates don't match its booking.
- **Fix direction:** Do these as RPCs that `select ... for update` like `stay_confirm`, or add `.in('stage', allowed)`
  to the update and check that one row changed.
- **Confidence:** medium (needs the two actions within a fraction of a second; the code has no guard at all).

### C2. Rate limit check-then-insert, fails open
- **Location:** `web/src/modules/m20-stays/lib/guard.ts:52-63`.
- **Failure scenario:** The counts and the log insert are separate calls; parallel requests all see the same count and
  all pass. Count errors become `0` (`n ?? 0`) and the insert's error is ignored, so a database problem disables the limit.
- **Impact:** The per-email/IP limit can be exceeded (each request still needs its own Turnstile token, which limits it).
- **Fix direction:** Insert first and count including the new row (or an RPC); treat errors as "over".
- **Confidence:** high.

## 5. Multi-step operations that leave partial state

### P1. Stay request: partial writes and a "try again" that duplicates
- **Location:** `web/src/modules/m20-stays/lib/create.ts:53-55`; `web/src/app/api/stays/request/route.ts:63-71`.
- **Failure scenario:** `createStay` writes the stay and its people, then `issueLink` throws (insert error). The stay
  and people stay in the database (only a failed people insert is rolled back), and the guest is told "We could not save
  your request. Please try again": the retry creates a second stay. The booker's phone (required by the form,
  `needPhone: true`) is inserted at `:54` with its error ignored, so a failure loses it silently.
- **Impact:** Duplicate requests in Admin › Stays; a request with no WhatsApp number.
- **Fix direction:** Delete the stay when any later step fails (as the people step does), and check the contact insert.
- **Confidence:** high.

(Other multi-step paths checked and acceptable: `/api/stays/admin/[id]/confirm` leaves at most a placeholder profile when
the RPC fails, by design; the meeting pipeline claims action items before inserting tasks and un-claims on failure;
`/api/agent/do` reports each action's own result; `takeIncoming` keeps the email row first, so a later failure shows it
as money with no stay.)

## 6. Time zones, DST, date-only vs timestamp

### T1. Stay confirm books the room at UTC midnight; the bookings form books browser-local midnight
- **Location:** `supabase/migrations/20270104000000_stays.sql:531,538` (`v.check_in::timestamp` into a `timestamptz`
  column: the session's zone, UTC on Supabase); `web/src/modules/m15-bookings/ItemModal.tsx:72-73` and
  `BookingsClient.tsx:119` (`new Date('YYYY-MM-DDT00:00')` = the browser's local midnight, sent as ISO);
  `web/src/modules/m15-bookings/StayCalendar.tsx:24-26`; `20270108000000_member_tiers.sql:42-45` (`booking_day` = UTC date).
- **Failure scenario:** A member in Costa Rica (UTC-6) books Room A for 10–12 Dec with the form: stored as
  `[10 Dec 06:00Z, 12 Dec 06:00Z)`. An admin confirms a stay in Room A for 12–15 Dec: `stay_confirm` inserts
  `[12 Dec 00:00Z, …)`, which overlaps by six hours, and `bookings_no_overlap` refuses it: "That room is already booked on
  some of those nights." The other way round, a confirmed stay `[10 Dec 00:00Z, 12 Dec 00:00Z)` shows in the form's
  calendar as starting 9 Dec 18:00 local, so `takenNights` marks 9, 10 and 11 Dec as taken and the back-to-back night is
  blocked. A form booking made from a browser east of UTC lands on the previous UTC date, and `booking_day` turns it into
  a stay starting a day early.
- **Impact:** Back-to-back stays can't be confirmed or booked; calendars show the wrong nights.
- **Fix direction:** Store room nights one way: either `(check_in::timestamp at time zone <community tz>)` in
  `stay_confirm` and the community zone in the form, or date columns for accommodation.
- **Confidence:** high for the code; depends on the database session zone being UTC (Supabase's default).

### T2. Date-only deadlines parsed as UTC
- **Location:** `web/src/core/lib/format.ts:13-15` (`new Date('2026-12-05')` is UTC midnight), used at
  `web/src/modules/m06-agreements/AgreementsClient.tsx:135,544` for `projects.deadline` (a `date` column); also
  `web/src/core/lib/bell.ts:71` (the "due soon" window uses the UTC date).
- **Failure scenario:** A project's deadline is 5 Dec. The browser in Costa Rica shows "Dec 4, 2026"; the Worker (UTC)
  renders "Dec 5, 2026" on the server, so the client component's text differs at hydration (React #418, recoverable).
  After 18:00 local the bell's window reaches one day further than "3 days".
- **Impact:** Deadlines shown a day early; hydration error noise.
- **Fix direction:** Format date-only values from their parts (as `m20-stays/lib/show.ts › day()` does) or with
  `timeZone: 'UTC'`.
- **Confidence:** high.

## 7. Money stored or computed as floats

### M1. Stay estimate never rounded to cents
- **Location:** `web/src/modules/m15-bookings/lib/pricing.ts:116` (`week / 7`), `:136`, `:142` (discount), `:144` (VAT), `:145`.
- **Failure scenario:** A place with only a weekly rate of $250, 3 nights: the line is 107.142857…, VAT 13% is
  13.928571…, total 121.071428…. Each is formatted separately, so a printed estimate can show lines whose cents don't add
  up to the printed total, and the unrounded total is what a person copies into the confirm form.
- **Impact:** Cent-level mismatches on what guests see. Stored amounts are safe: `stays.total_amount`,
  `deposit_amount` and `stay_payments.amount` are `numeric(10,2)` and `balanceDue`/`defaultDeposit` round to cents.
- **Fix direction:** Round each line, the discount and the VAT to cents before summing.
- **Confidence:** high.

## 8. null, empty and pagination

### N1. Ask/Do sees only the oldest 400 tasks
- **Location:** `web/src/modules/assistant/lib/do-actions.ts:40` (`.order('created_at').limit(400)`, ascending, every status
  including done); used by `app/api/agent/plan/route.ts:25` and `app/api/agent/do/route.ts:22`.
- **Failure scenario:** Once the community has more than 400 deliverables (meetings add drafts continuously; done tasks
  count too), the newest tasks are not in `board.tasks`. Plan can't refer to them and Do answers "A change that no longer
  fits the board" (`describe` returns null) for any action on them.
- **Impact:** The assistant stops working on exactly the tasks people are talking about.
- **Fix direction:** Exclude done tasks and order newest first, or load the tasks the actions name by id.
- **Confidence:** high.

### N2. Lists that expect more than 1000 rows
- **Location:** `web/src/modules/m20-stays/admin/admin-server.ts:41-44` (`limit(2000)`, and unlimited `stay_people`,
  `stay_payments`); `contacts-server.ts:82` (`limit(3000)`), `:93` (`listUsers` page 1 of 1000 only), `:101` (`limit(2000)`).
- **Failure scenario:** PostgREST's `max_rows` (1000 by default on Supabase) caps every response regardless of
  `.limit()`. Past 1000 `stay_people` rows, stays show without their booker; past 1000 `stay_events`, older stays lose
  their "last contact"; past 1000 auth users, the rest show as guests. Today's volumes are tens of rows, so this is latent.
- **Impact:** Silently incomplete admin lists as data grows.
- **Fix direction:** Page with `.range()` (and `listUsers` pages), or filter by the stays being shown.
- **Confidence:** medium (assumes the project's default `max_rows`; not checked on the live project).

## 9. API calls that don't match installed versions

None found that fail: every route handler and page awaits `params`/`searchParams` (Next 16), `cookies()`/`headers()` are
awaited, and the supabase-js / `@supabase/ssr` calls used (`getUser`, `exchangeCodeForSession`, `setSession`,
`auth.admin.*`, `getAll`/`setAll` cookies) are current. `web/middleware.ts` uses the deprecated (still working) Next 16
name. Model names are under Questions.

## 10. Other

### O1. Middleware redirects signed-in users away from every `/auth*` page
- **Location:** `web/middleware.ts:28` (`isAuthPage = path.startsWith('/auth')`), `:38-42`.
- **Failure scenario:** Someone already signed in on this browser opens a password-reset email (an admin-sent recovery
  link, or a reset asked for in another tab): `/auth/reset-password?code=…` is redirected to `/profile/edit`, the code is
  never exchanged and the reset form never shows. `/auth/callback` with a `redirectTo` is redirected the same way.
- **Impact:** Reset and callback links don't work for signed-in users (`/account/password` is the workaround).
- **Fix direction:** Limit the bounce to `/auth/login` and `/auth/signup`.
- **Confidence:** medium (needs a session in the same browser).

### O2. Assistant stream stalls at the first `[[`
- **Location:** `web/src/app/api/assistant/route.ts:109-115`; marker `NOT_COVERED = '[[NOT_COVERED]]'`
  (`modules/assistant/lib/context.ts:85`).
- **Failure scenario:** The answer contains an Obsidian link (`[[Kitchen/README]]`, likely since the second brain is fed
  in). `held.indexOf('[[')` stays at 0, so `cut` is 0 for every later chunk and nothing more is sent until `flush`.
- **Impact:** The answer appears all at once at the end instead of streaming (looks frozen for many seconds).
- **Fix direction:** Hold back only while `held` could still be a prefix of `NOT_COVERED`.
- **Confidence:** high.

---

## Questions (could not show a failure from the code alone)

1. **`COMMUNITY_TIME_ZONE` at runtime.** It's written to `.env.production.local` without `NEXT_PUBLIC_`
   (`web/scripts/instance.mjs:130`). Is it present in the Worker at request time (OpenNext's env handling), or does
   `todayKey()` (`m20-stays/lib/show.ts:59`) and the meeting pipeline (`pipeline.ts:68`, "by Friday") fall back to UTC?
2. **Workers subrequest limit.** Code comments assume 50 per request (free plan). A meeting run does ~15 Supabase calls,
   MiniMax, 2–6 GitHub calls per file plus `listPaths`/deletes, and SMTP; a board review adds up to 6 merges and 5+ GitHub
   writes. On the free plan a busy run could hit the limit mid-way. Which plan is the Worker on?
3. **MiniMax models and limits.** Code calls `MiniMax-M3.1-Flash` and `MiniMax-M3` with `reasoning_effort`, while
   `CLAUDE.md` documents M2.7 and "never above 8192 tokens (524 timeout)"; `/api/scan` defaults to 16,000 and allows 32,000
   (`app/api/scan/route.ts:75`). Are those model ids valid, and is the 8192 rule obsolete?
4. **`after()` on OpenNext Cloudflare** (`app/calendar/page.tsx:21`): is it backed by `ctx.waitUntil` in 1.19? If not,
   the feed sync after the response is cut off.
5. **Long `.in()` lists** (`contacts-server.ts:83` sends every stay person's id, `admin-server.ts:50`): at a few hundred
   UUIDs the GET URL may exceed the gateway's limit and the error is ignored. What URL limit does the project's API have?
6. **`NOTES_VERSION`** is 2 in TS and hard-coded as 2 in `private.meetings_sweep()`
   (`20261127000000_meetings_sweep_per_meeting.sql:24`): bumping one without the other stops or loops the rewrite. Intended?
7. **Meetings sweep attempts.** A successful run never resets `sweep_attempts`, so a meeting that needed 3 tries is never
   re-swept for a later `NOTES_VERSION`. Intended?
