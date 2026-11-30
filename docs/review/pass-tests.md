# Pass E: test gaps (review, 2026-11-28)

Code at `main` 66281ec4. Report only: nothing was changed, nothing was run against a live service, and the database
tests were read but not run.

**What exists today**

- `web/` has no unit or integration test runner (`web/package.json` has no `test` script and no vitest, jest or
  playwright). There are no `*.test.*`, `*.spec.*` or `__tests__` files outside `node_modules`.
- Database boundary tests are in `supabase/tests/`: `stays-boundary.sql` (about 120 assertions), `tiers-boundary.sql`
  (about 60), `profile-questions-boundary.sh` (about 35), the runner `run.sh` and `supabase-stub.sql`. All of them were
  written on 2026-11-28, with the stays and tiers migrations.
- CI (`.github/workflows/`) runs eslint and icon-check (`lint.yml`), the change-note check (`changes.yml`, which is
  `release.mjs --check`), core drift and skills sync. **No workflow runs any test, and none runs `tsc --noEmit`.**
  `next build` still type-checks at deploy time, because `next.config.ts` doesn't set `ignoreBuildErrors`.

## The 10 behaviors

| # | Behavior | Test exists? | Asserts the behavior? | Severity if it breaks silently | Code |
|---|---|---|---|---|---|
| 1 | Only an admin changes a role, `lead_circles` or approval (applications, `guard_profile_privileges`, `set_circle_lead`) | No | — | critical | `supabase/migrations/20261223000000_profiles_awaiting_approval.sql:20-45`, baseline `:779`, `:825`; `20261229000000_set_circle_lead.sql:11-71` |
| 2 | Stays PII is readable only by the right people (stays, people, contacts, emergency, payments, `stay-payments` bucket) | Yes: `supabase/tests/stays-boundary.sql:99-191` | Yes for the tables (non-admin JWTs, negative cases, latest definitions). The bucket is not tested | critical | `20270104000000_stays.sql:441-490`, `:649` |
| 3 | The stay private link (`openByToken`; account, finish, cancel, paid) | No | — | critical | `web/src/modules/m20-stays/lib/server.ts:75-97`; `web/src/app/api/stays/link/[token]/account/route.ts:18-31` |
| 4 | Agent Do re-checks rights, logs every write, and Undo is safe | No | — | high | `web/src/modules/assistant/lib/do-actions.ts:40,105-123,144-151,234-251`; `app/api/agent/do/route.ts:64-80`; `app/api/ops/agent-actions/[id]/route.ts:27-38` |
| 5 | Stay confirm: the deal, the bed booked and held, no double booking | Yes: `stays-boundary.sql:195-203`, `tiers-boundary.sql:232-235` | Yes, including 23P01 on overlapping nights and the non-admin refusals | high | `20270104000000_stays.sql:502-553`; baseline `:380` (`bookings_no_overlap`) |
| 6 | Auto-promotion explorer → joining → member | Partly: stays path `stays-boundary.sql:213-216,249`; `tiers-boundary.sql:107` | Yes for stays; `promote_to_member_if_eligible` and `join_now` untested | high | baseline `:648-672`; `20270101000000_join_at_once.sql:109-136`; `20270105000000_stays_members.sql:7-71` |
| 7 | Governance: who may vote in each layer, and the outcome | No | — | high | baseline `:1058-1074`; `web/src/core/lib/proposal-checks.ts:8-51` |
| 8 | Second-brain visibility (assistant `mayRead`, meeting note front matter) and meeting pipeline idempotency | No | — | high | `web/src/modules/assistant/lib/brain.ts:48-49,97-105`; `m18-meetings/lib/second-brain.ts:52-63,114-122`; `m18-meetings/lib/pipeline.ts:58-64,126-137`; `people.ts:40` |
| 9 | Deploy guard and migration numbering (`deploy-check`, `migration-check`, release version) | No | — | high | `web/scripts/deploy-check.mjs:7-39`; `git-state.mjs:39-72`; `migration-check.mjs:29-46`; `release.mjs:71-98` |
| 10 | Price estimate, deposit min(500, 50%), balance, guest type | No | — | medium | `web/src/modules/m15-bookings/lib/pricing.ts:111-146`; `m20-stays/lib/deal.ts:6-23`; `m20-stays/lib/guest-type.ts:20-27` |

