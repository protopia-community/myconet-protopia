---
bump: minor
title: "Stays: one money breakdown, Booked before, money without approving again, copy the private link"
public:
  - A stay's page says its money once, in Deal and payment - the deal the team set beats the price list's estimate, and the estimate says "incl. 13% VAT".
  - Stays booked before the portal kept stays show "Booked before" and "Money in" the team's sheet, never a made-up amount or a reminder.
  - Admins set or change a stay's total and deposit at any time without approving it again.
  - "Copy their private link" makes a fresh link to send on WhatsApp when email fails.
  - The More menu offers only what fits (someone on site: Departed), Cancelled asks first, and a cancelled stay says what was paid.
---
Sonia's booking and CRM QA pass (29 Nov). Decision #141.
- **Migration `20270119000000_stays_booked_before.sql`**: `stays.booked_before` (a flag, not a stage: the stay keeps
  Fully paid → Ready to arrive → On site, holds its bed, counts for presence and the tiers, and the daily job moves it
  as before). `private.stay_from_booking` marks the stays it brings in ahead of today and no longer writes "Booked
  before Stays; money handled outside" into the guest-visible deal note. A community marks its existing ones in its own
  migration (Protopia: `instance/migrations/20270119900000_protopia_booked_before.sql`).
- `lib/money.ts` (`stayMoney`, `moneyElsewhere`, `inclVat`): one breakdown — Booked before · deal · deal note without
  a total · estimate · nothing. The stay page, People (`contacts-server.ts`: no "To be paid" estimate against a deal
  note; "Money in …" for Booked before), Arriving & leaving.
- Status **Booked before** (`lib/stages.ts › statusOf(stage, closedAs, bookedBefore)`), in the Booked group, its own
  colour.
- `POST /api/stays/admin/<id>/money` (admins): total, deposit, note; no email, no room change; logged; ends Booked
  before. `POST /api/stays/admin/<id>/link` (the team): a fresh private link to hand over; the log says one was made,
  never the link.
- `lib/clash.ts` (`clashes`, `clashesWith`, `clashMap`): same place, overlapping nights, both asking or booked, unless
  on one room booking (a room for two). The stay page uses it; People's review card can.
- The stay page: Approve's "Use $X" for every stay with the breakdown; its note placeholder no longer says "10% off
  for 5 hours a week"; Record and check on any stay past Approve; the More menu's status moves per status, Cancelled
  confirmed, Escape and a click outside close it; after Approve the main button isn't "Send the Finish booking link"
  (unless that email failed: then Copy their private link); no "Set a next step" or "Booked in the calendar" on a
  cancelled stay; one Still to pay.
- The stay page reads its data in one round instead of ten in a row (about 2.3 s → 1.1 s on dev).
- Team email subjects: "via Instagram", "heard via “a friend”", or nothing — never "from Not known" or "from Asked: …".
