# 2026-11-28 — Meetings: add a transcript; only the server adds meetings (core PR #191, open)
- From the code review (report only, not committed: `docs/review/` in the review worktree). Its top finding: any
  signed-in account, explorers too, could insert a `meeting_transcripts` row already marked ready, and the 2-minute sweep
  ran the agent on it with the service role (draft tasks, a second-brain note, an email to the leads).
- Sonia: "anybody that has access to the meetings module should be able to add a meeting - yes" and "add an option to
  add ready transcripts - not only audio - which wouldnt go to fireflies - it would go to meetings log right away".
- Sent to core: https://github.com/regen-Tribe/myconet/pull/191 (minor, note `changes/meetings-add-transcript.md`).
  Migration `20270113000000_meetings_added_by_server.sql` drops the insert policy. New `/api/meetings/transcript`.
  Add a meeting: "A recording | A transcript".
- Checked: lint, type check and icon check on core v4.153.0; `supabase/tests/meetings-boundary.sql` on a local Postgres,
  8 of 8 (3 fail without the migration); migration numbers clear of Protopia's 20270104–20270112. Screenshots at
  1280 and 375 px from a temporary local preview route (not committed), with made-up names.
- **Not live.** Waiting on: shipping #191 (`npm run ship -- 191`), then applying the migration to Protopia's database
  (Sonia's OK), then deploy. Until then the hole stays open on the live portal.
- Sent from a branch on core `main`, not this repo: `npm run upstream` here would have sent all ~230 drifted core files.
