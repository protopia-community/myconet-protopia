---
bump: minor
title: Stays: work-trade from a month, couples on work-trade, and the apprentice price
public:
  - Stays: a community can give the dorm bed for full work-trade hours only from a set length of stay; a shorter stay keeps the discount for every few hours.
  - Stays: an apprentice price a month, used only once the team sets a stay's type to Apprentice. The booking's hours step can link the apprentice program.
  - Stays: the type of a stay is never worked out as Apprentice any more; only the team sets it.
  - Stays: the team's price breakdown shows what work-trade hours really take off, in one line, and a food-only total no longer says it includes VAT.
---
Sonia's pricing decisions of 4 Dec 2026 (Protopia; design decision #150). All in `m20-stays`, behind settings that
are off by default, so other communities see no change.

- `stays.food.fromNights` (0 = any length, as before): the dorm bed for `fromHours` hours a week only on a stay of
  that many nights or more. A shorter stay pays the place less the every-`everyHours` discount, its hours counted up to
  `fromHours`. `lib/work-trade.ts` (`longEnough`, `hoursOff`, `stayPrice`, `workTradeOf().short`, `workTradeLength`),
  the wizard's hours line and help (`book/BookFlow.tsx`), the stay page, People and the side panel.
- `stayPrice(…, { workers })`: two adults who both do the full hours count twice (two dorm beds off, food for two,
  never below their food). Callers pass 1 today: a stay stores one hours figure.
- `stays.apprentice` (`perMonth`, `url`): with `stayPrice(…, { guestType: 'apprentice' })` the total is `perMonth` a
  month (food included, no VAT, no long-stay discount; extra nights pro rata, capped at a month). The team's type
  (`stay_staff.guest_type`) now reaches every price: `loadStay`, `privateView` (`PrivateView.guestType`), the emails
  (`lib/email-facts.ts`), the stay agreement (`stayValues`) and People. `lib/money.ts` shows one line for it.
- `lib/guest-type.ts › guestTypeOf` no longer works out Apprentice (it was 20+ hours for 60+ nights): only the team
  sets it.
- `scripts/instance.mjs` passes the new settings. No migration.
- `lib/money.ts › stayMoney`: work-trade is one line, the price less what's left to pay (`workTrade.credit`), with
  what's left in words (food; for another place the difference from a dorm bed too). It was two lines, the whole
  dorm bed off and the food added back, which read as if the hours were worth the bed's full price. A total that is
  only food (a dorm bed on work-trade) carries no VAT note, as in the wizard and the private page.
