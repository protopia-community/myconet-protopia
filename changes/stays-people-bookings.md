---
bump: minor
title: Admin is People and Bookings; one list of statuses from the Miro board
public:
  - With Stays on, Admin is Bookings, then People (and Applications only while one is pending). People is the CRM: applications to review on top, then every contact in one table, with Pipeline, Payments, Log, Months and Roles as tabs. Bookings is the calendar: a month by bed, arrivals, contributions, rooms, and tools and spaces.
  - Stays use one list of statuses: Lead, Applied, In review, Call booked, Approved, Waitlist, Declined, Deposit paid, Fully paid, Cancelled, Ready to arrive, Staying, Departed.
  - The team can add a lead by hand (someone from a DM, no request yet).
---
Sonia, 28 Nov: "I don't know why we wouldn't have a people list with contacts as a regular CRM, and bookings with a
calendar as we have now - that matches his split. And for people we have applications on top if any to review with a
status - we need to extract statuses based on the Miro board". Replaces the Admin › Stays / Places work of #236, #237
and #239 (all included here), decision #112. Only with `"stays": { "requests": true }`; without it the menu is
Applications, Bookings and People as before.
- **People** (`/admin/people`): Applications to review on top (stay requests before a yes whose next action is due;
  join applications waiting), money with no stay, then Contacts as a table (status pill, next action, Alban's columns,
  export) or Cards (every action in the row). Tabs: Contacts, Pipeline, Payments, Log, Months, **Roles**
  (`/admin/people/roles`, the old Permissions with join questions).
- **Bookings** (`/admin/bookings`): Calendar (a month by bed), Arrivals, Contributions, **Rooms**
  (`/admin/bookings/rooms`) and **Tools & spaces** (`/admin/bookings/tools`).
- **Statuses** (`m20-stays/lib/stages.ts`): new labels for the stage values, `statusOf` (Declined = not coming,
  declined by an admin), and one new value, `lead` (**migration `20270110000000_stays_lead.sql`**: the stage check
  and `private.stays_guard` so the hospitality lead moves between Lead, Applied, In review and Call booked). **Missing
  items** (agreements, balance, arrival time, WhatsApp) flags Ready to arrive. Guests' words on the private link stay
  as they were (a lead reads as Request sent).
- **Add a person** (`/admin/stays/new`): a "Just a lead" tick; no dates or room, a WhatsApp number or an email.
- **Old addresses**: `/admin/stays` (each `?view=`), `/admin/stays/rooms`, `/admin/places`, `/admin/users`,
  `/admin/permissions` open where they live now. A stay's own page keeps `/admin/stays/<id>`.
- **Emails to the team**: the morning summary says "applied", "payments to check", "ready to arrive" and opens People;
  a new request points to Applications to review.
- Includes everything of #236 (the CRM, next actions, the room step by kind, answers kept on reload, the harness
  check), #237 (Rooms and Tools & spaces as tabs) and #239 (Alban's sheets, guest type, migration 20270109000000).
