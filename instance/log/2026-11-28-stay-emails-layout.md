# 2026-11-28 — Stay emails: one layout with a summary of the stay (PR open, not merged)
- Every stay email gets the shared layout (summary card, one button, what happens next, plain-text part); subjects
  carry place, dates and reference; new guest emails "Almost booked" and "Your stay is cancelled".
- No migration, no new secret. Not sent to a real inbox: rendered locally with a made-up guest (Maya Rivers);
  screenshots in `design/screenshots/stay-emails-2026-11-28/`.
- Waiting on: Sonia to look at it; the coordinator takes it live. Ships after #256 (both edit `lib/messages.ts`):
  whichever goes second merges main.
