---
bump: minor
title: Admin organised around what the team does; Stays becomes a CRM with each person's next action
public:
  - Admin is now Stays, Places, People (and Applications while one waits). The old addresses still work.
  - Stays opens on Contacts: everyone who asked for or booked a stay, each with their next action as one button (Reply on WhatsApp, Check payment, Confirm, Send the Finish booking link…) and the rest under More.
  - Today lists only what needs someone now; new Payments and Calendar tabs; counts on every tab.
  - "Plan a stay" on the space page, in each place to stay and on the Dashboard opens the booking.
---
Sonia, 28 Nov: "we need to see all contacts in one very well organized table with immediate actions" and "how do i
access the booking link from within platform?". Only with `"stays": { "requests": true }`.
- **Contacts** (`m20-stays/admin/ContactsTable.tsx`, `contacts-server.ts`), the first view of Admin › Stays (the People
  view folds into it): one row per person, "Everyone" adds people with no stay; columns name, stage, stay, next step,
  money, came from, account, last touch; search, Needs action (default on), stage chips, sort. Actions in the row:
  WhatsApp, email, the Meet link, a note, the next step, the stage (the hospitality lead between New, Talking and Call
  booked), and for admins Confirm, Decline and Checked, each asking first where it can't be undone. A card per person on
  phones with one Actions button. Who has an account is read from the sign-in list (one service-role call after the
  team check). No migration.
- **Plan a stay** links to `/book`: the space page's header, each place to stay's pop-up (`?room=` and the picked
  dates; with Stays on it replaces booking a room straight from the pop-up), the Dashboard's Start here, Meanwhile and
  Welcome in lists, and joining's "You're in" card.
- **The CRM** (Sonia: "a beautiful rich CRM with immediate actions outlined"): each row's next action is one button
  (`nextAction`), the rest under More; Today is only those actions (`ActionList`); Payments (to check, no stay found,
  deposits due, balances due) and Calendar (8 weeks by room, holds and requests) are new tabs; every tab has a count;
  stage tags are pastel. `/api/stays/admin/<id>/send-link` sends the email that fits the stage (request, Finish
  booking, balance).
- **Admin menu** (decision #109): Stays, Places (`/admin/places`, was Bookings), People (`/admin/people`, was
  Permissions; Roles and circles and Questions as tabs), Applications only while one is pending. `/admin/bookings`,
  `/admin/permissions` and `/admin/users` redirect (v4); internal links point to the new addresses; LEXICON updated.
- **Add a stay by hand** for the hospitality lead too (entering a request; confirming stays admins-only).
- With `joinAtOnce`, **Applications** leaves the menu while no application is pending (the page still opens).
