# M18 — Meetings (optional)

Built by Sonia for Protopia (Nov 16). Meeting recordings are transcribed and summarised by
[Fireflies.ai](https://fireflies.ai); the notes (summary, action items by person, transcript) show at
`/meetings`. **Off unless the community turns it on** in `instance/config.jsonc`: `"modules": ["meetings"]`.

## Two ways in

1. **Upload** (`/meetings/upload`, joining members and above): the browser puts the audio in the private
   `meeting-audio` bucket under the person's id → `/api/meetings/upload` records the meeting
   (`status: processing`) and sends Fireflies a 2-hour signed link → Fireflies calls
   `/api/fireflies-webhook?key=FIREFLIES_WEBHOOK_SECRET` when done → the row gets the summary,
   action items and transcript (`status: done`, or `error`).
2. **Recorded in Fireflies directly**: Fireflies' webhook calls
   `/api/fireflies-ingest?key=PROTOPIA_INGEST_SECRET` → a new row with `source: fireflies_direct`,
   `needs_review: true` (skipped if that Fireflies id is already in).

## Meeting page: summary, action items → board

Every meeting page shows the summary and the action items, grouped by person as Fireflies gives them.
Circle leads, project leads and admins (`canManageMeetingActions` = `isOpsAdmin`) get:

- **Add to board** per item and **Add all**: a task (`deliverables` row, Backlog) in the project they pick,
  preselected to one in the meeting's circle. Title = the item; assignee prefilled when the Fireflies
  name matches a member (full name, username, or a unique first name), changeable per person.
  `/api/meetings/[id]/actions` claims the item in `meeting_action_links` first (one row per meeting +
  item index), so it can't be added twice; the task is written as the person, so the board's
  `can_manage_project` rule still applies. Deleting the task frees the item.
- **Circle** picker (`PATCH /api/meetings/[id]`): setting it marks a direct recording as reviewed.
- **Email the notes** (`/api/meetings/[id]/send`, needs the circle set).

## Notes email

Off unless the community sets `meetings.notesEmail` in `instance/config.jsonc` (`from`, `smtpHost`,
`smtpPort` 465/587, `alwaysTo` portal usernames) **and** the `MEETINGS_SMTP_PASSWORD` secret exists.
Sent over SMTP from the Worker (`lib/smtp.ts`, on `cloudflare:sockets`; the login is the `from`
address), so a Gmail account with an app password works with no own domain. It only runs on
Cloudflare: under `next dev` sending reports an error; try it with `npm run preview:cf`. One email per person
(summary, action items, link to the meeting page), to:

- the `alwaysTo` usernames (emails looked up at send time, none kept in the repo);
- the circle leads of the meeting's circle (`user_profiles.lead_circles`, role circle lead);
- online meetings only: everyone who joined (`meeting_attendees` emails from Fireflies, kept
  server-only in `meeting_attendee_emails`). In-person recordings and uploads have none.

**When:** app uploads (they carry a circle from the upload form) send automatically once the notes are
ready (`/api/fireflies-webhook`, at most once). Direct Fireflies recordings never send by themselves:
someone sets the circle and clicks Send, so a meeting that isn't this community's never reaches its guests.

## Secrets (Cloudflare, `npx wrangler secret put …`)

`FIREFLIES_API_KEY`, `FIREFLIES_WEBHOOK_SECRET`, `PROTOPIA_INGEST_SECRET` (the ingest key; the name is
historical), `SUPABASE_SERVICE_ROLE_KEY` (the webhooks write with it: `core/lib/supabase/service.ts`),
`MEETINGS_SMTP_PASSWORD` (notes email, e.g. a Gmail app password; optional).

## Files

| File | Purpose |
|------|---------|
| `MeetingsList.tsx`, `MeetingDetail.tsx`, `UploadForm.tsx` | The three pages' UI |
| `lib/fireflies.ts` | Fireflies GraphQL: `uploadAudio`, `fetchTranscript`, transcript text, action-item parsing |
| `ActionItemsBoard.tsx`, `MeetingReviewBar.tsx` | Action items → board; circle + send controls |
| `lib/notes-email.ts`, `lib/smtp.ts` | Recipients, email body; a small SMTP client for the Worker |
| `lib/access.ts` | Pages: module on + joining or above; who manages meeting actions |
| `app/meetings/**`, `app/api/meetings/upload`, `app/api/meetings/[id]/**`, `app/api/fireflies-webhook`, `app/api/fireflies-ingest` | Routes |

## Database

Migration `supabase/migrations/20261121000000_meetings.sql`: `meeting_transcripts` (read: joining members
and above; writes through the server routes) and the private `meeting-audio` bucket (each person's own folder).

Migration `supabase/migrations/20261123000000_meeting_actions_and_notes_email.sql`: `meeting_action_links`
(item → task), `meeting_attendee_emails` (server only), and `notes_emailed_at` / `notes_email_count` /
`notes_email_error` on `meeting_transcripts`.
