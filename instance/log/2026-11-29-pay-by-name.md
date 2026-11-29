# 2026-11-29 — Pay with your name in the reference (PR open, not merged)

- Sonia asked why the stay's PROTO- code, not the guest's name, finds a payment ("we have maybe 20 people a month… let's
  make it accessible"). Finish booking now asks for the full name in Wise's reference, and the payments reader matches
  a payment with no code by name and amount (`changes/pay-by-name.md`). Core exception behind `"stays"`; no migration.
- Checked: lint and type check clean; the name matcher on made-up names (11 of 11). Not tried live: the payments reader
  itself isn't running yet (section 7 of the handoff note: mailbox script, `STAYS_PAYMENTS_SECRET`, Alban's filter).
- Left alone: the private page's "Use the reference PROTO-…" line in `book/StayStatus.tsx`, because
  `claude/stay-extra-charges` changes that line; switch it to "write your full name" after that merges.
- Waiting on: Sonia to merge and deploy.
