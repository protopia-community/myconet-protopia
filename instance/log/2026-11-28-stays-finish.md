# 2026-11-28 — Stays, part 4: Finish booking (PR on top of parts 1–3, not merged, not deployed)
- "Coming to Protopia" step 6, on the private link after an admin's yes: check your answers (and "Create your
  Protopia Portal account?"), your room, your volunteer hours, our agreements (the values + the agreements' link, one
  "I agree", version kept), payment (deposit $500 or 50% or the whole stay, the reference, one "Pay with Wise" button
  to the link the admin made for the stay, else the account details with copy buttons), "I paid" with an optional
  screenshot, "Almost booked!", and "You're coming!" once an admin has
  checked the payment (with "Pay the rest" while a balance is due).
- Core migration `20270105000000_stays_members.sql` (not applied anywhere): a checked deposit makes members of those
  on the stay with an account; a guest who makes one later is promoted then. And `20270105000100_stays_daily.sql`
  (the daily clean-up, server only). Boundary check: 96 pass, 0 fail.
- `/api/stays/daily` with `STAYS_DAILY_SECRET`: hold reminders and holds running out, the balance reminder, Arriving
  and Left by the calendar, forgetting what's due, the morning summary. Nothing calls it yet.
- Every screen checked at 375 × 667 with a made-up stay; the routes not run against a database.
- **Before the switch goes on, for Sonia:** Wise account details (`stays.wise.details`; admins paste a Wise link per
  stay anyway), the agreements' link and version (`stays.agreements`, the Notion draft once shared), Turnstile,
  `STAYS_SMTP_PASSWORD`, `STAYS_DAILY_SECRET` and what calls the daily jobs.
