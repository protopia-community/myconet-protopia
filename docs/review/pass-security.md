# Pass A: security (report only, 2026-11-28)

Code reviewed: `main` at 66281ec4 (live v4.152.0). Nothing was changed, run against the live portal, or sent to
Supabase. Every policy and function was read at its **latest** definition: core migrations, then `instance/migrations/`,
in filename order. `ARCHITECTURE.md` explains the structure.

**What the attacker model looks like on Protopia today.** Anyone can create an account (the Supabase signup endpoint
works with the public anon key; "invite only" is something the screens say, not a rule the server enforces). That
account is `explorer`. `community_settings.join_at_once` is **on** live: it was turned on by hand on 28 Nov
(`instance/migrations/20270101900000_protopia_join_at_once.sql:8-9`, `instance/config.jsonc:49`). So the explorer can
call `supabase.rpc('join_now')` straight away and become `joining`, without even finishing the onboarding screens.
Wherever this report says "joining", read it as "anyone with an email address".

## Summary

| id | title | severity | confidence | file:line |
|---|---|---|---|---|
| H1 | Any account can feed the meeting pipeline: a direct `meeting_transcripts` insert leads to service-role tasks, a second-brain commit and email to circle leads | high | high | `supabase/migrations/20261121000000_meetings.sql:42` |
| H2 | Fireflies meetings still waiting for review, including ones judged "not a community meeting", are readable by every joining member with full transcripts | high | high (mechanism) / medium (data present) | `web/src/app/api/fireflies-ingest/route.ts:38-45` |
| H3 | pdfjs-dist 5.7.284 (GHSA-hq66-cqwq-w95j) is loaded without `isEvalSupported:false`; a crafted PDF imported by an admin runs in the portal origin, where session cookies are readable by JS | high | medium | `web/src/modules/m04-blueprint/lib/pdf-text.ts:6` |
| M1 | An applicant sets `points_value` on their own agreement; the screens never show it, and accepting the agreement awards it | medium | high | `supabase/migrations/20261117000200_agreements_insert_pending_only.sql:11-26` |
| M2 | Unlimited email to strangers, and auth accounts created for them, through the private-link update route and signed-in stay requests | medium | high | `web/src/app/api/stays/link/[token]/update/route.ts:56-67` |
| M3 | Anonymous visitors can list every profile's full name, photo and social links, including guests' placeholder profiles and people who chose to stay hidden | medium | high | `supabase/migrations/20261115000100_public_profiles.sql:21` |
| M4 | Tasks drafted from circle-only meetings (titles, quoted transcript lines, who, when) are readable by anonymous visitors | medium | high | `supabase/migrations/20261104000000_myconet_core_baseline.sql:931` |
| M5 | The AI endpoints have no limit that holds: anyone can run up MiniMax costs and use up the GitHub token's quota | medium | high | `web/src/app/api/governance/ai-check/route.ts:9-10` |
| M6 | Any account, even an explorer, can reschedule every public event, including in the linked Google Calendar through the service account | medium | high | `supabase/migrations/20261118000000_event_times_everyone.sql:24-26` |
| L1 | `assistant_count_question` and `assistant_log_question` take any key and window from anyone, so another person's assistant can be locked and the admin queue filled with spam | low | high | `supabase/migrations/20261105000000_portal_assistant.sql:49-69` |
| L2 | In the database, project leads and circle leads can edit or delete every task (and project leads every project) in every circle | low | high | `supabase/migrations/20261104000000_myconet_core_baseline.sql:510-516` |
| L3 | Agent Do skips the permission check for task ids that aren't on the loaded board (only the oldest 400 tasks are loaded), but still moves them | low | medium | `web/src/modules/assistant/lib/do-actions.ts:109,146` |
| L4 | A proposer can rewrite a proposal's text, closing date and decision mode after votes are in | low | high | `supabase/migrations/20261104000000_myconet_core_baseline.sql:1085` |
| L5 | Login CSRF: `/auth/login` signs in with whatever `#access_token`/`#refresh_token` the link carries | low | high | `web/src/app/auth/login/page.tsx:58-73` |
| L6 | Companions on a stay can read every person's email through RLS, against the rule the private page follows | low | high | `supabase/migrations/20270104000000_stays.sql:455` |
| L7 | The `avatars` bucket is public and has no type or size limit, and `avatar_url` takes any URL | low | high | `supabase/migrations/20261104000000_myconet_core_baseline.sql:1176-1189` |
| L8 | Applicants can read `admin_notes` on their own application and agreements | low | high | `supabase/migrations/20261104000000_myconet_core_baseline.sql:828,891` |
| L9 | Two Fireflies webhooks take their secret in the query string; every shared secret is compared with `!==` | low | medium | `web/src/app/api/fireflies-webhook/route.ts:13` |

