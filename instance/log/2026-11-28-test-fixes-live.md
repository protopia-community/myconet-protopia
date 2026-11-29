# 2026-11-28 — Whole-journey test fixes live: #264, #265, #266, #267 (coordinator, for Sonia)

- Sonia: "Yes, ship them". The four were merged together onto main (55288da2); the only conflicts were in
  `instance/LOCAL-CHANGES.md`, and all four entries were kept. Lint (0 errors) and `tsc` passed. Pushed to main, GitHub
  marked all four merged, and one deploy via `protopia-deploy` went out (Worker version 65de6404). No migrations, no new secrets.
  - #264: stay emails without the spam signals (hidden preview line, images on another host, extra footer link).
    Not yet tried with a real send.
  - #265: the stay page shows errors by their button, warns before Confirm, and re-reads the stay after each action.
  - #266: Finish booking logs why the agreements didn't load; "Check your answers" has labels.
  - #267: the guest's private page uses the summary-card look in every state.
- Live check on test stay PROTO-3910 with `wrangler tail`:
  - the confirmed page shows the new look;
  - Finish booking loads the Community Agreements (v0.5) and the stay agreement (v0.2), and no read error was logged.
  Finding #4 from round 1 is gone. Likely cause: the old code kept a failed read for 5 minutes, which #266 removed.
  The stay agreement's Part 1 shows on the "Your stay" step by design.
- Phone check at 375px (Sonia: "make sure we mobile optimized"): nothing overflows sideways on the private page,
  Finish booking or the team's stay page. Small fixes went to the sessions; they come back as PRs, not shipped:
  - wizard session: values in one column on phones; the flag picker in "Check your answers";
  - tiers session: no nested scroll in the Log; space so the AI button doesn't cover values; a "Stayed before" row.
- Still open: "I paid" → Checked → "You're coming!" (waiting for Sonia's OK, since "I paid" emails the whole team).
  Then cancel PROTO-3910 to free Female dorm bed 3 (held until 1 Dec).
