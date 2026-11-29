# 2026-11-29 — Bookings: work-trade, Arriving & leaving, rows with what the day needs (PR #273, not merged)
- From Sonia's review of Admin › Bookings: "we still say contributions instead of work-trade"; "arrivals for both
  arrivals and departures is confusing"; "is diet here the most valuable information?"
- Now: **Work-trade** wherever a guest's hours are named (LEXICON and decision #125 first); **Arriving & leaving**, a row
  per stay: date and arrival time, room, nights, still to pay, WhatsApp, Next guest the same day / Free after; diet only
  when given. Old addresses keep working.
- Data gap: no arrival time is saved anywhere yet (`stay_contacts.arrival` is empty for every row; nothing asks for it),
  so the time shows only once something fills `arrival.time`.
- Checked locally with fake data on a temporary page (removed) at 375 and 1280; screenshots on branch
  `pr-shots/bookings-work-trade`. No migration, no secret. Not merged, not deployed.