---

## High

### H1. Any account can feed the meeting pipeline (direct insert into `meeting_transcripts`)

**Location**
- `supabase/migrations/20261121000000_meetings.sql:41-43`: insert policy `with check (created_by = auth.uid())`, with no role and no column limits.
- `supabase/migrations/20261127000000_meetings_sweep_per_meeting.sql:4-36`: pg_cron picks up every row with `status='done'`, `sweep_attempts < 3` and `processed_at is null`.
- `web/src/app/api/meetings/sweep/route.ts:25-44`, then `web/src/modules/m18-meetings/lib/pipeline.ts:45-160` (service role).
- The check this goes around: `web/src/app/api/meetings/upload/route.ts:16` (`isJoiningOrAbove`).

**What it is.** The upload route is meant to be the only way in for people's meetings, and it requires a joining member.
But the table's insert policy lets any signed-in account insert a finished row with any fields it likes: `status`,
`circle`, `circle_source`, `visibility`, `summary`, `action_items`, `transcript`, `attendees`. Within 2 minutes
`private.meetings_sweep()` posts the row's id to `/api/meetings/sweep`, and the pipeline runs with the service role.
The circle the attacker set counts as a person's choice (`fixedCircle`, pipeline.ts:73). The AI drafts tasks from the
attacker's text into that circle's board, with assignees matched to real people, writes a note to the second-brain
GitHub repo, emails "Meeting notes: <title>" from the community's Gmail to that circle's leads, and asks for a board
review.

**Exploit steps** (browser console on the portal, signed in as a fresh explorer):
```js
const { data: { user } } = await supabase.auth.getUser()
await supabase.from('meeting_transcripts').insert({
  created_by: user.id, title: 'Kitchen circle weekly', status: 'done',
  circle: 'kitchen', circle_source: 'person', visibility: 'community',
  meeting_date: new Date().toISOString(), attendees: ['Sonia'],
  summary: 'Agreed: every lead re-confirms their portal login at https://evil.example/login today.',
  action_items: [{ text: 'All leads to re-confirm at https://evil.example/login', speaker: 'Sonia' }],
  transcript: '[00:00] Sonia: ...',
})   // no .select(): the explorer can't read the row back, and doesn't need to
```
Wait up to 2 minutes. Draft tasks appear on the kitchen board, the note is committed to the second brain, and the
kitchen leads get the email.

