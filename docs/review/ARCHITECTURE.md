# Architecture map (review, 2026-11-28)

Written for the code review in `docs/review/`, and as a handoff for whoever works next. It describes the code at
`main` 66281ec4 (live v4.152.0, commit 5f4de73). The older root `ARCHITECTURE.md` says "v3.45, 2026-05-23" and is out
of date; trust this file and the code over it.

Raw material this file is built from: `tools/rls-effective-by-table.txt` (every RLS policy left after replaying all
DROP/CREATE POLICY statements in migration order), `tools/security-definer-functions.txt` (97 functions),
`tools/rls-policies.txt` (raw dump with grants).

---

## 0. The shape in one paragraph

A Next.js 16 App Router app on Cloudflare Workers (OpenNext). **There are no server actions.** Most reads and almost
all writes happen **in the browser, straight against Supabase with the user's anon-key session**, so **Postgres RLS
plus triggers plus SECURITY DEFINER RPCs are the real authorization layer** for nearly every feature (profiles,
projects, tasks, governance, agreements, events, bookings, circles, blueprint). The 39 API routes exist for the
things the browser can't do: call an AI model with a secret key, use the service-role key (stays, meetings, the
agent), send email over SMTP, or receive webhooks. Pages are server components that read with the user's session
and pass rows to client components; their role checks only decide what is *shown*.

---

## 1. Entry points

### 1.1 API routes (`web/src/app/**/route.ts`, all POST unless noted)

Legend for "Auth": **session** = Supabase cookie via `supabase.auth.getUser()`; **secret** = a shared secret in a
header or query string; **token** = a stay's private-link token; **none** = public. "Service" = uses the
service-role client (`createServiceClient`), which bypasses RLS, so the route's own checks are the only guard.

