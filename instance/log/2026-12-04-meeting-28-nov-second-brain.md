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

## Later the same morning: back under Community management (Sonia: "Yes, set it back")

- On the meeting page, signed in as Sonia: circle **Community management** → Save (07:24 UTC; `circle_source` is now
  `person`, so later reruns keep it), then **Look for new tasks again** so the note is written with that circle.
- The rerun renamed it once more, to **"Community management: handover, Kanban and operations"**. The note moved:
  `community coordination operations/meetings/2026-11-28 Community management handover, Kanban and operations.md`
  (6d33c244) and its transcript beside it (ff0b59d2). The assistant removed the "Community coherence check…" copies
  (a9a22bf7, d5de354e). Front matter: `circle: community-management`,
  `circles: [community-management, incubator, farming, hospitality, vision-circle]`, `visibility: members`. No error.
- Community management's circle README in the second brain now links the meeting (885e7da8).
- **It added 2 draft tasks** (13 now): "Confirm San José accommodation and Monday departure arrangements" (hospitality,
  due 30 Nov, already past) and "Add the purpose, mission, and vision source document to the task notes" (Vision /
  Strategy). Both are drafts for a lead to confirm or remove; nothing was deleted.
