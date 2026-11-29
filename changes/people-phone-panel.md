---
bump: patch
title: People works on a phone, and the side panel lets the team decide an application without leaving it
public:
  - On a phone, People opens as cards, and the grid keeps only the name pinned so the other columns can be seen.
  - Tapping a card opens the person's side panel, as a grid row does.
  - The side panel follows the stay page: About them, Contact, Accommodation, Work-trade, Deal and payment, Next step (with the actions), Where they are and the log; a room another request wants on the same nights shows on top, and on the review card.
  - Test accounts are left out of every People list and count, the menu's too.
  - The team's word on where someone is reads "Marked on site", as a tag with a pin, so it no longer looks like the On site status.
  - Money in the grid has its currency, dates in another year show the year, and a type is changed by clicking it on purpose.
---
From the CRM QA pass of 29 Nov (People at 1280 and 375). The two pinned columns (Name 210px + Status 170px) were
wider than a phone's table area, so nothing else showed; below 600px only Name is pinned (140px), Status is 120px, and
Cards is the default view unless the device remembers Grid. A Cards card opens the side panel. Switching to Cards no
longer turns on "Needs action" while "All" stayed lit: Needs action is a filter of its own in both views.

The side panel is in the stay page's order and words (About them now has Work exchange before), with the actions under
Next step and **Open stay page** first. A clash shows on top: from the row (`lib/overlaps.ts › requestClashes`, two open
requests for one room) until the stay loads, then the stay page's own checks (`bedTaken`, `sameRoom`). The where-they-are
badge is a square tag with a pin ("Marked on site / away", a pin alone in the grid). Test accounts leave every People
count and list on the server (`lib/test-accounts.ts`: Contacts, the strip, chips, Pipeline, Payments, Log, Months, the
menu's count); `?tests=1` (the Test accounts chip) shows them. Tab numbers mean "needs the team" (Pipeline has none). The
menu's next step puts a waiting stay request first.

Words: hours "not recorded" everywhere; Work-trade's "Stay option" → Type and "one stay" → "1 stay"; "Free after" →
"Room available after"; the imported source "Bookings" → "Imported room booking"; the log's "Placeholder profile made"
→ "Profile made for them (no account yet: a placeholder profile)"; grid money with $; panel and grid dates with the year
when it isn't this year. Grid: group labels stay in view when scrolling sideways, saved columns draw once (no jump), the
resize handle is 14px, and Type is a pill you click to change.

`m20-stays/admin/{SheetTable,ContactsTable,PersonPanel,PresenceBadge,StaysAdminPage,contacts-server,WorkTrade,ComingGoing}.tsx`,
`m20-stays/lib/{test-accounts,review-count,stored,show,event-words,server}.ts`, `m20-stays/{sheets,contacts,panel}.css`,
`core/lib/menu-server.ts`, `app/admin/people/page.tsx`, `app/api/stays/admin/[id]/confirm/route.ts`. Behind `"stays"`; no
migration.
