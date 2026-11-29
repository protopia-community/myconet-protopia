# 2026-11-29 — #293 live: stay emails and screens agree at each step (coordinator, for Sonia)

- Sonia: "Yes, ship #293". Merged onto a ship branch from main (v4.158.0 era) with no conflicts, pushed to main
  (2ea0ad4b), GitHub marked it merged. Lint 0 errors, `tsc` clean. Deployed via `protopia-deploy` (Worker version
  2e23d5c2); `/api/version` reports v4.159.0 at 2ea0ad4b. No migration, no secret.
- What: every stay email read against the wizard, the private page and Finish booking; the private-link email says why
  to open it (choose a password, #289, already live), a footer with a real way back, the arrival promise is now a team
  next action, the payment reference uses the full name (decision #130), two team-email wordings.
- Its session had been refused the merge by its own permissions, so the coordinator shipped it.
- Live check: `/book` 200. Not walked through with a real email send.
- Still red: "drift" (Stays is core since v4.155.0; this is a core exception until it goes upstream).
- Next: #306 ("Your account" step, built on #293) waits for Sonia's look; #297 and #299 were queued after #293.
