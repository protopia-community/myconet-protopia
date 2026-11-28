---
bump: minor
title: Add a meeting from a transcript you already have
public:
  - Meetings › Add meeting now takes a recording or a transcript. Paste the transcript (or load a text file) and the meeting is in Meetings straight away; the assistant drafts its tasks within a couple of minutes, with no transcription step.
  - Meetings can only be added through the portal's own Add meeting page and the Fireflies connection.
---
Sonia, 28 Nov, after the code review: "anybody that has access to the meetings module should be able to add a meeting"
and "we should add an option to add ready transcripts - not only audio - which wouldn't go to fireflies - it would go to
meetings log right away".
- **The hole** (review `docs/review/SUMMARY.md` row 1): `meeting_transcripts_insert` let any signed-in account
  (explorers too) insert a row with any fields: `status 'done'`, a circle, a made-up transcript. The sweep then ran the
  agent on it with the service role: draft tasks on the board, a second-brain note, an email to the leads. Nothing in
  the app inserted that way (every meeting comes through a server route), so migration
  `supabase/migrations/20270113000000_meetings_added_by_server.sql` drops the policy. Proven on a local Postgres:
  `supabase/tests/meetings-boundary.sql`, 8 checks (visitor, explorer, member and admin can't insert; the server adds a
  recording and a transcript; members read them, explorers don't). Without the migration, 3 of them fail.
- **Who may add**: the same people who see Meetings (joining members and above), now in one place for both ways
  (`m18-meetings/lib/new-meeting.ts › meetingAdder, meetingFields`); `/api/meetings/upload` uses it too.
- **A transcript** (`/api/meetings/transcript`): title, who was there, an optional day (kept at noon UTC, so it's the
  same day in every time zone), circle and Circle only like a recording, and the text (50 to 400,000 characters).
  Saved as `status: done`, `source: app_transcript`; the sweep runs the pipeline on it within 2 minutes.
- **The page** (`UploadForm.tsx`, "Add a meeting"): "A recording" | "A transcript" at the top; the transcript has a box
  to paste into and a file picker (.txt, .md, .vtt, .srt, read in the browser, 5 MB at most); after adding, it opens the
  meeting. The Meetings list's button is **Add meeting**.
- Migration: `20270113000000_meetings_added_by_server.sql` (drops one policy; safe to re-run).
