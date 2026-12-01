# 2026-12-01 — Pay with Wise fills in the amount (PR open, not merged)
- Sonia asked for Alban's Wise link (wise.com/pay/me/albang80) to carry each booking's amount. `stays.wise.payMe` is now
  `"albang80"` in `instance/config.jsonc`; Finish booking builds `?amount=&currency=&description=` per payment
  (`m20-stays/lib/wise-link.ts`). An admin's pasted Wise link still wins. No migration, no new secret.
- Gotcha: Wise documents the amount only for business links. For a personal Wisetag it was read from Wise's page code,
  not tried in a browser: open `https://wise.com/pay/me/albang80?amount=1&currency=USD&description=TEST` once and check it
  shows $1 and TEST (stop before paying). The currency must be one Alban's Wise account receives, or the amount stays open.
- Open: the whole stay journey end to end is still untested (handoff note, section 7). Waiting on Sonia to check the
  link, then merge and deploy.
