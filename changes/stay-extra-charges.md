---
bump: minor
title: "Stays: extra charges for food, laundry and more, counted in what's still to pay"
public:
  - A stay's Deal and payment has Extra charges - food, laundry or other, each with an amount and a note - counted in Still to pay.
  - Food is one tap at the community's rate - a day, a week or the whole stay.
  - The guest's private page counts them in Pay the rest and says what they're for.
---
Sonia: "we need a way to track food payments if they are not included in price." Until now only the free-text deal
note could say it, and `stay_payments.kind` is deposit / balance / full.
- **Migration `20270117000000_stay_charges.sql`** (not applied): `public.stay_charges` (stay, kind food / laundry /
  other, amount > 0, currency, note, who added it). The team reads (admins and the hospitality lead), admins add and
  remove (as payments); a trigger writes every add and removal into the stay's log. Safe to run again.
- **The smallest shape:** a charge is what's owed; money for it comes in as an ordinary payment (Record and check,
  "I paid", Wise) and is checked as now. There's no paid flag on a charge and no new payment kind: Still to pay is the
  total plus charges, less checked payments (`lib/deal.ts › balanceDue`). Deposit paid / Fully paid still follow the
  stay's total alone, so a food charge never moves a stay back.
- **Where it counts:** the stay page (Extras line, Still to pay), People › Contacts (Balance due, To be paid) and its side panel,
  Bookings › Arriving & leaving (to collect / still to pay), the guest's private page (Pay the rest, "with $140 for food"), the 14-day balance reminder and Send their link again.
- **Deal and payment › Extra charges** (admins): the list with Remove, then Add a charge: food presets at
  `stays.food.perDay` ($20 a day: a day, a week $140, the whole stay), or kind, amount and note.
- **Food charges replace work-trade's automatic food** (Sonia: "food charges replace the auto food"). Before a deal
  total, #280 counts a work-trader's food in To be paid; once a stay has a food charge, that automatic food drops out
  (a dorm bed leaves nothing, a nicer place leaves the difference) and the charges say what the food is. The stay page
  and side panel say "food is in the extra charges instead". With a total set, the total plus charges is what's owed.
- Until the migration is applied the reads find no table and every page works as before (no charges).
