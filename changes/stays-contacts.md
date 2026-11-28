---
bump: minor
title: Stays: every contact in one table with actions, and Plan a stay from the portal
public:
  - Admin › Stays opens on Contacts: everyone who asked for or booked a stay, in one table, with WhatsApp, email, notes, next steps and the stage right in the row.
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
- **Add a stay by hand** for the hospitality lead too (entering a request; confirming stays admins-only).
- With `joinAtOnce`, **Applications** leaves the menu while no application is pending (the page still opens).
