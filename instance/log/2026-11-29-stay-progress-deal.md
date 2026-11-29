# 2026-11-29 — Your stay: full progress bar on site, the team's deal instead of the estimate (PR #294, live)

Who: Claude, for Sonia (asked through the Recent sessions review: "Progress bar + your deal"). Code only; no migration. Merged as 2ef4f793; it went live with the core v4.155.2 release (live commit 1022116c, which contains it).

- On site, all five bars of the private page are filled (one was left empty for "You're here").
- A stay with the team's deal written (`deal_note`) and no total shows **Your deal** in full and "agreed with the team",
  instead of "About $… · an estimate" (Sonia's own stay showed the room's list price for a full work exchange).
- The "still to pay" note now asks for the full name in the payment's reference, as Finish booking does (pay-by-name,
  #282), now that #278 (extra charges) has merged.
- Screenshots: the made-up test stay PROTO-5656, switched to On site with a deal for a few minutes, then put back
  (stage, total, hours, no deal; the two stage lines it added to its log removed; only its updated time moved).
- Deploy: my own protopia-deploy runs were refused ("Another next build process is already running"): another session's deploy, then its `npm run ship -- --community` release, were building from the same checkout. I waited for the release instead of deploying beside it; it deployed main with #294 in it. Live check: `/api/version` 1022116c, the new styles served, a stay page loads.
- Sonia: open Your stay from the portal to see the full bar and Your deal.
