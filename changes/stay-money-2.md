---
bump: minor
title: "Stays: work-trade under 20 hours takes $150 off a month for every 5 hours"
public:
  - Work-trade under 20 hours a week now lowers the price - $150 off a month for every 5 hours a week (10 hours - $300, 15 hours - $450), pro rata for shorter stays. The booking, your stay page and the team's screens all show it.
  - A total the team sets says "incl. 13% VAT".
  - A cancelled stay with nothing paid says so once.
  - The stay page fits a 1024-wide screen, phone numbers are grouped (+506 6000 1234), and "Own job or projects" matches the booking question.
---
Sonia, 29 Nov (decision #146).
- **The rule** (`lib/work-trade.ts › hoursOff`, inside `stayPrice`): under `stays.food.fromHours` (20), every full
  `food.everyHours` (5) hours a week take `food.offPerMonth` (150) off the price a month, pro rata by nights (30 a month),
  never below zero; from 20 hours the dorm-bed rule (#128). Off by default (both 0). `StayPrice.hoursOff` says how much,
  for how many hours; the wizard (hours step and Check and send), the private page, the stay page (Work-trade, the
  estimate and "Use $X"), People (the About tooltip, the side panel) and the emails' total use it.
  `web/scripts/instance.mjs` passes the two new keys into `NEXT_PUBLIC_STAY_REQUESTS` (it kept only known keys).
- **Migration `20270121000000_stays_booked_before_on_site.sql`**: `private.stay_from_booking` marks a stay it brings in
  while the guest is here Booked before too, and writes no deal note for any import.
- The stay page: a total the team types is labelled and shown "incl. 13% VAT"; a cancelled stay with no payment has no
  empty Payments card (Deal and payment says "nothing was paid" once). The README says "still to pay" (not "to collect").
- The stay page at 1024 wide: Deal and payment's labels stop at 42% and wrap, amounts never break (they broke one digit
  per line), inputs may shrink. Phone numbers grouped as the booking form does (`book/PhoneField.tsx › showPhone`) on
  the stay page, the side panel and People's grid (the export keeps the plain number). "Daily work for their own
  projects" is "Own job or projects", like the booking's question.
