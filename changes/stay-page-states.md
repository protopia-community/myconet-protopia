---
bump: patch
title: Your stay's private page looks the same in every state, with one clear next step
public:
  - Your stay's page has the same clear look whether it's sent, confirmed, booked or cancelled, with one main button: Finish booking by the date, Pay the rest, or Ask for other dates.
---
The coordinator's live test of the whole journey: the private page's confirmed state ("Confirmed · Your room is held
until 1 Dec", a Finish booking card, a plain list, Cancel this stay) still had the old look; only Request sent had the
wizard's (#256). Decision #122. Only with `"stays": { "requests": true }`; no migration.
- `m20-stays/book/StayStatus.tsx` (was `RequestSent.tsx`) draws every state the guest can land on: Request sent, On the
  waiting list, Confirmed, Almost booked (they said they paid, we check), You're coming!, You're here, Thank you for
  staying, Cancelled or declined. Each: its mark and words, the reference with Copy, where the stay is in the journey,
  the summary card (the agreed total and the deal note once there is one, else the estimate), the news and account
  boxes once booked, and **one main action** in the bar: Change your request · Finish booking by <date> (Go on with
  payment once agreed) · Pay the rest · $X (with a yellow line on what's due) · Ask for other dates. With nothing to
  do: Explore the portal / Go back to the portal (#120). Cancel this request / stay as before.
- `PrivateStay.tsx` now only routes: change the request (BookFlow), Finish booking (FinishFlow, untouched), or
  StayStatus. The guest words that were `guestState` there are in StayStatus.
