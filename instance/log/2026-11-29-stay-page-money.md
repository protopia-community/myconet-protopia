# 2026-11-29 — Stay page and money: Booked before, one breakdown, real actions (PR open, not merged)

Who: Claude, for Sonia (the booking and CRM QA pass). Nothing applied, merged or deployed yet: waiting for Sonia.

- **Booked before**: `stays.booked_before` (core migration `20270119000000`, not applied) and Protopia's
  `20270119900000` (not applied). Dry run on the live database inside a rolled-back transaction: marks 11 stays (9 Fully
  paid, 2 already Ready to arrive: the daily job moved them today, so they're found by the import's own log line),
  writes 11 log lines, drops the import's deal note on those 11, touches no room booking.
- The stay page: one money breakdown (`lib/money.ts`), money set without approving again, Copy their private link,
  only real actions in More, the cancelled state, clashes that skip a shared room (`lib/clash.ts`), team email subjects.
- Tested: lint, `npx tsc --noEmit`, icon-check; boundary tests stays 118/0, tiers 81/0 (one test updated for the
  import's new deal-note rule); the money and link routes on the test stay PROTO-5656 (a log line each, no link in the
  log); screenshots at 1280 and 375 from made-up stays (`design/screenshots/stay-page-money-2026-11-29/`).
- Speed: the stay read (`/api/stays/admin/<id>`) on dev against the live database, 2.3 s → 1.1 s. Emails were already
  sent after the response. Production not measured: needs a signed-in check after the deploy.
- Open for Sonia: whether the 7 stays imported as On site (money also in the sheet) should be Booked before too.