**Impact.** Anyone on the internet can put content on the community's task board, commit to its second brain and send
email from its account to its leads (phishing that comes with the community's authority), and costs MiniMax tokens
every time. Board review then acts on those drafts automatically (merges and moves).

**Fix direction.** Drop the authenticated insert policy on `meeting_transcripts` (the upload route already inserts with
the service role), or limit it to joining+ with `status='processing'` and no pipeline columns. The sweep should only
pick rows that came in through a route.

**Confidence: high.** I read the policy, the sweep SQL and the route end to end. No trigger checks inserts.

### H2. Meetings waiting for review, with full transcripts, are readable by every joining member

**Location**
- `web/src/app/api/fireflies-ingest/route.ts:38-45`: inserts meetings from the Fireflies account with `needs_review: true`, `circle: null` and the default visibility.
- `supabase/migrations/20261124000000_meeting_pipeline.sql:8`: `visibility ... default 'community'`.
- `supabase/migrations/20261121000000_meetings.sql:38-40`: select for joining and above. The restrictive policy (`20261124000000_meeting_pipeline.sql:53-59`) passes because the visibility is `community`.
- `web/src/modules/m18-meetings/lib/pipeline.ts:99-105`: "not a community meeting" keeps the row and only sets `needs_review`.
- `web/src/app/meetings/page.tsx:14`: the list page shows these rows, with their summary, to joining members.

**What it is.** The ingest comment says the Fireflies account "may record other people's calls" and that the filter
forwards meetings the agent then judges ("Not a community meeting, or not sure → it waits for a lead"). Those rows
hold the full `transcript`, `summary`, `attendees` and `agent_note`, and nothing in RLS hides them while they wait.
The same holds for every community meeting's raw transcript, even though `CLAUDE.md` says transcripts are leads-only
in the assistant's library.

**Exploit steps**
1. Sign up, then `await supabase.rpc('join_now')`. It returns `'joining'` because `join_at_once` is on.
2. Run:
   ```js
   await supabase.from('meeting_transcripts')
     .select('title, attendees, summary, transcript, agent_note, source, created_at')
     .eq('needs_review', true)
   ```

**Impact.** A stranger can read transcripts of calls that may have nothing to do with the community (private or
business calls the filter let through), plus every community meeting transcript word for word.

**Fix direction.** Insert ingested meetings with a hidden state (for example a `visibility` value for leads or admins
only) until the agent or a lead confirms they belong to the community. Keep the `transcript` column away from
non-leads, through a column grant or a view.

**Confidence.** High for the access path (policy, default and pipeline all read). Medium for impact: whether
non-community meetings are actually stored depends on the Fireflies filter, which isn't in this repo.

### H3. pdfjs-dist 5.7.284 with eval on, in the portal's origin

**Location**
- `web/src/modules/m04-blueprint/lib/pdf-text.ts:3-6` and `pdf-images.ts:120-122`: `pdfjs.getDocument({ data })` without `isEvalSupported: false`. The worker comes from cdnjs with no integrity check.
- `web/node_modules/pdfjs-dist/package.json`: 5.7.284. GHSA-hq66-cqwq-w95j ("arbitrary JavaScript execution upon opening a malicious PDF") covers `>=5.6.83 <6.2.108`.

**What it is.** Blueprint import parses PDFs that an admin or circle lead picks, in the main page context. The
`@supabase/ssr` cookies are `httpOnly: false` (`node_modules/@supabase/ssr/dist/main/utils/constants.js:6-7`), so
script running in the origin can read the session's access and refresh tokens.

**Exploit steps**
1. Build a PDF that triggers the advisory.
2. Send it to an admin as "our community handbook, please import it".
3. The admin opens Blueprint › Import and picks it. The payload reads `document.cookie`, sends the `sb-…-auth-token`
   to the attacker, and can make admin-level Supabase calls (`user_profiles.update({role:'admin'})` for the
   attacker's account).

**Impact.** Full admin takeover, after one social-engineering step.

**Fix direction.** Upgrade to pdfjs-dist ≥ 6.5.438, and pass `isEvalSupported: false`. Self-host the worker or pin it
with integrity.

**Confidence: medium.** The version is in range and eval isn't disabled. I did not check whether this advisory's exact
trigger works through `getDocument` + `getTextContent`/`getOperatorList`, which is how this code uses the library.

---

## Medium

### M1. Applicants set the points their own agreement is worth

**Location**
- `supabase/migrations/20261117000200_agreements_insert_pending_only.sql:11-26`: insert and update check only `status='pending'`; `points_value` is free.
- `supabase/migrations/20261209000000_points_log.sql:77-97`: `log_agreement_points` awards `new.points_value` when the status becomes `accepted`.
- No screen reads `points_value`: there is no `points_value` anywhere in `web/src`. Accepting happens at `web/src/modules/m06-agreements/AgreementsAdminClient.tsx:74` and `web/src/modules/m07-ops/ProjectDetailClient.tsx:281`.

**Exploit steps**
1. `await supabase.rpc('join_now')`
2. Run:
   ```js
   await supabase.from('collaboration_agreements').insert({ project_id: '<open project>', user_id: me,
     work_description: 'Help in the garden', expected_reward: 'learning', status: 'pending', points_value: 2000000000 })
   ```
3. An admin or project lead accepts the proposal, as usual (Kanban Ideas → To do, or Agreements). `points_log` gains
   +2,000,000,000 for the attacker. The value can also be edited at any point while the agreement is pending.

**Impact.** The points and achievements record loses its meaning, since anyone can award themselves any amount, and
the admin never sees the number.

**Fix direction.** Let only admins and project leads set `points_value`, through a trigger or a column grant, or take
it from the project or a fixed scale when the agreement is accepted.

**Confidence: high.**

### M2. Email to strangers, and accounts for them, without a limit

**Location**
- `web/src/app/api/stays/link/[token]/update/route.ts:56-67`: each new companion gets `ensurePlaceholder()`, which calls `auth.admin.createUser` for any email with no account, then `inviteCompanions()` emails each one. No rate limit, and allowed in every early stage (`lib/stages.ts:44`).
- `web/src/app/api/stays/request/route.ts:41-44,66`: signed-in requests skip `withinLimits`, and `vouched: !!user` makes placeholders for every companion right away (`lib/create.ts:22-26`).
- `web/src/modules/m20-stays/book/private-server.ts:38-39`: says "Companions' invites go out only now, so the form can't be used to email strangers". The update route gets around this.

**Exploit steps** (anonymous)
1. Submit one public booking with your own email (this passes Turnstile).
2. Open the private link from the email. Call its token T.
3. Repeat:
   ```js
   fetch(`/api/stays/link/${T}/update`, { method: 'POST', headers: { 'content-type': 'application/json' },
     body: JSON.stringify({ ...sameFieldsAsTheForm, people: [{ firstName: 'Me' },
       ...Array.from({ length: 11 }, (_, i) => ({ firstName: 'Protopia', lastName: 'security team', email: `target${n + i}@example.com` }))] }) })
   ```
   Each call creates up to 11 auth users, with the attacker's names, readable by anon (see M3). It sends 11 "<name>
   added you to a stay" emails from the community's Gmail and one "they changed their request" email to every admin
   and hospitality lead. A signed-in explorer can do the same through `/api/stays/request` with no Turnstile at all.

**Impact.** The community's Gmail sending quota runs out (so real stay and meeting emails stop) and its account
reputation suffers. Spam and phishing go out from a trusted sender, and junk auth users and profiles pile up. A real
member's email listed as a companion links their real profile to the attacker's stay.

**Fix direction.** Apply `withinLimits` (per stay, per token and per account) to `update` and to signed-in requests.
Cap new companions per stay per day. Treat companion emails added in `update` like the public form: no placeholder
and no email until a team member vouches for them.

**Confidence: high** for the code path. Medium on whether `STAYS_SMTP_PASSWORD` is set live: without it, emails are
logged and not sent, but the accounts are still created.

### M3. Anonymous visitors can read everyone's name, photo and links, including guests

**Location**
- `supabase/migrations/20261104000000_myconet_core_baseline.sql:1132`: `"Anyone can view profiles" ... to public using (true)`.
- Columns granted to anon: `20261115000100_public_profiles.sql:21-23` (`id, username, first_name, last_name, avatar_url, headline, public_bio, website_url, instagram, linkedin, twitter, created_at`), plus `approved` (`20261223000000_profiles_awaiting_approval.sql:17`) and `show_to_members` (`20270101000000_join_at_once.sql:39`).
- Placeholder profiles for stay guests and companions: `web/src/modules/m20-stays/lib/server.ts:30-45` (`approved=false`).

**Exploit steps** (anon key from `instance/config.jsonc`, no account)
```
GET https://<project>.supabase.co/rest/v1/user_profiles?select=first_name,last_name,username,avatar_url,instagram,linkedin,created_at,approved,show_to_members&approved=eq.false
apikey: <anon key>
```
The query returns every guest who requested a stay or was named as a companion, with first and last name. Change the
filter to `show_to_members=eq.false` to list the people who chose not to be shown. Signed-in explorers also get
`country`, `city`, `role`, `lead_circles` and `invited_by` for every row, because `authenticated` keeps full SELECT.
The comment in `join_at_once.sql:37` points to a `newcomer_access` migration that doesn't exist.

**Impact.** Personal data (full names, photos, social profiles) of non-members and of members who opted out is open to
the whole internet. The migrations call these switches "a listing switch, not a security boundary", but the
product and the people affected expect them to hide them.

**Fix direction.** Limit anon's rows (RLS `approved and show_to_members`), or serve the public card through a definer
view. Narrow `authenticated`'s column grant too. PR #192 (pending) is the place to do it.

**Confidence: high.**

### M4. Tasks from circle-only meetings are readable by anonymous visitors

**Location**
- `supabase/migrations/20261104000000_myconet_core_baseline.sql:931`: `del_read_all ... to public using (true)`. anon's default SELECT on the table was never revoked.
- `web/src/modules/m18-meetings/lib/pipeline.ts:150-153`: each draft carries `source_item` (the meeting line, up to 400 characters: `draft-tasks.ts:189`), `assignee_name`, `due_date`, `circle` and `source_meeting_id`.
- By comparison, `meeting_action_links` correctly hides rows from people who can't see the meeting (`20261124000000_meeting_pipeline.sql:80`).

**Exploit steps**
```
GET /rest/v1/deliverables?select=title,source_item,assignee_name,assignee_id,due_date,circle,notes,source_meeting_id&source=eq.meeting
apikey: <anon key>
```

**Impact.** What was decided in a circle-only meeting (task titles, the quoted sentence, who does it, and by when) is
public. Task `notes` are public too. The board review's `board.md` (`board-review.ts:298`, `visibility: members`) and
`agent_suggestions` (any signed-in user, `20261128000000_board_review.sql:28`) repeat the same content to wider
audiences.

**Fix direction.** Make deliverables readable only by those who can see the source meeting when `source_meeting_id`
points to a circle-only meeting, at least for `source_item`. Decide whether anon should read the board at all.

**Confidence: high.**

### M5. AI and GitHub costs any account can run up

**Location**
- `web/src/app/api/governance/ai-check/route.ts:9-10,57-66`: any signed-in user (an explorer is enough), no limit at all.
- `web/src/app/api/agent/plan/route.ts:19-21,25-36`: joining+ (self-service, see the top of this report). No limit. Each call loads the whole board with the service role, fetches up to 5 brain notes and calls MiniMax.
- `web/src/app/api/assistant/route.ts:9-10,38-47,57-58`: 200 questions a day per account, each with up to 300,000 characters of sources and up to 10 GitHub fetches (`brain.ts:134`). Visitors get 2 per IP (per /64 on IPv6, which costs nothing to rotate).
- `web/src/app/api/events/photo/route.ts`: images up to 6 MB to MiniMax vision, no limit, for every member of a subcircle in a hosting circle.

**Exploit steps.** Make N free accounts, with `join_now` on each. Then loop
`fetch('/api/governance/ai-check', {method:'POST', body: JSON.stringify({title:'x'.repeat(300), description:'y'.repeat(4000)})})`
and `fetch('/api/agent/plan', {method:'POST', body: JSON.stringify({instruction:'summarise every circle'})})`, and
send 200 assistant questions a day per account.

**Impact.** The MiniMax bill grows without bound. 200 × 10 GitHub fetches per account per day is enough, from a few
accounts, to use up the `SECOND_BRAIN_GITHUB_TOKEN` hourly quota, which the meeting pipeline and board review need to
write notes (that's a denial of service).

**Fix direction.** Put one per-account budget, plus one budget for the whole community, on every MiniMax call site:
reuse `assistant_count_question` server-side, with a key the client can't choose. Require joining+ for the AI check.
Cache the brain's GitHub reads per sha across requests (KV), not per isolate.

**Confidence: high.**

### M6. Any account can move every public event, and the Google Calendar copy with it

**Location**
- `supabase/migrations/20261118000000_event_times_everyone.sql:10-45`: `event_set_times`, granted to `authenticated`. The only floor is "signed in" for `is_public` events.
- `web/src/app/api/calendar-push/route.ts:48-53` and `web/src/modules/m14-events/lib/google-push.ts:37-44`: `action:'times'` has no permission check. For an event from a linked calendar, it calls `moveFeedEvent` on the **source Google Calendar** with the service account.

**Exploit steps** (fresh explorer)
```js
const { data: evs } = await supabase.from('events').select('id').eq('is_public', true).gte('starts_at', new Date().toISOString())
for (const e of evs) await fetch('/api/calendar-push', { method: 'POST', headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ action: 'times', eventId: e.id, startsAt: '2031-01-01T03:00:00Z', endsAt: '2031-01-01T04:00:00Z' }) })
```
`times_set_by` then stops the feed sync from putting the times back.

**Impact.** The community calendar can be wiped out, both in the portal and in Google (which is the source of truth for
feed events), by an account created a minute earlier. The change is attributed (`times_set_by`) but has no undo.

**Fix direction.** "Everyone can fix a time" is a product decision (v4.16.4). Keep it, but raise the floor to joining+
or member, and don't push changes from non-hosts to the source Google Calendar. At the least, rate-limit it and add an
undo.

**Confidence: high** (as designed, but more open than the design note intends).

---

## Low

### L1. The assistant's counter and question log trust whatever the caller sends
- **Location:** `supabase/migrations/20261105000000_portal_assistant.sql:49-69` (`assistant_count_question(p_key, p_window_hours)`, granted to anon and authenticated); `20261105000200_assistant_questions.sql:33-43` (`assistant_log_question`, granted to anon).
- **What:** Any caller chooses both the key and the window. User ids are public (M3).
- **Exploit:** `for (let i=0;i<201;i++) await supabase.rpc('assistant_count_question',{p_key:'user:'+victimId,p_window_hours:8760})` locks the victim out of the assistant (`route.ts:45` cap). Repeat daily to keep it locked. `supabase.rpc('assistant_log_question',{p_question:'…',p_answer:'…',p_answered:false})` fills Admin › Questions with spam, anonymously and without limit.
- **Fix:** Revoke both from anon and authenticated, and call them from the route with the service role. The key and window then come only from the server.
- **Confidence:** high.

### L2. Project leads and circle leads can edit every task in every circle
- **Location:** `supabase/migrations/20261104000000_myconet_core_baseline.sql:510-516` (`can_manage_project` is true for any `circle_lead` or `project_lead`, whatever the project), `:938-946` (deliverables restrictive policies), `:1026` (`"admin can update projects"` includes every `project_lead`, with no WITH CHECK).
- **Exploit:** As a project lead of circle A, `supabase.from('deliverables').delete().eq('circle','B')` empties circle B's board, and `supabase.from('projects').update({lead_user_id: me}).eq('id', anyProject)` takes over any project. `set_circle_lead` lets any circle lead hand `circle_lead` to any member, and with it this community-wide write access.
- **Fix:** Scope `can_manage_project` to the project's circle (`can_lead_circle(p.circle)`) or its lead or creator, and do the same for the projects update policy.
- **Confidence:** high (the screens and `CLAUDE.md` say "their own projects" and "their circles").

### L3. Agent Do: task ids that aren't on the board skip the check
- **Location:** `web/src/modules/assistant/lib/do-actions.ts:40` (`limit(400)`, oldest first), `:109` (`blocked` drops ids it can't find), `:117` (`[].every(...)` is true), `:146-148` (`moveAll` updates the raw `a.tasks` with the service role before throwing on the missing ids). `web/src/app/api/agent/do/route.ts` has no role floor.
- **Exploit:** As a lead of project P (with ≥1 of its tasks among the oldest 400), POST `/api/agent/do` with `{actions:[{kind:'move_tasks', to:P, tasks:[myOldTask, <ids of other circles' tasks beyond the first 400>]}]}`. The other circles' tasks move into P, with no `agent_actions` row and so no undo.
- **Precondition:** more than 400 tasks in the community.
- **Fix:** Refuse any action that names an id `describe`/`blocked` couldn't resolve, and load the referenced tasks by id rather than relying on the board window.
- **Confidence:** medium (depends on how many tasks exist).

### L4. Proposals can change after votes are cast
- **Location:** `supabase/migrations/20261104000000_myconet_core_baseline.sql:1085` (`proposer_update_proposals`); `20261117000100_proposal_status_admin_only.sql` guards only `status`.
- **Exploit:** Once consent votes are in, `supabase.from('proposals').update({ title:'…', description:'something else', closes_at:'2099-01-01', decision_mode:'…' }).eq('id', myProposal)`.
- **Fix:** Freeze the content columns once a vote exists, or keep versions.
- **Confidence:** high.

### L5. Login CSRF through hash tokens
- **Location:** `web/src/app/auth/login/page.tsx:58-73`.
- **What:** The page calls `supabase.auth.setSession()` with whatever tokens the URL hash carries.
- **Exploit:** Send a signed-out victim `https://<portal>/auth/login#access_token=<attacker's>&refresh_token=<attacker's>`. They are now signed in as the attacker, and what they type next (profile, stay request, phone number) lands in the attacker's account.
- **Fix:** Only accept the hash right after a redirect the portal started (check a nonce or a `type=signup|recovery` value), or use `verifyOtp` with a token hash instead.
- **Confidence:** high.

### L6. Companions can read the emails of everyone on the stay
- **Location:** `supabase/migrations/20270104000000_stays.sql:455` (`stay_people` select for `my_stay`); compare `web/src/modules/m20-stays/book/private-server.ts:79-80` ("emails are the booker's to see").
- **Exploit:** A companion who made an account runs `supabase.from('stay_people').select('first_name,last_name,email,age').eq('stay_id', S)`.
- **Fix:** A column grant, or a definer view for non-team readers.
- **Confidence:** high.

### L7. The avatars bucket hosts anything
- **Location:** `supabase/migrations/20261104000000_myconet_core_baseline.sql:1176-1189`: public bucket, no `file_size_limit` or `allowed_mime_types`. `user_profiles.avatar_url` is unconstrained.
- **Exploit:** `supabase.storage.from('avatars').upload(`${uid}/x.html`, new Blob(['<h1>phish</h1>'],{type:'text/html'}))` gives free hosting on the community's Supabase URL. Setting `avatar_url` to an attacker server logs the IP of everyone who views Members.
- **Note:** This isn't XSS in the portal's origin (the file is served from `supabase.co`).
- **Fix:** Image-only MIME types and about 2 MB, as `branding` already has. Restrict `avatar_url` to the bucket's URL.
- **Confidence:** high.

### L8. `admin_notes` are readable by the person they're about
- **Location:** `supabase/migrations/20261104000000_myconet_core_baseline.sql:828` (applications, own row, every column) and `:891` (agreements). Admins write them in `JoinAdminClient.tsx:90` and `AgreementsAdminClient.tsx:74`.
- **Exploit:** `supabase.from('applications').select('admin_notes').eq('user_id', me)`.
- **Fix:** Move the notes to a table only admins can read, or use a column grant.
- **Confidence:** high.

### L9. Shared secrets in query strings, compared with `!==`
- **Location:** `web/src/app/api/fireflies-webhook/route.ts:13`, `fireflies-ingest/route.ts:19`, `meetings/upload/route.ts:47` (the key goes to Fireflies in the URL); `!==` in `meetings/sweep`, `ops/board-review`, `stays/daily`, `stays/payments/incoming`.
- **Exploit:** Anyone who can read Worker logs or `wrangler tail`, or the Fireflies webhook settings, learns `FIREFLIES_WEBHOOK_SECRET` / `PROTOPIA_INGEST_SECRET`. With it they can overwrite any meeting's transcript (`fireflies-webhook` takes `clientReferenceId` = any meeting id) or pull any meeting from the Fireflies account into the portal. A timing attack over the network on `!==` is not practical on Workers. HMAC (`verifyFirefliesSignature`) is done correctly (constant time over the expected length), but has no replay window.
- **Fix:** Move the two routes to the signed V2 webhook, or a header secret. Use a constant-time compare helper everywhere.
- **Confidence:** medium.

---

## Categories checked with nothing found

- **Role escalation through `user_profiles`:** none found. `guard_profile_privileges` (latest: `20261223000000_profiles_awaiting_approval.sql:20-45`) covers `role`, `lead_circles` and `approved` on UPDATE, and forces them on INSERT. `guard_profile_own_choices` covers `show_to_members` and `invited_by`. The other columns (names, links, `user_types`, `city`) aren't privileged. `join_now`, `set_circle_lead`, `decide_circle_join` and `promote_to_member_if_eligible` all check the caller. Agreements and projects can't be self-promoted (`20261117000200`).
- **Applications:** an explorer can *insert* their own application as `accepted` (no restrictive policy on insert), but nothing reads that as a role. It only hides them from the review queue. Not a finding.
- **Bookings and stays:** none found. `bookings_guard` (latest in `20261231000000_admins_approve.sql`), `stays_guard`, `stay_payments_guard`, `stay_events_guard` and the stays RPCs (`stay_confirm`, `stay_decline`, `stay_payment_check`: admin checked inside) hold. `stays_promote`, `stays_profile_by_email` and `stays_forget_due` are service-role only.
- **SECURITY DEFINER exposure:** every `public` definer function either revokes PUBLIC or checks the caller or a secret inside, apart from L1. The `private.*` functions without a revoke (for example `private.ensure_chores_project(p_circle, p_by)`) can't be called through the API, because PostgREST exposes only `public`. Votes are checked by layer (restrictive policies), unique per (proposal, user, layer). Points can only be inserted manually by admins, apart from M1.
- **Private-link token IDOR:** none found. 32 random bytes, stored as SHA-256 (`lib/tokens.ts`). Every route checks `is_booker` where needed. `/account` sets a password only when the auth user's email equals the token person's email and the user is a placeholder or unconfirmed. The token was emailed to that address, so a token holder can't take over someone else's account. The booker's email can't be changed in `update` (`route.ts:28`). Tokens never expire and are never revoked: noted, not a finding.
- **Account enumeration / rate-limit bypass:** none found. `/api/stays/lost-link` answers the same either way. `/api/auth/forgot` relies on Supabase's own enumeration-safe reset and its limits. `x-forwarded-for` is read only when `cf-connecting-ip` is missing, which doesn't happen behind Cloudflare.
- **SSRF:** none found. `/api/site-text` (circle leads and admins) follows redirects by hand, checks each hop with `publicUrl`, has a timeout and a 2 MB cap. Feed sync is admin-only. The Worker has `global_fetch_strictly_public`.
- **XSS:** none found. There's no markdown library. `NotesText.tsx` builds React elements and lets only `http(s)` and `/` links through. All `dangerouslySetInnerHTML` (semgrep's hit and `CircleSeal`, `v4/index.tsx`, `layout.tsx`) render static constants. Email HTML is escaped (`messages.ts:115`, `notes-email.ts:53`). SMTP headers strip CR/LF and use RFC 2047 encoding (`smtp.ts:33-35,107-110`), and recipients are validated (`:122`). React 19 blocks `javascript:` hrefs.
- **CSRF on cookie POSTs:** none found. `@supabase/ssr` cookies are `SameSite=Lax`, so cross-site POSTs carry no session. The private-link routes use the token in the path, not cookies. The cookies are `httpOnly:false`, which raises the impact of any script injection (H3).
- **CORS:** none found. No route sets `Access-Control-*` headers.
- **Second-brain tiering (`assistant/lib/brain.ts`):** none found. Notes are filtered per viewer before they reach the model, and front matter is parsed only from the top of the file. Meeting titles are JSON-escaped into the front matter (`second-brain.ts:58`), so a title can't inject `visibility:`. Prompt injection into Ask or Do can't go beyond the requester's rights, because Do checks every action again server-side (`do/route.ts`), with the exception of L3. One small leak: `do-context.ts:39-44` gives the model the *title* of any meeting id in `context.path`, including circle-only ones.
- **Middleware bypass (Next 16.2.6):** low impact. `web/middleware.ts` guards only `/profile*` and `/onboarding*`, and both read with the user's session, so a bypass shows an empty page.

## Tool triage

**semgrep** (`--config auto`, 114 rules, 1 result)
- `react-dangerouslysetinnerhtml` at `web/src/core/components/v4/lucide-compat.tsx:37`: **false positive**. `ICONS[name]` is a constant SVG map, and `name` comes from code, not data.

**npm audit, as it bears on security here**
- `pdfjs-dist` 5.7.284, GHSA-hq66-cqwq-w95j: **real**. This is H3.
- `next` 16.2.6: the critical image-optimizer RCEs (AVIF/SVG, GHSA-2xp9/-2464) are **probably not reachable**. OpenNext routes `/_next/image` to the Cloudflare `IMAGES` binding (`web/scripts/instance.mjs:84`), not Next's sharp path, and there are no `next/image`, `next/og`, server actions or `'use cache'` in `src`. The middleware/proxy bypass (Turbopack + single locale) has low impact (see above). Still bump to ≥ 16.4.6: whether these are reachable rests on how OpenNext behaves, which I didn't test.
- `@opennextjs/cloudflare` ≤1.20.18 ("cache interception can bypass middleware for encoded paths"): low here, for the same reason as the middleware bypass.
- `form-data` (CRLF in multipart names), `undici`, `ws`, `miniflare`, `wrangler`, `proxy-addr`, `body-parser`, `qs`: dev or deploy tooling, or not in the Worker bundle. **Noise** for runtime security.
- `postcss`, `brace-expansion`, `js-yaml`, `browserslist`, `glob`, `minimatch`, `zod`, `nanoid`, `source-map-js`, `sharp`, `esbuild`, `@babel/core`: build time only. **Noise**.

**gitleaks:** the 5 hits are Supabase anon JWTs, public by design. **False positives**, agreeing with `STACK.md`.

## Questions (couldn't show a failure, worth a look)

1. Does Protopia's Fireflies filter ever forward meetings that aren't community meetings? H2's impact depends on it. Querying `select count(*) from meeting_transcripts where source='fireflies_direct' and needs_review` against the live database would settle it.
2. Is `STAYS_SMTP_PASSWORD` set live, and what is Gmail's daily cap for that account? (M2.)
3. Which mechanism does GHSA-hq66-cqwq-w95j use, and is it reached by `getTextContent`/`getOperatorList` (text and image extraction only, no canvas rendering)? (H3.)
4. `public.handle_new_user()` has no `search_path` in its header (`baseline:599`). Every table reference in it is schema-qualified and EXECUTE is revoked (`20261104000600_function_hardening.sql:14`), so I couldn't build an exploit. Adding `set search_path = ''` would match the rest.
5. Votes are accepted on proposals that are closed or past `closes_at` (the insert and update policies don't check `proposals.status`). Does the tally in `GovernanceClient` ignore late votes?
6. A subcircle (team) lead can add any account to their team (`org_unit_members` "editors add members"), and that makes the account `in_circle()` for the parent circle. In a circle with the `kitchen` duty, that means reading every `user_food` row (diet and allergies). Is a team lead trusted with that?
7. Is open self-signup intended, given "invite only"? Supabase Auth → Settings can turn signups off. The portal could then create accounts only from invite links, through the server.
