# Protopia: local changes

Changes made only for Protopia, not sent to MyCoNet core. One entry per change, newest first.
Mark an edit to a file outside `instance/` as **core exception**: the Core drift check fails until
it's moved into core or undone. Core releases and deploys stay in `instance/log.md`.

<!-- ## YYYY-MM-DD — Short title (who)
- What: …
- Why only here: …
- Files: `instance/…`
- Core later? yes / no / maybe -->

## 2026-11-17 — Meetings: action items → board, notes email (Sonia) — **core exception**
- What: every meeting page shows the summary and action items; circle/project leads and admins add items
  to the Operations board (one click or all, can't add twice) and set the meeting's circle. The notes are
  emailed (from Protopia's Gmail over SMTP; no own domain yet) to Oscar, Sonia, Alban + the circle's leads + online attendees: automatically for
  app uploads, after review + Send for direct Fireflies recordings.
- Why only here (for now): Sonia wants it in use at Protopia first; it's written for core (off unless
  `meetings.notesEmail` is set) and goes upstream with Oscar's approval.
- Files (core): `supabase/migrations/20261123000000_meeting_actions_and_notes_email.sql`,
  `web/scripts/instance.mjs`, `web/src/modules/m18-meetings/**`, `web/src/app/meetings/[id]/page.tsx`,
  `web/src/app/api/meetings/**`, `web/src/app/api/fireflies-webhook/route.ts`,
  `web/src/app/api/fireflies-ingest/route.ts`. Instance: `instance/config.jsonc` (`meetings.notesEmail`).
- New secret: `MEETINGS_SMTP_PASSWORD` (a Gmail app password for protopiaregenhood@gmail.com; not set yet).
- Core later? yes, with Oscar's OK (`npm run upstream`); the Core drift check fails until then.

_Before this: as of 2026-11-16 everything outside `instance/` matched core v4.18.1._
