# 2026-11-29 — Finish booking re-tested on live with the new second-brain token (for Sonia)

Sonia: "Re-test Finish booking" (after the second-brain token was replaced). Test stay only: PROTO-5656, TEST Guest One,
whose only email is Sonia's. No code, no migration, no deploy.

- Opened the guest's private link on live (a temporary link added for the test, removed after), went through Finish
  booking: Check your answers → Your stay → How we live here → Your stay agreement → "I agree" → Payment. Stopped before
  "I paid".
- **Both agreements load live from the second brain**, not the fallback: Community Agreements **version 0.5** (values and
  all 16 sections), stay agreement **version 0.2** (its sections, the stay's summary filled in).
- **The agreement was recorded with its real versions**: `agreements_version` = "community 0.5 · stay 0.2", and the stay's
  log said "Agreed to the values, the Community Agreements and the stay agreement (community 0.5 · stay 0.2)". Not "draft".
- **The saved copy is filled** (`stay_agreement_copies`): both notes, versions 0.2 and 0.5, saved 29 Nov 04:30 UTC on the
  first good read after the deploy; no failure recorded (`failing_since`, `last_error` and `alerted_at` empty), so no
  "can't read" email has gone to the team. The test didn't re-save them: a copy is only written when the text changes.
- Cleaned up: the stay put back as it was before the test (answers, no agreement, the "agreed" log line removed, the
  temporary link deleted). It's still Confirmed, ready for the next test.
- Both notes still say `status: draft`, so guests see a "Draft" label next to each version until the notes drop it.
