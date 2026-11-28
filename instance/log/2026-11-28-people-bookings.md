# 2026-11-28 — Admin is People and Bookings; Miro's statuses (PR pending, not merged, not deployed)
- Sonia: "a people list with contacts as a regular CRM, and bookings with a calendar as we have now - that matches his
  split. And for people we have applications on top if any to review with a status - we need to extract statuses
  based on the Miro board" (relayed by the planning session).
- One PR replaces #236, #237 and #239 (it contains them). Admin = **People** (Applications to review, Contacts, Pipeline,
  Payments, Log, Months, Roles) and **Bookings** (Calendar, Arrivals, Contributions, Rooms, Tools & spaces).
- Statuses: Lead · Applied · In review · Call booked · Approved · Waitlist · Declined · Deposit paid · Fully paid ·
  Cancelled · Ready to arrive · Staying · Departed; Missing items flags Ready to arrive.
- **Two core migrations pending, not applied anywhere**: 20270109000000 (stay_staff guest_type and role, from #239) and
  20270110000000 (stage `lead`). Member tiers has 20270108000000 (the bookings → stays import).
- Checked at 1280 and 375 px with made-up people (a local preview page, not committed); boundary test 118 pass. Not
  tried signed in against the live database.
