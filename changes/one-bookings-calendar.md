---
bump: minor
title: One calendar for who stays where
public:
  - Bookings is the one calendar for who stays where; Manage places is for the rooms, beds, tools and spaces.
  - A shared room shows both guests, each on their own line, and names stay in view when you scroll.
  - The month arrows open each month on its 1st; test accounts no longer show in Bookings.
  - Arriving & leaving has an Arrived button, and a name opens the person's side panel.
---
Sonia's booking flow and CRM test pass (29 Nov) found two calendars giving different answers to "who is in which
room". Why: Manage places' calendar (M15 `BookingsCalendar`) reads the room bookings and names each bar after the
account that **made** the booking (`bookings.user_id`), first name only; a stay added by the team showed the team
member ("Sonia" in Private Room 5 for another guest's stay), and a second guest sharing a room (two stays on one room
booking, `20270114000000_stays_shared_beds.sql`) had no bar at all. Bookings draws the stays themselves.

- **M15, behind Stays (`STAYS_ON`)**: Manage places › Rooms has no calendar any more and links to the Bookings
  calendar; communities without Stays keep it. What stays is fixed: full names, "Booked" / "Waiting for approval"
  instead of "Confirmed", dates day-first with a 24-hour clock (`fmtBookingRange`), beds and the inventory in number
  order (1, 2 … 10), the range heading matches the days on screen, Tools & spaces says "booked today" and "Add a tool
  or space". `bookings` now reads `last_name` with the person.
- **M20 Bookings calendar** (`CalendarBoard`): bars on lines per bed (a shared room or a request over a booking gets
  a second line under the room, "Shared"); a bar's name is sticky at the left edge and narrowed to the visible part;
  the month arrows reset the sideways scroll to the 1st (or today); group and total labels wrap; dorm beds read
  "Bed 3" under their group.
- **Test accounts** (`presence = test`) are left out of the Calendar, Arriving & leaving, Work-trade and the tab
  counts (`admin/test-accounts.ts`), the rule People uses.
- **Arriving & leaving** (`ComingGoingList`): a name opens the side panel; **Arrived** sets the stay On site (the
  stage trigger logs who and when); arrivals not marked yet stay listed as "Due"; a leaver whose roommate stays on
  says so instead of "Free after".
- Faster: the room bookings and the people are read together, and so are diet and phones.

Decision #137. No migration.