| Path | Auth required | Server-side role check | Service role? | Data touched |
|---|---|---|---|---|
| `/api/agent/plan` | session | `isJoiningOrAbove` | yes (reads) | reads board (projects, deliverables, circles, events), MiniMax call |
| `/api/agent/do` | session | `doMe()` + per-action re-check (`blocked`, `eventBlocked`, `canDecide`) | yes (writes) | deliverables, projects, events, `agent_actions` |
| `/api/assistant` | session (optional?) — UNVERIFIED | none seen in first 40 lines | no | MiniMax call, second brain via GitHub API, `assistant_questions`, `private.assistant_usage` |
| `/api/auth/forgot` | none | — | no (RPC with `CALENDAR_SYNC_SECRET`) | sends reset email, `auth_email_log` |
| `/api/calendar-push` | session | inside RPC `calendar_push_feeds(p_secret)` | no | Google Calendar push (service-account JSON) |
| `/api/calendar/sync` | session | `role !== 'admin'` (hard-coded) | no | `calendar_feeds`, `events` |
| `/api/events/photo` | session | admin or hosting circle | no | MiniMax vision call |
| `/api/fireflies-events` | secret (HMAC `x-hub-signature`) | — | yes | `meeting_transcripts` |
| `/api/fireflies-ingest` | secret (`?key=` query string) | — | yes | `meeting_transcripts`, Fireflies API |
| `/api/fireflies-webhook` | secret (`?key=` query string) | — | yes | `meeting_transcripts` |
| `/api/governance/ai-check` | session | none seen beyond sign-in — UNVERIFIED | no | MiniMax call |
| `/api/meetings/[id]` | session | `isOpsAdmin` | yes | meeting pipeline: transcripts, deliverables drafts, second-brain git write, notes email |
| `/api/meetings/sweep` | secret (`x-sweep-key`) | — | yes | as above, batch (called by pg_cron via pg_net) |
| `/api/meetings/upload` | session | `isJoiningOrAbove` | yes | `meeting_transcripts`, signed URL on `meeting-audio` bucket |
| `/api/ops/agent-actions/[id]` | session | owner or `canDecide(circle)` | yes | undo: deliverables, projects, `agent_actions` |
| `/api/ops/board-review` | secret (`x-sweep-key`) | — | yes | `board_reviews`, `agent_suggestions`, MiniMax |
| `/api/ops/board-review/now` | session | `canDecide(circle)` | yes | same |
| `/api/ops/drafts/[id]` | session | delete runs as the person (RLS) | yes (reads/log) | deliverables, `meeting_action_links`, `agent_actions` |
| `/api/ops/suggestions/[id]` | session | `canDecide(s.circle)` | yes | `agent_suggestions`, deliverables |
| `/api/scan` | session | `isCircleAdmin` | no | MiniMax (Blueprint doc scan) |
| `/api/site-text` | session | `isCircleAdmin` | no | fetches a user-supplied website URL (SSRF surface; Worker has `global_fetch_strictly_public`) |
| `/api/stays/admin/[id]/check` | session | `staysTeamApi({admin})` + RPC re-check | partly | `stay_payments`, emails |
| `/api/stays/admin/[id]/confirm` | session | `staysTeamApi({admin})` + `stay_confirm` RPC | yes (booker lookup, placeholder profile) | stays, bookings, auth users |
| `/api/stays/admin/[id]/decline` | session | `staysTeamApi({admin})` | email only | stays |
| `/api/stays/admin/[id]/send-link` | session | `staysTeamApi` (host) | yes | `stay_links`, emails |
| `/api/stays/admin/add` | session | `staysTeamApi` (host) | yes | stays, stay_people, placeholder auth users |
| `/api/stays/admin/incoming/[id]` | session | `staysTeamApi({admin})` | yes | `stay_incoming_payments`, `stay_payments` |
| `/api/stays/daily` | secret (`x-stays-key`) | — | yes | stays (holds, reminders), emails |
| `/api/stays/link/[token]/account` | token | booker check in `openByToken` | yes (`auth.admin.updateUserById`) | auth user (sets password/email), `stays_promote` |
| `/api/stays/link/[token]/cancel` | token | — | yes | stays, bookings, team email |
| `/api/stays/link/[token]/finish` | token | booker only | yes | stays.answers, `stay_contacts`, agreements |
| `/api/stays/link/[token]/paid` | token | — | yes | `stay_payments`, upload to `stay-payments` bucket |
| `/api/stays/link/[token]/update` | token | stage must be early | yes | stays, stay_people |
| `/api/stays/lost-link` | none | rate limit (`withinLimits`) | yes | issues a new link token, emails it |
| `/api/stays/payments/incoming` | secret (`x-stays-key`) | — | yes | `stay_incoming_payments` |
| `/api/stays/request` | none (Turnstile when anonymous) or session | rate limit | yes | stays, stay_people, placeholder profiles, emails |
| `/api/version` (GET) | none | — | no | git sha |
| `/auth/callback` (GET) | code exchange | — | no | session cookie, redirect |
| `/stay/me` (GET) | session | own stay | yes | issues a private-link token for the signed-in booker |

### 1.2 Pages (55 `page.tsx`)

Server components; most read with the user's session and render a guest view when signed out. Only
`web/middleware.ts` enforces sign-in, and only for `/profile*` and `/onboarding*` (it also bounces signed-in users
away from `/auth*`). Every other page decides for itself; "guard" means the page calls `redirect()`/`notFound()`.

Guarded in the page: all `/admin/*` except `/admin/bookings` and `/admin/stays/new` (UNVERIFIED whether those two
rely on a child component or layout), `/agreements/[id]`, `/book`, `/circles/guide`, `/meetings/[id]`,
`/members/profile`, `/onboarding`, `/operations/[id]`, `/operations/new`, `/`, `/resources`, `/stay/[token]`,
`/stay/lost`, `/u/[username]`, `/auth/signup`.

Public by design (guest view): `/about`, `/accommodation`, `/amenities`, `/achievements`, `/blueprint`, `/calendar`,
`/changelog`, `/circles`, `/dashboard`, `/design`, `/governance`, `/home`, `/join`, `/map`, `/meetings`,
`/meetings/upload`, `/members*`, `/operations`, `/profile/edit` (middleware), `/agreements`.

Note: Next.js 16 renamed `middleware.ts` to `proxy.ts`; `middleware` still runs but is deprecated (UNVERIFIED
whether OpenNext 1.19 treats both the same).

### 1.3 Scheduled jobs and webhooks

