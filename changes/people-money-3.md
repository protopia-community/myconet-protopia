---
bump: patch
title: People's side panel follows a checked payment at once, and every stay gets the price list's estimate
public:
  - After "Check payment" in the side panel, its money and log update right away instead of after a reload.
  - A guest who isn't doing work-trade gets the price list's estimate too: the grid's To be paid and the Approve form's Total start from it, as the side panel's "About $X" does.
  - The Approve form's fields have visible labels, and on a phone "Approve or decline" on a review card opens the side panel at those buttons.
  - Hours a week says "None, not volunteering" for someone who chose "Not this time" in the booking.
---
The coordinator's re-test of People (v4.161.3) after #312:

- **Panel after an action (P2 1).** The side panel read the stay once, so after "Yes, it's in" the badge said Deposit
  paid but the money still read "Still to pay $390 · 1 to check" until a reload. `Row` takes `onDone`, called after
  every action, and `PersonPanel` reads the stay again.
- **One estimate (P2 2).** `contacts-server.ts` › `sheetOf` took the price list's total only for work-trade or hours
  off, so a plain guest's To be paid was "–" and the Approve form's Total blank. It now uses `stayPrice`'s total for
  every stay (the stay page's `stayEstimate`), and work-trade's food only when there are no prices. `owedNote` stays
  null for a plain guest.
- **P3.** Labels on Total (with "· the estimate"), Deposit and Wise payment link; `PersonPanel` takes `decide` and
  scrolls `.ct-decide` into view once the stay has loaded; `sheet.noWorkTrade` (no hours, not added by hand) gives
  "None, not volunteering" in the panel and the grid (`status-ui.ts` › `NO_WORK_TRADE`).

`web/src/modules/m20-stays/admin/{PersonPanel,ContactsTable,SheetTable}.tsx`, `admin/{contacts-server,status-ui}.ts`,
`contacts.css`. No migration.