Also looked at and ranked lower: Turnstile and rate limits on the public booking link (`m20-stays/lib/guard.ts:26-64`,
which fails closed and is not tested), match score, and the date helpers. Each is covered in the sections below where it
matters.

---

## 1. Role, circle leadership and approval are admin-only

**What breaks, and who notices.** Any signed-in person runs `supabase.from('user_profiles').update({ role: 'admin' })`
from the browser console. The anon key is public, and RLS allows "update own" (baseline `:1138`). The only thing that stops it
is the trigger `guard_profile_privileges` (latest definition `20261223000000_profiles_awaiting_approval.sql:20-45`,
wired at baseline `:779`). If a later `create or replace` drops the role check, or the trigger is dropped, or a new
privileged column is added without a guard (as `approved` needed one), **nobody notices**: the UI never sends that
update, so everyday use looks the same. An escalated account then reads all stays PII, decides applications and
bookings, and changes roles.

The same goes for applications: the RESTRICTIVE policy "only admins decide applications" (baseline `:825`) and
`set_circle_lead()`, which runs as SECURITY DEFINER and bypasses the guard. Whatever it updates goes through
(`current_user` is the owner, `guard...:26`), so its own checks are the only boundary. It also matters because making
someone a hospitality lead gives them stays PII.

**Existing tests.** None. `stays-boundary.sql:62-66` and `tiers-boundary.sql:40-46` set roles as the superuser, so
they never run the guard as `authenticated`.

