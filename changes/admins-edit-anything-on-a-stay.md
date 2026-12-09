---
bump: minor
title: Admins change anything on a stay, hours a week included
public:
  - On a stay's page, admins can edit About them, Who's coming (names, emails, phones, children, companions added or taken off) and Work-trade (hours a week, what they'd help with, type and role). Every change is written in the stay's log.
  - On People, admins set Hours a week right in the grid.
---
Sonia, 9 Dec: "make sure that hours can be added by admins from the admin panel, and anything can be changed there".
Most stays from the team's old sheet have no hours a week (the import read the month tabs, not the Contributions
tab), and the stay page could only change the room, dates, status and money.

- `m20-stays/admin/StayEditors.tsx` (new): `AboutEditor` (answers `about` / `what_brings_you`, `wish`, `source_note`),
  `PeopleEditor` (`stay_people` names, email, child and age, add or take off a companion; the phone in
  `stay_contacts`), `WorkTradeEditor` (`stays.hours_per_week`, `skills`; `stay_staff.guest_type`, `role`). Each save
  writes one `changed` event saying from → to. `Oops`, `Run` and `ActionError` moved there from `StayPage.tsx`.
- `StayPage.tsx`: an Edit in each of those sections (admins only); Work-trade shows Type and Role, and offers
  "Add hours a week" on a stay with none ("No hours a week recorded" on a stay added by hand).
- `SheetTable.tsx`: the Hours a week cell is a button for admins; Enter saves, Escape cancels, the stay's log says so.
- `admin-server.ts`: the stay page reads `stay_staff.role` too.

No migration: admins could already write these columns (`stays: the team changes`, `stay people: admins write`,
`stay contacts: admins write`; `stays_guard` lets admins change any column).
