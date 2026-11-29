---
bump: patch
title: People's side panel shows the stay page's money, and the next action follows what the guest already did
public:
  - The side panel shows a stay's money the way the stay page does: Booked before says the money is in the team's sheet, a deal the team wrote down beats the price list, and an estimate shows its lines and "About $X · incl. 13% VAT".
  - The grid's To be paid says "about $X incl. 13% VAT" in whole dollars while there's no total, and Paid is blank for stays booked before.
  - An approved guest who opened their link or agreed is asked about the deposit instead of being sent the link again, and one arriving within 3 days with no deposit shows under Needs action.
  - "Stayed before" lists only past stays that happened.
  - On a phone, Approve and Decline are in the side panel and the review card opens it; cards show the stay's reference; Grid or Cards is remembered separately on a phone and a computer.
---
The coordinator's re-test of People (v4.160.0) after #304 and #309:

- **Money (P2 1–3).** The side panel had its own money words, so a Booked before stay said "Total: Set when an admin
  approves" and a stay whose deal note said "full work exchange for a private room" showed the dorm-bed rule and $600 of
  food. It now uses `lib/money.ts` › `stayMoney` with the stay page's estimate (`admin/estimate.ts`, shared by both).
  The grid's To be paid, while there's no total, is the estimate in whole dollars with the VAT said; Paid is blank for
  Booked before, like To be paid.
- **Next action (P2 4).** An approved stay whose booker opened the link or agreed no longer says "Send the Finish
  booking link": it asks about the deposit (WhatsApp, a call, or the email reminder). A new Needs flag, "No deposit,
  arriving soon", catches an approved stay arriving within 3 days.
- **Stayed before (P2 6).** `admin-server.ts` › `stayedBefore`: paid or later and checked out by today, so a future
  cancelled stay and the current one are no longer listed. The stay page and the side panel both read it.
- **Room clash.** The rows use `lib/clash.ts` (`clashMap`) and the panel `clashesWith` and `clashLine`, the stay page's
  rule. Room bookings without a stay still come from `bedTaken`.
- **P3.** Approve and Decline in plain sight in the side panel for an application, and "Approve or decline" on the
  review card; Approve starts from the estimate; the reference on Cards; `stays-sheet-phone` beside `stays-sheet`;
  "held until" everywhere.

`web/src/modules/m20-stays/admin/{PersonPanel,ContactsTable,SheetTable,StayPage}.tsx`,
`admin/{contacts-server,next-action,admin-server,estimate}.ts`, `contacts.css`, `panel.css`. No migration.
