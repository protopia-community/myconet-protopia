# 2026-11-29 — Your stay: full progress bar on site, the team's deal instead of the estimate (PR #294, open, not merged)

Who: Claude, for Sonia (asked through the Recent sessions review: "Progress bar + your deal"). Code only; no migration.

- On site, all five bars of the private page are filled (one was left empty for "You're here").
- A stay with the team's deal written (`deal_note`) and no total shows **Your deal** in full and "agreed with the team",
  instead of "About $… · an estimate" (Sonia's own stay showed the room's list price for a full work exchange).
- The "still to pay" note now asks for the full name in the payment's reference, as Finish booking does (pay-by-name,
  #282), now that #278 (extra charges) has merged.
- Screenshots: the made-up test stay PROTO-5656, switched to On site with a deal for a few minutes, then put back
  (stage, total, hours, no deal; the two stage lines it added to its log removed; only its updated time moved).
- Waiting on Sonia: look at the PR, then merge and deploy.
