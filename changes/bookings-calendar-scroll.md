---
bump: patch
title: "Bookings: the Calendar scrolls sideways to later dates"
public:
  - Admin › Bookings' Calendar shows three months from the chosen one and scrolls sideways; the room names stay in place and it opens on today.
---
Sonia: *"cannot scroll to the side to reveal more dates"*. The Calendar drew one month with nights that stretched to
fit the screen, so nothing ever overflowed. Now `admin/SheetViews.tsx › MonthGrid` passes three months
(`?month=` and the next two) and `sheets.css` gives each night a fixed width (34px; 30px on a phone), so the grid runs
wider than the screen inside its scroll box, with the room column pinned (`position: sticky`, already there). It
opens scrolled to today (a day back) when today is in range; the first day of each later month is marked with its
short name and a line. The month arrows still move a month at a time. "Requests that would lose their bed" covers the
same three months. No migration.
