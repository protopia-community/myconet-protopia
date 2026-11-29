# 2026-11-29 — Sonia's second test account reset again, with its test stay (for Sonia)

Data only, by hand in the database (Supabase Management API). No code, no migration, no deploy.

- After this morning's reset (`2026-11-29-test-account-reset-for-journey.md`), a `/book` request at 05:10 UTC made
  the regentribe account again: role Explorer, email never confirmed, never signed in, and test stay **PROTO-1154**
  (1–31 Dec, stage New, no bed, nothing agreed or paid).
- Sonia asked to refresh it and chose to delete both, for a clean start as a brand-new visitor.
- Dry run in a rolled-back transaction first, then applied: the stay (its 5 log events and 1 person row went with it,
  no payments) and the account (its profile went with it).
- Checked afterwards: no account, profile, stay or stay person left for that address; the username is free again.
- Same as before: `stays.wise.details` and `meetLink` are still empty, so an admin pastes a Wise payment link on the
  stay before the guest reaches payment.