| Job | Trigger | Target |
|---|---|---|
| `myconet-meetings-sweep` | pg_cron `*/2 * * * *` (rescheduled from `*/10`) → `private.meetings_sweep()` → pg_net POST | `/api/meetings/sweep` with `x-sweep-key` from Vault |
| `myconet-board-review` | pg_cron `5-59/10 * * * *` → `private.board_review_sweep()` | `/api/ops/board-review` |
| Stays daily | **not wired yet** (handover §7) | `/api/stays/daily` |
| Stays payments reader | **not wired yet** (Google Apps Script planned) | `/api/stays/payments/incoming` |
| Fireflies | Fireflies webhook | `/api/fireflies-events` (signed), `/api/fireflies-webhook`, `/api/fireflies-ingest` (query-string key) |
| GitHub Actions | `core-update.yml` daily cron; `lint.yml`, `changes.yml`, `core-drift.yml`, `skills.yml` on PRs | repo only, no deploy |

No MCP servers, no edge functions, no mobile components.

---

## 2. Data model

61 tables (59 in `public`, 2 in `private`). **Every `public` table has RLS enabled** (there is also an event trigger
in the baseline that enables RLS on new tables). Storage buckets: `avatars` (public read), `branding` (public read,
admin write), `meeting-audio` (private, own folder), `stay-payments` (private, team read; written by the service
role), plus place photos.

Who can read/write, grouped (full detail: `tools/rls-effective-by-table.txt`):

