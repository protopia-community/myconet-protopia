---
bump: patch
title: Finish booking says VAT and adds up on work-trade
public: Your stay's page and Finish booking say when a price includes VAT, and a private room on work-trade shows its price less the dorm bed your hours pay for.
---
The coordinator's re-test of the booking flow (29 Nov), on top of #311:

- **VAT, said as the booking wizard says it** ("incl. 13% VAT"; nothing when the total is only food, a dorm bed on
  work-trade): the private page's place line and Total, "still to pay", Finish booking's Amount, its Total, and the
  stay agreement's Total for the stay. One rule, `vatSay()` in `lib/money.ts`; `FinishExtras.vat` carries it.
- **Room price on work-trade** in the stay agreement's summary (`stayValues`, `lib/agreements.ts`): the hours pay for
  a dorm bed only, so a dorm bed reads "In exchange for your hours" and any other place "$554 less $390 for your hours
  (a dorm bed) = $164", in whole amounts so it adds up with Food and the Total. Without work-trade it's the place's
  price. The private page now prices the place for Finish booking (`finishExtras` gets the places from `loadBook`).
- **Errors clear** once fixed: drawing the signature or choosing the amount clears "Sign in the box…".
- **Back on every screen** of Finish booking but the last; on the first it goes back to the stay's page (was "Later").
- **"You paid $X with the reference …"** is shown whole on a phone.

Files: `web/src/modules/m20-stays/book/{FinishFlow,StayStatus,private-server}.tsx|ts`, `web/src/modules/m20-stays/lib/{money,agreements}.ts`,
`web/src/modules/m20-stays/book.css`, `web/src/app/stay/[token]/page.tsx`. No migration, no new setting.
