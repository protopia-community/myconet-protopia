---
bump: patch
title: People counts one thing and names each action once
public:
  - People's "New requests to answer" matches the number next to People in the menu, and "Needs action" counts the same rows as the Contacts tab.
  - Clearer words in People and on the stay page: "Volunteer (guessed)", "no total", "No account", "Mark as checked", "Decline and email them", "Approve again and email them", "Change their dates first", "Add a stay or lead".
  - Hours show "not recorded" only for volunteers whose hours are missing; other stays show a quiet dash.
  - The status pill explains "Arrived?", "Booked before" and "Lead" when you hover it.
---
Release 3 of 4 from the 9 Dec stays CRM review: one count, one name.

- Counts: `needsAction()` in `admin/next-action.ts` (a need flag, or a next action due now) drives the Needs action
  chip, the Contacts tab number and the row highlight; every need is the booker's row only (`contacts-server.ts`).
  The strip is "New requests to answer": the booker rows at Applied, the same thing `lib/review-count.ts` counts for
  the menu; join applications are said apart.
- Words: `SheetTable.tsx` (Type "(guessed)", "no total", hours warning only for open Volunteer stays),
  `PersonPanel.tsx` (the same for hours; a companion's Contact section names the booker), `ContactsTable.tsx`
  (Account "No account"; Check payment only promises "You're coming!" on an Approved stay; a note that Cancelled /
  Departed send no email; Decline says it emails; "Include people with no stay", "Show all contacts"; the empty
  state lists everything Needs action holds), `StatusPill.tsx` (hover hints), `StayPage.tsx` (Approve again, Decline
  and email them, Mark as checked, Change their dates first, "the rest" not "balance", Open in Bookings, the status
  menu shows the status not the stage, Meet link only before a yes, private link hidden on closed stays),
  `StaysAdminPage.tsx` / `AddStay.tsx` ("Add a stay or lead", "Save the lead"), `ComingGoingList.tsx` ("Late", not
  "Due"), `LostLink.tsx` and the account route ("reply to any email from us" instead of a WhatsApp with no number).

No migration. Not changed: LEXICON's "Manage places" / "Inventory" entries (a shared file: its own change).
