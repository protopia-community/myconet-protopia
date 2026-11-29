# 2026-11-28 — Booking: the place first, then the dates (PR #244, live)
- Sonia, looking at the live room step: "people should be able to see all about the accommodation first - popup with
  more info, photos etc. And maybe we should let them choose accommodation first and then dates".
- Step 1 is one card per kind with More about it (photos, what's included, prices, the map pin); step 2 is the calendar
  of that kind; when it isn't free: the kinds that are, change dates, choose again, or none of these. No bed number asked.
- Checked at 375 and 1280 px against the live public room list (photos, prices) with made-up bookings, on a local
  preview page (not committed). Found and fixed: answers kept on a reload could keep a bed that had since been taken.
- Live (planning session): PR #244 merged as b186b09b (lint and type check green; drift red as for every Stays change
  until it goes to core) and deployed with protopia-deploy, Worker version 26beebeb. /book answers 200 with "Where would
  you like to stay?". Not tried live yet: the private link's edit mode.
