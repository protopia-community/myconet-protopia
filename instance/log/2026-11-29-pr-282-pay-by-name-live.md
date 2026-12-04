# 2026-11-29 — #282 live: pay with your name in the reference (Claude, for Sonia)

- Merged PR #282 (merge commit `680362e0`), deployed with `protopia-deploy` from up-to-date main: Worker version
  `059841ab`, live runs v4.154.0 at `680362e0` (checked). The deploy also carried #283 (merged just before).
- What's live: Finish booking asks for the full name in Wise's reference (Copy gives `PROTO-4821 Maya Rivers`); the
  payments reader matches a payment with no code by name and amount; the team's email says when. Decision #130.
- Checked: `/book` answers 200. Not tried on a real payment: the payments reader isn't running yet (handoff note,
  section 7). The private page's "Use the reference PROTO-…" line still waits for `claude/stay-extra-charges`.
- Drift check red as on every Stays PR; sending Stays to core runs in its own session.
