# 2026-11-28 — Finish booking: a saved copy of the agreements (PR open, not merged)

- Why: live tonight GitHub said 404 for both agreements notes. The Worker's `SECOND_BRAIN_GITHUB_TOKEN` most likely
  lost access when Oscar left the org; Sonia is making a new one. With no fallback, Finish booking skipped the stay
  agreement step and the guest's agreement was saved as "draft".
- What: a saved copy of each note (new table `stay_agreement_copies`), used when the live read fails, and one email
  a day per note to the team. See `changes/agreements-saved-copy.md`.
- **Migration to apply before deploying:** `20270116000000_stays_agreement_copies.sql` (core). Checked against the live
  database read-only: newest applied is `20270115000000 task_tags`, no clash, the table isn't there yet. Proven on a
  local Postgres (`supabase/tests/agreement-copies-boundary.sql`, 10/10).
- The copy fills itself on the first good read, so the new token has to work once before the fallback holds anything.
- No secret, no deploy.
