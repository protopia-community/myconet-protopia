# 2026-11-28 — Stays, step 7: the Wise payments reader (PR on top of #230, not merged, not deployed)
- `web/src/modules/m20-stays/payments-reader/wise-reader.gs` (Google Apps Script, hourly, in a payments-only Gmail
  account) posts Wise's "you received" facts to `/api/stays/payments/incoming` (secret `STAYS_PAYMENTS_SECRET`).
  Matched by reference (PROTO-nnnn) → a stay_payments row, source `wise-email`, never checked; unmatched → "Money
  with no stay found" on Admin › Stays › Today and in the morning summary. Setup steps: the README beside the script.
- Core migration `20270106000000_stays_incoming_payments.sql` (not applied). Boundary check 107 pass, 0 fail.
- Not done: tried against a real Wise email (needs one in the payments mailbox: run `testParse`).
