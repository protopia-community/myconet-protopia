---
bump: minor
title: Stays matches Alban's sheets: Sheet view and export, the month by bed, Months, Contributions, Log
public:
  - Contacts has a Sheet view with the columns of the CRM sheet (code, type, arrival, departure, nights, total, paid, to be paid, room type, source, email, phone), each one switched on or off, and Download as CSV or Copy for Google Sheets in the sheet's order.
  - Calendar is a month with one row per bed and the name across the nights; requests show faint as "?Name"; under it, free beds and free if the requests book, and the requests that would lose their bed.
  - New tabs: Months (arrivals, nights sold, total, paid, to be paid, occupancy), Contributions (who offers time, their hours and role) and Log (every message, call and change on any stay).
---
Sonia, 28 Nov: "let's try to match the files Alban is already using": his Protopia_CRM sheet (Contacts, Monthly
Arrivals, Monthly Totals, Interactions Log, Payments) and the Availability and Occupancy sheet (a tab per month, a row
per bed, prospects as "?Name", a Contributions tab). Only with `"stays": { "requests": true }`.
- **Migration** `20270109000000_stays_guest_type.sql` (core): `stay_staff.guest_type` (guest, digital_nomad, volunteer,
  apprentice, event; null = worked out) and `stay_staff.role`, team-only like the next step. Boundary test: the
  hospitality lead sets them, a booker can't, an unknown type is refused (116 pass).
- **Guest type** (`m20-stays/lib/guest-type.ts`): 20+ hours a week for 60+ nights = Apprentice · 10+ hours = Volunteer ·
  28+ nights = Digital nomad · else Guest; Event only when the team sets it.
- **Sheet view** (`admin/SheetTable.tsx`): his columns plus Room, Gender (only for a women's or men's dorm bed), Days,
  Payment method, Stage, Next step; Columns, Sheet view (his order), All columns, remembered on the device; the type is
  set from the table. **Export**: one row per stay, his Contacts tab column for column (number, name, code, guest type or
  event, arrival, departure, days, nights, total, paid, to be paid, accommodation, gender, source, email, phone,
  payment method), with **Name** second (to confirm with Alban: the note of his columns didn't list it), CSV (UTF-8
  with a byte-order mark, so accents open right) or tab-separated for pasting into Google Sheets.
- **Calendar** (`admin/SheetViews.tsx › MonthGrid`, `?view=calendar&month=YYYY-MM`): a row per bed, a column per
  night; booked green, confirmed (held) yellow, requests dashed "?Name" on a line of their own; room bookings with no
  stay (from Rooms, or from the Availability sheet before the import) show as booked. Per night: free beds, free if
  requests book; the requests whose bed is booked are listed with what to do.
- **Months** (`MonthsTable`): three months back to six ahead: arrivals (names and day), nights sold, total, paid, to
  be paid (stays arriving that month), occupancy (nights sold over beds × days).
- **Contributions** (`admin/Contributions.tsx`): stays offering hours: room, dates, stay option (the type), hours a
  week, where they'd help, role (set by the team), stage.
- **Log** (`admin/LogList.tsx`): the stays' own events across every stay, newest first: date, channel (WhatsApp, Call,
  Email, Note, Stage, Payment…), who, stay, summary, next step; filter by channel or who, search.
- **No email to send to**: addresses on `.invalid` (the old sheets' ghost profiles, `@unclaimed.protopia.invalid`) and
  ghost accounts count as no email: no Email action, no account, and `sendStayMessage` leaves them out.
- Tabs now: Contacts, Today, Pipeline, Arrivals, Calendar, Months, Payments, Contributions, Log, Rooms.
