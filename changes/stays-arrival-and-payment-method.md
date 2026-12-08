---
bump: minor
title: Stays move to On site on their arrival day; the team confirms the arrival and says how money was paid
public:
  - A booked stay moves to On site by itself on its arrival day, as "Arrived?" in its own colour, until the team taps Confirm arrival.
  - Recording a payment by hand asks how it was paid (Wise, cash, card, bank transfer or other); People's export says it.
  - With food in the price, Extra charges no longer offer food.
  - The stay's log no longer says "Money set" when nothing changed.
  - The booking's About step says why it asks: "Introduce yourself", this is how the community meets you.
---
Sonia's review of the first real booking through the portal (PROTO-4758, 8 Dec): the guest arrived on 4 Dec and was
still Ready to arrive on 8 Dec because nobody tapped Arrived; a $300 balance recorded by hand didn't say how it was paid;
food was added as an extra charge to a work-trade deal that already counts food; and "Money set: total $600 (was $600)"
was logged when nothing changed.

- **Arrival (decision #157).** The daily job moves a booked stay (Deposit paid, Fully paid, Ready to arrive) whose
  arrival day has come to On site. Moved by the job it is not confirmed: its status is **Arrived?** (its own colour, in
  the On site group, before On site in the action order) and its one next action is **Confirm arrival**. Arrived on
  Bookings › Arriving & leaving, Confirm arrival on the stay page and in the side panel all call one database function,
  `public.stay_arrived(p_stay)` (admins only, logged). Moving a stay back from On site ("Not arrived yet", Undo) clears
  the confirmation. The morning summary counts arrivals to confirm.
- **How a payment was paid.** Record and check asks Wise, Cash, Card, Bank transfer or Other
  (`stay_payments.method`); the stay page and People's Payment method column say it.
- **Food in the price** (instance config `stays.food.inPrice`, default false): Extra charges offer laundry and other
  only, and say food is in the price (work-trade: in the deal). Food charges already made still show.
- **Money set** is logged only when the total, the deposit or the note changed, and says only what changed.
- **About you** in the booking (`book/BookFlow.tsx`): "Introduce yourself", with why ("This is how <community> meets
  you: the team reads it before writing to you, and it's on your profile if you share it"), "Who are you, in a few
  words?" with an example, instead of "What are you up to in this world?" (the first real guest wrote "pending").

Checked: lint (0 errors), types, `npm test` (13 pass), icon and skills checks. The migration was run twice on a
throwaway local Postgres 17 with the tables it touches stubbed (not the full schema): stays already On site or Departed
are backfilled as confirmed; the service role's move to On site stays unconfirmed; an admin's is confirmed and signed;
`stay_arrived` refuses a non-admin (42501), anon (no execute) and a stay before its arrival day (22023), confirms and
logs once; moving back clears it, Departed keeps it; `method` refuses an unknown value (23514). No screenshots: the
local app reads the live database, and these screens show members' names.

Migration `20270126000000_stays_arrival_and_payment_method.sql`: `stays.arrived_at` / `arrived_by` (stays already On
site or Departed count as confirmed), a trigger that confirms a move to On site made by a person and clears it on a move
back, `public.stay_arrived()`, and `stay_payments.method`.