**Minimal test (SQL boundary, added to `run.sh`'s list):**
1. As `authenticated`, a member: `update user_profiles set role='admin' where id=<self>` → `42501`. Same for
   `lead_circles='{hospitality}'` and `approved=false` → `42501`. Then `insert` own row with `role='admin'` → the row
   ends up `explorer`.
2. As a member: `update applications set status='accepted' where user_id=<self>` → 0 rows or `42501`. As an admin → 1 row.
3. As a hospitality lead: `set_circle_lead(<member>, 'kitchen', true)` → `42501`. `set_circle_lead(<member>, 'hospitality',
   true)` → the member becomes `circle_lead` with `{hospitality}`. Removing the last lead as a non-admin → `22023`.
   As an explorer target → `22023`.
4. As an admin: role change succeeds (the allowed path still works).

---

## 2. Stays PII row-level security

**What breaks.** A policy rewrite (for example, a new stage or the `stays_lead` change, `20270110000000_stays_lead.sql:12`)
widens `stays_host()` or `my_stay()`. Then other members, explorers or another circle's lead read guests' phones,
emergency contacts and payment screenshots. Nobody in the UI notices, because the pages filter by role anyway.

**Existing test: good.** `stays-boundary.sql` sets `role authenticated` with a JWT `sub` per made-up person (visitor,
booker, companion, other member, explorer, another circle's lead, general manager, host, admin, server). It asserts
row counts and SQLSTATEs, including negatives: `:112-129` (booker gets no contacts, payments, links or confirm),
`:139` (a member doesn't see others' people), `:145-147` (another circle's lead), `:159-191` (the host can't confirm,
set totals, mark payments checked, or read link hashes). `run.sh` replays every core migration, so it tests the latest
definitions, including `stays_guard` from `20270110000000`. The "first write" block (`:28-46`) also catches a missing
grant that once broke production.

**Gaps:**
- The `stay-payments` bucket policy (`20270104000000_stays.sql:649`) is never exercised. `storage.objects` exists in
  the stub (`supabase-stub.sql:48-52`) but no assertion inserts an object and reads it as a member.
- There is no assertion that a booker can't **update** `stay_people` (for example, rewrite a companion's email before
  links go out). Policy `:458` should give 0 rows.

**Minimal additions:** (a) insert a `storage.objects` row in `stay-payments` as the superuser; count it as the host
(1), the booker (0), another member (0) and anon (0 or 42501). (b) As the booker,
`update stay_people set email='x@example.test'` → 0 rows.

---

## 3. The stay private-link flow

**What breaks.** Every token route uses the service role (`createServiceClient`), so RLS doesn't apply. The checks in
`openByToken` (`server.ts:75-97`) and in each route are the only boundary. Breakage shows up as one guest reading or
changing another's stay, a companion cancelling the booker's stay, or someone setting a password on an account.
Guests don't report this kind of thing, so the team would only find out by chance.

**Existing tests.** None. The SQL tests only cover the `stay_links` table being unreadable from browsers
(`stays-boundary.sql:118,187,230`).

**Finding 3a: `/account` can replace the password of an account that is really in use.** Severity medium, confidence
medium.
`account/route.ts:25` treats the account as already claimed only when `email_confirmed_at && !user_metadata.placeholder`.
`placeholder: true` is set when the placeholder is made (`server.ts:33`), and only this route ever sets it to
false (`account/route.ts:28`: a grep for `placeholder: false` finds nothing else). The scenario:
1. A guest with a placeholder signs in through the normal magic-link or reset flow and sets a password there. Her
   metadata still says `placeholder: true`.
2. Anyone who later holds one of her private links POSTs `/api/stays/link/<token>/account` with a new password. Links
   never expire and "the older ones keep working" (`tokens.ts:3`), so a forwarded booking email is enough.
3. Line 27 replaces her password. Whoever holds the link can now sign in as her.

**Minimal tests (route-level, with a small in-memory fake of the service client, or unit tests of `openByToken`):**
1. A malformed token or an unknown hash gives `null` / 403, and no database write happens beyond the lookup.
2. `finish` and `cancel` with a companion's token (`is_booker=false`) → 403. `cancel` on stage `left` → 409.
3. `account` when the auth user's email ≠ `stay_people.email` → 409, and `updateUserById` is never called.
4. `account` for a user with a confirmed email **who already has a password or has signed in** → `exists: true`, and
   `updateUserById` is never called. This assertion fails today if (3a) holds.

`looksLikeToken`/`hashToken` (`tokens.ts:15-20`) are pure and run in Node 22 (Web Crypto). They're cheap to pin:
43 base64url characters, and the hash is a stable 64-character hex string.

---

## 4. Agent Do: rights checked again, every write logged, Undo safe

**What breaks.** `/api/agent/do` writes with the service role. `blocked()` (`do-actions.ts:105-123`) is the whole
permission check for board changes. A regression there lets a member move or rename any circle's tasks, and the
result looks like ordinary agent work.

**Existing tests.** None. `blocked`, `describe` and `circleOf` are pure given a `Board` and a `Me`, so they're easy to test.

**Finding 4a: task ids missing from the board pass the check, get written, and leave no log.** Severity high if the
community has more than 400 tasks, confidence medium (the count is unknown).
- `loadBoard` reads only the **oldest** 400 deliverables (`do-actions.ts:40`: `.order('created_at').limit(400)`).
- `blocked()` drops ids it can't find (`:109`, `.filter(Boolean)`), then checks `tasks.every(leadsTask)` on what's left.
- `move_tasks` with `to` set (and `create_project`) passes the **raw** `a.tasks` to `moveAll` (`:144-151`). That runs
  `update({project_id}).in('id', ids)` with the service role. Then `T(id).needs_review` (`:148`) throws for the unknown
  id. The error is caught, so `rows` is empty and the route (`route.ts:71`) writes no `agent_actions` row.

The scenario: a member who created any project and has one task of their own POSTs
`{kind:'move_tasks', to:<their project>, tasks:[<own task>, <another circle's newer task>]}`. The other circle's task
moves into their project. There's no log entry and no Undo, and the response only shows an error.

**Finding 4b: Undo puts old values back blindly.** Severity medium, confidence high.
`undoRows` (`:241`) runs `update(r.before)` with the service role and doesn't check whether the row changed since.
The scenario: the agent renames a task at 10:00. A lead renames it again at 11:00. Someone presses Undo at 12:00. The
title goes back to the 09:59 value and the 11:00 edit is lost without a word. The requester can always undo their own
change (`agent-actions/[id]/route.ts:27`), even after losing the rights they had.

**Minimal tests (unit, zero infrastructure for `blocked`; a fake `admin` that records calls for `execute`):**
1. `blocked()` for a member on `move_tasks` whose `tasks` includes an id not on the board → refuses (fails today).
2. `blocked()` for a circle lead: `rename_task` in another circle → refused. In their own circle → `null`. For
   `set_task_status`, the assignee is allowed and anyone else refused.
3. `execute(move_tasks)` with a fake admin: every id passed to `.in('id', …)` is one that `blocked` checked, and each
   write appears in `rows`. If an error happens after a write, the write is still in `rows`.
4. `undoRows` with a row whose current value differs from the logged "after" refuses or reports it (this needs the
   "after" value logged first).

---

## 5. Stay confirm and double booking

**What breaks.** An admin confirms a stay. The guest is promised a room that someone else already holds, or the
deposit/hold isn't recorded. Guests are physically affected, so it's noticed on arrival.

**Existing tests: good.** `stays-boundary.sql:195-203` checks, as an admin JWT: stage `confirmed`, the Wise link
kept, the booking `confirmed`, the hold at about 72 h, and **a second stay on the same nights → `23P01`**. No profile →
`22023`. Deposit above total → `22023`. The non-admin refusals are at `:104,125,170`. `tiers-boundary.sql:232-235`
checks that a confirmed stay isn't doubled by the bookings → stays follower.

**Gaps:**
- `requestClashes` (`m20-stays/lib/overlaps.ts:9-26`) is the pure warning admins see before confirming, and it isn't
  tested. A regression hides the clash warning, though the database still refuses the second confirm.
- The confirm route's 409 mapping (`admin/[id]/confirm/route.ts:47`) and the placeholder made for an unopened link
  (`:28-40`) aren't tested.

**Minimal additions (unit):** `requestClashes` on back-to-back stays (`check_out == check_in`) → no clash. Overlapping
stays on the same room → each lists the other. Same nights in different rooms → none. A `confirmed` stay → ignored.

---

## 6. Auto-promotion

**What breaks.** Too generous: an explorer becomes a member, which means a vote in governance and a "full member"
UI. Too strict: real members stay `joining` and can't vote. Members notice the second within days. Nobody notices the
first.

**Existing tests.**
- The stays path is tested well: `stays-boundary.sql:213-216` (a checked deposit makes a joining person with an
  account a member, leaves a placeholder an explorer, and never moves an admin) and `:249` (`stays_promote` after the
  account is made). `tiers-boundary.sql:107` checks that the booking import promotes nobody. `:127` checks that a
  booker can't call `stays_promote`.
- **`promote_to_member_if_eligible()`** (baseline `:648-672`, called from `app/agreements/page.tsx:21` and
  `app/operations/page.tsx:34`) and **`join_now()`** (`20270101000000_join_at_once.sql:109-136`) have no test.

**Minimal test (SQL boundary):**
1. As a joining member with a `pending` agreement → stays `joining`. With an `accepted` agreement → `member`, and the
   `community_member` achievement is added once.
2. As a joining member who created a project in `pending`/`later` → `joining`. In `backlog` → `member`.
3. As an explorer → the function returns `explorer` and changes nothing.
4. `join_now()` with `community_settings.join_at_once=false` → `42501`. With it on, as an explorer → `joining`, and a
   pending application becomes `accepted`. As a member → the role is unchanged.

---

## 7. Governance: vote eligibility and outcome

**What breaks.** A proposal shows "approved" when it isn't, or the reverse. Nothing stores the outcome
(`proposal-checks.ts:3`): the Governance page and the bell both recompute it from the votes every time. A mistake
changes the community's decisions, and only someone counting by hand would see it.

**Existing tests.** None, for either the policies or `evalLayers`.

**Finding 7a: the outcome uses each voter's role today, not when they voted.** Severity medium, confidence high on
the mechanism; whether it's intended is a question.
`layerVotes` counts sociocracy votes only where `voter.role === 'circle_lead'`, and merit votes only from
`admin`/`advisor` (`proposal-checks.ts:10-11`). The role comes from the join at read time
(`GovernanceClient.tsx:261`, `bell.ts:65`). The scenario: the only circle lead who consented is later removed as lead
through `set_circle_lead` and becomes `member`. `clTotal` drops to 0, `sociocracyPassed` becomes false, and a
proposal that had passed 2 of 3 checks shows as not approved. Democracy votes are counted whatever the voter's role
is now.

**Finding 7b: the database accepts votes after `closes_at` and on decided proposals.** Severity medium, confidence
high. The vote policies (baseline `:1061-1074`) check only `user_id` and the layer's role. No policy or trigger
mentions `closes_at` (the only migration hit is the column itself, baseline `:247`). A member can still insert or
change a vote from the console after the deadline, and that flips the computed result.

**Minimal tests:**
- Unit (zero infrastructure), `evalLayers`:
  - 1 circle-lead consent, 2 yes vs 1 no, and 1 expert approve → `passed=3`, `isLive`.
  - Any circle-lead `object` → sociocracy fails.
  - `yes == no` → democracy fails.
  - An expert reject alongside an approve → merit fails.
  - Only two checks pass → `isLive=true` (`APPROVE_AT=2`).
- SQL boundary:
  - A member inserting `layer='sociocracy'` → `42501`.
  - A member on `merit` → `42501`.
  - An explorer on `democracy` → `42501`.
  - A member updating someone else's vote → 0 rows.
  - If 7b is decided as a rule: a vote on a proposal past `closes_at` → refused.

---

## 8. Second-brain visibility and meeting pipeline idempotency

**What breaks.** If circle-only meeting notes become readable by every joining member, private circle discussion
reaches people through the assistant's answers. People don't notice a leak like that. Tasks created twice from one
meeting do get noticed, but only after they've cluttered the board.

**Existing tests.** None. `mayRead` (`brain.ts:97-105`), `buildNote`/`buildTranscript`/`notePath`/`transcriptPath`
(`second-brain.ts:44-63,114-122`) and `itemKey` (`people.ts:40`) are all pure.

**Finding 8a: running the pipeline again can add the same tasks again.** Severity medium, confidence medium.
`pipeline.ts:14` promises that a re-run "adds only tasks that aren't there yet". But the dedupe key is
`itemKey(d.title)` (`pipeline.ts:126`), built from the **AI's generated title** (temperature 0.3). A re-run happens
when `NOTES_VERSION` is bumped (`sweep/route.ts:28`, with `needs_review=false`) or when a lead asks for one. If it
words a task slightly differently, the task gets a new key, the upsert with `ignoreDuplicates` (`:135-136`) claims it,
and a second deliverable is created. The prompt does pass `openTasks` to the AI, which helps but isn't a guarantee.

**Finding 8b: transcripts are labelled `visibility: members`.** Severity low, confidence high.
`buildTranscript` writes `visibility: members` (`second-brain.ts:121`), which contradicts the rule in CLAUDE.md
(transcripts are leads-only). The assistant keeps transcripts out only because of the folder name (`brain.ts:49`,
`s === 'transcripts'`). A transcript copied or moved out of a `transcripts/` folder would be served to every joining
member, and an outside agent tool reading the repo trusts the front matter.

**Minimal tests (unit):**
1. `mayRead`:
   - `{visibility:'circle', circle:'kitchen'}` → a member in `[kitchen]` can read, a member in `[farm]` can't, an admin can.
   - `{visibility:null}` → a member can't, a circle lead can.
   - `{visibility:'secret'}` → only an admin.
   - An `explorer` → never.
2. `parse` (export it, or test through `brainSources` with a stubbed fetch): front matter with `visibility: Circle` is
   lower-cased. A note with no front matter → `visibility=null`, so leads only.
3. `buildNote` for a circle-only meeting contains `visibility: circle` and `circle: <slug>`. Feeding it back through
   `parse` and `mayRead` gives the same answer as the portal's rule.
4. `readable('Meetings/transcripts/x.md') === false` (export `readable`).
5. Pipeline idempotency (route-level with a fake admin): run `processMeeting` twice with drafts whose titles differ
   only in case or punctuation → one deliverable. This pins `itemKey`'s normalisation. The AI rewording a task is a
   design question.

---

## 9. Deploy guard, migration numbering, release version

**What breaks.** A deploy from a stale checkout wipes out someone else's live work. A community migration that reuses
a core number makes `supabase db push` skip core's migration without a word (this happened twice on 2026-11-21). Two
releases take the same version (v4.80.0, per memory). The first two are noticed only when a feature disappears.

**Existing tests.** None. `checkMigrationFiles(root)` is exported and takes a root directory. `compareVersions`,
`inHistory`, `nextVersion` and `readNotes` are exported. All of them can be tested against temp directories.

**Finding 9a: the deploy check quietly skips its strongest test when `/api/version` fails.** Severity medium,
confidence high.
`liveState()` falls back to scraping `/changelog`, which returns `sha: null` (`git-state.mjs:66-68`).
`deploy-check.mjs:25` then skips the "live commit isn't in your code" check, which is the one that catches a
same-version community deploy (instance changes don't bump the version). `git fetch` failures are also swallowed
(`git-state.mjs:40`, `allowFail`), so `behind` is measured against a stale `origin/main`. The scenario: Oscar deploys
an `instance/` change (same version). Sonia's `git fetch` fails (expired credentials), and `/api/version` returns 500
during a bad deploy. Her deploy passes the check and removes his change.

**Finding 9b: two files with the same number on the same side aren't caught.** Severity low, confidence high.
`checkMigrationFiles` (`migration-check.mjs:33-44`) compares core with instance only. Two core files, or two instance
files, with the same version pass. The log `5a1cef4b` says core PR #185 adds this check; it isn't in this checkout.

**Minimal tests (unit, temp directories):**
1. Instance `20270101000100_x.sql` → error ("uses a core number").
2. Instance file with the same version as a core file after `BEFORE_RULE` → error; before it → warning.
3. Two instance files with the same version → error (fails today).
4. `compareVersions('v4.10.0','v4.9.9') === 1`.
5. `nextVersion('v4.152.0','minor') === 'v4.153.0'`.
6. A deploy-check rule as a pure function of `{state, live}`: `live.sha` not in history → refuses, and `live.sha === null`
   with `live.version` equal → at least a warning (needs a small refactor so the rules take their inputs).

---

## 10. Price estimate, deposit, balance, guest type

**What breaks.** A guest sees the wrong price on the booking link, or an admin confirms with a wrong default deposit.
`StayPage.tsx:181` and `ContactsTable.tsx:308` send `defaultDeposit(t)` when the admin leaves the field empty. The
total is always typed or confirmed by an admin (`pricing.ts:3-4`), so damage is limited to a wrong quote or deposit
that a guest notices and complains about.

**Existing tests.** None. All of these are pure and have no imports: `pricing.ts`, `guest-type.ts`. `deal.ts` imports
only `./config`, which reads `process.env`.

**Minimal tests (unit, zero infrastructure):**
1. `defaultDeposit(800)` → 400. `defaultDeposit(3000)` → 500. `defaultDeposit(0)` → 0. With rule `{max:500,
   percent:30}` and total 1001 → 300.3.
2. `estimateStay({night:50, week:300, month:1000}, 1 Mar, 1 Apr)` → one month line, total 1000. Then 1 Mar → 9 Mar
   (8 nights) → 1 week + 1 night = 350. Then 6 nights at 50 → capped at 300, the weekly rate. A long-stay
   `[{months:2, percent:10}]` takes 10% off. VAT 13% is applied after the discount.
3. `balanceDue(1000, [{amount:500, checked_at:'x'}, {amount:200, checked_at:null}])` → 500.
4. `guestTypeOf(60, 20)` → apprentice. `(59, 20)` → volunteer. `(30, 0)` → digital_nomad. `(5, 0, 'event')` →
   event, set. `(5, 0, 'vip')` → guest.

The estimate uses the local date parts of `Date` (`pricing.ts:85-92`). Callers pass `new Date('YYYY-MM-DDT00:00')`
(`places.tsx:102`), so this is consistent. The tests should build dates the same way, with `TZ=America/Costa_Rica` and
with `TZ=UTC`.

---

## Test infrastructure gaps

1. **`run.sh` exits 0 when assertions fail.** Severity medium, confidence high. The SQL tests record pass/fail in
   `tests.results` and print `FAIL  …` and a count (`stays-boundary.sql:273-274`, `tiers-boundary.sql` end), but
   nothing turns a failure into an exit code. `run.sh:23` ends with the psql call, which succeeds. A CI job or the
   `verify` skill calling `run.sh` would report green with failures inside. Only `profile-questions-boundary.sh:163`
   exits non-zero. Fix: end each SQL file with
   `do $$ begin if exists (select 1 from tests.results where not pass) then raise exception 'boundary failures'; end if; end $$;`
   before the `rollback`.
2. **Nothing runs the database tests automatically.** No workflow calls them. Worse, the `verify` skill
   (`skills-src/verify/SKILL.md:51-53`, and its generated copy in `.claude/skills/verify`) says: "This repo does not yet
   have a local boundary harness … say in the pull request that the boundary check was not run". That's out of date,
   so agents following the skill will skip the harness that exists. As written the tests can only rot. A GitHub job with
   `services: postgres:17` and `bash supabase/tests/run.sh <file>` for each file costs about a minute.
3. **Community migrations are never applied by the harness, and nothing checks that core plus instance apply in
   order.** `run.sh:18` loops over `supabase/migrations/*.sql` only. Protopia's `instance/migrations/` aren't replayed,
   and they include policy changes (`20261210100000_blueprint_admins_only.sql:7-29`) and data steps that call core
   functions (`20270108900000_protopia_member_tiers.sql`, `select private.stays_from_bookings(true)`). On the live
   database they run interleaved by version, together with the three shared pre-rule numbers
   (`20261215000000`, `20261215000100`, `20261216000000`, which `migration-check` reports as warnings). No check proves
   that the interleaved list applies cleanly to an empty database. Fix: an option in `run.sh` that sorts
   `supabase/migrations` and `instance/migrations` together by version and applies them, skipping a pre-rule duplicate
   whose core twin is already applied, the way `migration-check --db` reasons.
4. **The stub can hide errors in functions that are never called.** `supabase-stub.sql` replaces `cron.schedule` and
   `net.http_post` with functions that do nothing (`:68-71`). It gives `auth.users` seven columns (`:24-32`). plpgsql
   bodies are checked only when called, so a function that names a missing auth column, or calls `vault`, loads fine
   and fails only if a test calls it. Every migration still loads, so this fails silently only for functions no test
   calls: `private.meetings_sweep()` and `private.board_review_sweep()` are never called.
5. **`profile-questions-boundary.sh` tests copies of the helpers, not the real ones.** Lines 60-73 paste
   `private.my_role`, `in_circle` and `can_lead_circle` "copied from the baseline". If the real `in_circle` changes in a
   later migration, this test still passes against the stale copy. It should move onto `run.sh`, which loads every
   migration, like the other two.
6. **There's no unit runner, and many of the riskiest functions are pure.** These have zero infrastructure needs:
   - `pricing.ts`, `deal.ts`, `guest-type.ts`
   - `proposal-checks.ts`
   - `overlaps.ts`
   - `input.ts` (`parseStayInput`, `cleanPhone`) and `incoming.ts` (`findRef`, `parseIncoming`: matching Wise money to a stay)
   - `tokens.ts`
   - `do-actions.ts` (`blocked`, `describe`, `circleOf`)
   - `brain.ts` (`mayRead`), `second-brain.ts` (`buildNote`, `transcriptPath`), `people.ts` (`itemKey`)
   - `draft-tasks.ts` (`localDay`, `parseDrafts`)
   - `core/lib/roles.ts`, `m01-network/lib/match-score.ts`
   - `migration-check.mjs`, `git-state.mjs` (`compareVersions`), `release.mjs` (`nextVersion`, `readNotes`)

   Several import through the `@/` alias (`brain.ts:22`, `do-actions.ts:11`), and `deal.ts` imports `./config` without
   an extension, so plain `node --test --experimental-strip-types` won't load them. Vitest (one devDependency, aliases
   from `tsconfig`) works for all of them.

   These need a database: everything in sections 1, 2, 5, 6, 7 (policies). These need a fake service client (route
   level): sections 3, 4 (execute and undo), 8 (pipeline).
7. **CI doesn't run `tsc --noEmit`.** `lint.yml` runs only eslint and the icon check. `next build` type-checks at
   deploy time, so a type error is caught on the maintainer's machine after merge, not on the PR. Severity low.

---

## Proposed order (cheapest high-value first)

1. **Make `run.sh` fail on a FAIL line** (infrastructure gap 1) and **fix the `verify` skill text** (gap 2). That's 10
   lines in total, and it turns the existing ~215 assertions (118 + 62 SQL, ~35 shell) into a real gate.
2. **Add a CI job running the three database tests on `postgres:17`** (gap 2). The tests already exist, so the job is
   all that's needed.
3. **Role guard SQL test** (section 1): about 15 assertions in a new `profiles-boundary.sql` on `run.sh`. Critical,
   and it costs nothing extra once step 2 exists. Fold in `promote_to_member_if_eligible` / `join_now` (section 6) and
   the vote-eligibility policies (section 7) in the same file.
4. **Add vitest with the pure-function suites:** `evalLayers`, `mayRead` + `buildNote` + `readable`, `blocked()`
   (including the missing-id case from 4a), `defaultDeposit`/`estimateStay`/`guestTypeOf`, `requestClashes`,
   `checkMigrationFiles`/`compareVersions`/`nextVersion`. All zero infrastructure, about a day's work. Run them in
   `lint.yml`, next to `tsc --noEmit`.
5. **Add the `stay-payments` bucket and `stay_people` update assertions** to `stays-boundary.sql` (section 2).
6. **Route tests for the private link** with a fake service client (section 3: token shape, booker-only routes,
   `account` not touching a real account). This needs a small fake, but it covers a critical surface with no other guard.
7. **Agent Do `execute`/`undoRows` with a recording fake** (section 4), and **pipeline idempotency** (section 8).
8. **Apply core plus instance migrations together** in the harness (gap 3), then **move the deploy-check rules into a
   pure function** and test them (section 9).

---

## Questions

1. **Bookings timezone:** `stay_confirm` books `check_in::timestamp` → `timestamptz` in the session zone, which is UTC
   on Supabase (`20270104000000_stays.sql:536-537`). The comment says "local midnight to midnight, as the bookings form
   does". If the bookings form stores Costa Rica local midnight (06:00 UTC), a form booking that ends on a stay's
   check-in day overlaps by 6 hours. `bookings_no_overlap` would then refuse a back-to-back confirm with 23P01 ("That
   room is already booked"). I haven't confirmed how `localDateTimeInput` (`m15-bookings/lib/inventory.ts:104`) values
   are sent.
2. **Finding 4a depends on the task count:** how many rows does Protopia's `deliverables` table have? Above 400, the
   newest tasks are missing from the Do board (both for legitimate use and for the check).
3. **Placeholder metadata (3a):** does anything outside the repo (a Supabase auth hook, an admin action) clear
   `user_metadata.placeholder` when a placeholder signs in normally? If yes, 3a doesn't apply.
4. **Governance (7a, 7b):** should a vote count with the voter's role when they voted? Should `closes_at` close
   voting in the database? These answers decide what the tests should assert.
5. **Holds never lapse:** `/api/stays/daily` has no caller yet (ARCHITECTURE §1.3), so `hold_until` passes but the
   `confirmed` booking keeps the room. Is that expected until the job is wired up? A test of the daily job's hold
   release would belong in step 6.
6. **Signed-in booking has no rate limit:** `withinLimits` runs only when `!user` (`stays/request/route.ts:40-43`). So
   any explorer account can send unlimited requests, each one emailing the team. Is that intended?
