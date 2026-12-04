# 2026-12-04 — The 28 Nov meeting is in the second brain (Claude, for Sonia)

The meeting of 28 Nov (`meeting_transcripts` 6cda3de2…, the circle-manual structure) was processed that day, but its
second-brain write failed: GitHub answered 403 "account suspended" while the token's account was briefly suspended. The
sweep gave up after 3 tries (`sweep_attempts` 3), so `notes_path` stayed empty.

- **Other meetings:** none. It was the only meeting with a second-brain error, and the only processed meeting without
  a `notes_path`.
- **How:** the app's own retry. On the meeting page, signed in as Sonia (admin), **Look for new tasks again**
  (`POST /api/meetings/[id]` `action: process`), 07:18 UTC. There is no second-brain-only retry: the button reruns
  the whole pipeline. Nothing written by hand.
- **Result:** in protopia-second-brain, `community coordination operations/meetings/2026-11-28 Community coherence check
  and task-board review.md` (commit fc3d3fe8) and its transcript in `transcripts/` beside it (ba899c76), both by "MyCoNet
  agent". Front matter checked: `circle: community`, `circles: [community-management, incubator, farming, hospitality]`,
  `visibility: members`, `source: myconet-meeting` (transcript: `myconet-meeting-transcript`), a link to the meeting.
  `notes_path`, `notes_url` and `notes_version` 2 are set; `processing_error` is empty.
- **What the rerun also changed** (logged in `agent_actions`, both open to the assistant because it, not a person,
  had chosen them):
  - the meeting's name: "Kanban board review and circle task ownership" → "Community coherence check and task-board
    review" (the 4th name the assistant has given it; the first was "Nov 28, 11:38 AM");
  - its circle: community-management → none (community-wide). So it no longer appears in community-management's circle
    space in the second brain. **To put it back:** a lead chooses Community management on the meeting page. That
    becomes a person's choice, which a later rerun keeps, and the note is rewritten with that circle.
  - No new tasks (still the same 11 drafts) and no email (the notes email is off: no SMTP secret).
- The second-brain token works again (a board-status write had already succeeded at 01:25 UTC today).
