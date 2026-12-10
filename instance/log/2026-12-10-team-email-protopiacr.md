# 2026-12-10 — The team's booking emails go to protopiacr@gmail.com too (deployed, b484d953, version e40b8e72)

- **Why:** Sonia asked whether sign-up and booking notifications reach protopiacr@gmail.com, so the team stays updated.
  They didn't: every team email went only to protopiaregenhood@gmail.com (her choice of 28 Nov).
- **`instance/config.jsonc` › `stays.teamEmail`** is now a list: `protopiaregenhood@gmail.com` and `protopiacr@gmail.com`
  (→ `STAYS_TEAM_EMAIL`, comma-separated). Both get every team email: a new request or apprentice application,
  "I paid", Wise received, changes or other dates wanted, a cancellation, a hold that ran out, the morning summary.
  Each address gets its own copy; a team email still skips any address on that stay.
- **Not covered:** new account sign-ups (Sign up / Join) email nobody; they only show in the portal. Adding that is a
  core change, not done.