| Area | Tables | Read | Write | Enforced by |
|---|---|---|---|---|
| People | `user_profiles` | **anyone, including anon** (`using (true)`) | own row; admins any row | RLS + triggers `guard_profile_privileges` (role, lead_circles, approval) and `guard_profile_own_choices` |
| Profile parts | `user_bio`, `user_growth`, `user_intake`, `user_food`, `user_offers`, `user_requests`, `user_community_prefs`, `user_connections` | mixed: own, members, or per-section visibility (PR #243 pending) | own row | RLS |
| Joining | `applications` | own; admins + circle leads | own while pending/rejected; decisions admin-only (RESTRICTIVE) | RLS |
| Blueprint | `blueprints`, `community_values`, `community_documents`, `value_signatures` | public | admins (Protopia: `blueprint_admins_only`) | RLS |
| Circles / org | `circles`, `circle_join_requests`, `org_units`, `org_unit_members` | public / members | admins, circle leads | RLS + `private.in_circle`, `can_manage_*` |
| Projects & tasks | `projects`, `deliverables`, `project_updates`, `project_subscriptions`, `deliverable_subscriptions`, `collaboration_agreements` | public (`using (true)`) | role-based; deliverables writes need `can_manage_project` (RESTRICTIVE, layered over a permissive "any signed-in user") | RLS |
| Governance | `proposals`, `proposal_votes`, `proposal_comments` | public, including every vote | own vote; layer eligibility RESTRICTIVE | RLS |
| Points | `points_log`, `user_achievements` | own; admins | admins (manual), triggers; achievements gated RESTRICTIVE | RLS + triggers |
| Events | `events`, `event_rsvps`, `event_comments`, `calendar_feeds` | public / members | role + hosting circle | RLS + `m14-events/lib/permissions.ts` (UI) |
| Bookings | `booking_items`, `bookings`, `places` | members | joining+ book; item managers | RLS + `private.can_manage_item` |
| Stays (PII heavy) | `stays`, `stay_people`, `stay_contacts`, `stay_emergency`, `stay_events`, `stay_payments`, `stay_incoming_payments`, `stay_links`, `stay_settings`, `stay_staff`, `stay_request_log` | team (`stays_host`) or own stay (`my_stay`) | admins (`stays_admin`); most writes go through the service role in API routes | RLS + service-role routes + RPCs `stay_confirm` etc. |
| Presence / tiers | `presence`, `presence_log` | members (tiers) | team via `set_presence()` | RLS + RPC |
| Meetings | `meeting_transcripts`, `meeting_action_links` | joining+, and circle-only rows via a RESTRICTIVE policy | creator inserts; the pipeline writes as service role | RLS + service role |
| Agent | `agent_actions`, `agent_suggestions`, `board_reviews`, `assistant_questions` | leads / admins | service role only | RLS + API routes |
| Settings | `community_settings`, `communities`, `community_members` | public | admins | RLS |
| Logs | `auth_email_log`, `private.assistant_usage`, `private.calendar_sync_key` | admins / none | definer functions | RLS / schema not exposed |

97 SECURITY DEFINER functions; one (`public.handle_new_user`, baseline line 599) sets no `search_path` in its header
(UNVERIFIED whether a later `alter function … set search_path` covers it).

---

## 3. Trust boundaries

- **Browser → Supabase (direct).** The anon key and the user's JWT. Untrusted: every column a client writes. Only
  RLS, CHECK constraints and triggers stand between a crafted `supabase.from(...).update(...)` and the data. Any
  UI-only permission (`canMoveProject`, `canManage`, `isAdmin(role)` in a component) is cosmetic.
- **Signup is open, and with `join_at_once` on, `rpc('join_now')` makes any new account `joining` at once.** So
  every rule gated at "joining" (meeting transcripts, AI endpoints, bookings, event visibility) is effectively open
  to anyone with an email address (pass A).
- **Browser → API routes.** JSON bodies, URL ids, uploaded files (`/api/stays/link/[token]/paid` screenshots,
  `/api/meetings/upload` audio via signed URL, `/api/events/photo` images as data URLs).
- **Anonymous internet → public stays routes.** `/api/stays/request` (Turnstile + rate limit), `/api/stays/lost-link`
  (rate limit only), `/api/auth/forgot`, and the private-link token routes.
- **Third-party → webhooks.** Fireflies (HMAC on one route, shared query-string key on two), pg_cron (header
  secret), future Google Apps Script (header secret).
- **LLM output → actions.** MiniMax output becomes Blueprint fields, task drafts, board suggestions, calendar
  events, and Ask/Do action cards. `/api/agent/do` re-checks every action server-side against the person's rights
  ("nothing from the card is trusted").
- **Secrets** live only as Worker secrets (`SUPABASE_SERVICE_ROLE_KEY`, `MINIMAX_API_KEY`, `SECOND_BRAIN_GITHUB_TOKEN`,
  `FIREFLIES_*`, `STAYS_*`, `MEETINGS_*`, `TURNSTILE_SECRET_KEY`, `GOOGLE_SERVICE_ACCOUNT_JSON`, `CALENDAR_SYNC_SECRET`,
  `PROTOPIA_INGEST_SECRET`) and in Supabase Vault (sweep key). Public by design in `instance/config.jsonc`: Supabase
  URL + anon key, Turnstile site key, Cloudflare account id.
- **Client vs server.** Server: API routes, page data loading, `*-server.ts` modules. Client: every `*Client.tsx`,
  all direct table writes. `NEXT_PUBLIC_AI_WORKER_URL` would send Blueprint scans to another origin if set (unset
  today; falls back to `/api/scan`).

---

## 4. External services and failure handling (first look; the passes verify)

| Service | Used for | Where | Failure handling seen |
|---|---|---|---|
| Supabase (Postgres, Auth, Storage, pg_cron, pg_net, Vault) | everything | everywhere | errors often destructured and ignored in client code (pass B checks) |
| MiniMax M2.7 | Blueprint scan, assistant, agent plan, governance AI check, events from photo, meeting notes, board review | 7 `fetch('https://api.minimax.io…')` sites | per-site; meetings use `timeoutMs` (120 s / 90 s) |
| GitHub REST API | second brain read (assistant) and write (meeting notes) | `m18-meetings/lib/second-brain.ts`, `assistant/lib/brain.ts`, `library.ts` | UNVERIFIED |
| Fireflies GraphQL | meeting transcripts | `m18-meetings/lib/fireflies.ts` | sweep retries with `sweep_attempts` |
| Gmail SMTP (via `cloudflare:sockets`) | stays emails, meeting notes emails | `m18-meetings/lib/smtp.ts` | with no secret, writes the message to the stay's log instead |
| Resend (Supabase Auth SMTP) | magic links, resets | Supabase dashboard config | outside the code |
| Google Calendar (service account, OAuth token exchange) | push events to Google | `m14-events/lib/google-push.ts` | UNVERIFIED |
| ICS feeds (user-supplied URLs) | calendar import | `m14-events/lib/feed-sync.ts` | UNVERIFIED |
| Cloudflare Turnstile | public booking | `m20-stays/lib/guard.ts` | network error → treated as failed check (fails closed) |

---

## 5. Duplicated concepts (first inventory; pass D picks the canonical one)

- **Role checks.** Helpers in `core/lib/roles.ts` (`isAdmin`, `isCircleAdmin`, `isOpsAdmin`, …) vs **81 hard-coded
  `role === '…'` comparisons** outside it (e.g. `app/api/calendar/sync/route.ts:11`, `app/calendar/page.tsx:79`,
  `app/circles/page.tsx:36,42,49`, `app/circles/guide/page.tsx:39`), against the project's own rule. In SQL the same
  job is done by `is_admin()`, `private.my_role()`, `private.stays_admin()/stays_host()`, `private.can_manage_project`,
  and inline `exists (select … from user_profiles where role = …)` sub-selects in older policies.
- **"Who am I" on the server.** `supabase.auth.getUser()` + `from('user_profiles').select('role')` repeated in 14
  places; plus `staysTeamApi()` (stays), `doMe()` (agent), `pm-access` / `canDecide` (ops), `stayAccess()`.
- **Circle-lead rights.** `core/lib/ops-permissions.ts`, `m07-ops/lib/pm-access.ts`, `m14-events/lib/permissions.ts`,
  `m18-meetings/lib/access.tsx`, inline checks in pages, and SQL `in_circle` / `can_manage_*`.
- **Dates.** `core/lib/format.ts` (`fmtDate`, `formatDeadline`), `m14-events/lib/calendar.ts`, `tiers.ts`
  (`monthSpan`, `dayMonth`), `draft-tasks.ts` (`dottedDate`), 78 raw `toLocale*`/`Intl.DateTimeFormat` calls and 10
  `toISOString().slice(0,10)` date-only conversions (UTC, not the community's zone: the #418 bug class).
  `COMMUNITY_TIME_ZONE` vs `NEXT_PUBLIC_COMMUNITY_TIME_ZONE`.
- **Fetching.** Direct Supabase from client components, server-component loaders, `*-server.ts` modules, and API
  routes; `m15-bookings/lib/queries.ts` and `m14-events/lib/queries.ts` are the only query modules.
- **Two records of one stay.** `bookings` (room) and `stays` (the person's stay), linked by a deferred trigger
  (handover note §5.B: "not yet tested").
- **Email.** One SMTP client (`m18-meetings/lib/smtp.ts`) used by stays and meetings, plus Supabase Auth/Resend for
  auth mail. Two Gmail app passwords (`STAYS_SMTP_PASSWORD`, `MEETINGS_SMTP_PASSWORD`).
- **Config.** `instance/config.jsonc` → generated `NEXT_PUBLIC_*` (build time) vs `community_settings` in the
  database (runtime), with some switches needing both to agree (`joinAtOnce`, `tiers`).
- **Secrets compared with `!==`** in every shared-secret route; one route uses HMAC.

## 6. Decisions that look accidental

- `user_profiles` readable by **anon** with `using (true)` while the product talks about per-section privacy and
  hiding people from visitors. Column-level privacy is pending in PR #192 (handover). UNVERIFIED which columns hold
  personal data today.
- `deliverables` has a permissive `del_write_auth` (`for all`, any signed-in user) with RESTRICTIVE policies layered
  on top for insert/update/delete. Correct only as long as the restrictive policies cover every command; SELECT is
  separately `using (true)`.
- Two Fireflies routes take their secret in the query string (it ends up in logs); the third uses HMAC.
- `CALENDAR_SYNC_SECRET` is reused as the secret for the password-reset RPC (`/api/auth/forgot`).
- The stays daily job and payments reader exist in code but have no caller (by design, handover §7).
- The repo's own `CLAUDE.md` says both "Deploy only with `npm run deploy`" and "Do NOT use `npm run deploy` — use
  `npm run deploy:cf`".
- `web/src/core/types/database.ts` is unused (knip), so table types are hand-written per module.
