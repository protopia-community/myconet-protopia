---
bump: minor
title: People shows hours and food, every field in the side panel, and one word per idea
public: In People, the team sees each person's hours a week and the food they owe (20+ hours cover the bed, food is $20 a day), the side panel shows every field, and someone who is here is "On site" everywhere.
---
Sonia's review of People (28 Nov). Behind `"stays"`; no migration.
- **Work-trade** (`web/src/modules/m20-stays/lib/work-trade.ts`, with #280's `stayPrice`): from 20 hours a week the
  hours pay for a dorm bed and food is $20 a day; a nicer place costs the difference plus food. `workTradeOf` gives
  each row's hours and food; the stay page's Bed and food and Approve's suggested total come from `stayPrice`, and so
  does People's To be paid before a total is set (marked food / difference + food). Admin's stay list now reads the
  places' prices.
- **People's grid** (`admin/SheetTable.tsx`, `admin/contacts-server.ts`): Hours a week and Food columns; To be paid is
  the food until a total is set; **Team view** (default) and **Alban's sheet** (his order, plus hours and food);
  the export adds Hours a week and Food at the end. Name and Status pinned; headers not cut. The action shows only when
  there is one; otherwise "Arrives in 5 days" / "Leaves tomorrow" / "Left 28 Nov". "not recorded" for a paid stay with
  no amount, "not asked" for hours, "?" on a worked-out type. Someone marked On site with no stay is listed.
- **Side panel** (`admin/PersonPanel.tsx`): every field, in three groups.
- **Words** (LEXICON.md): Staying → **On site**; the phase Here → On site; Waitlist moves to Asking; the team's
  Confirm → **Approve** (guests keep Confirmed); Status, never Stage; one list of log labels (`lib/event-words.ts`);
  guests' Dashboard says Request sent and You're coming; `/book` is titled Stay with us; Booker and Placeholder
  profile on the stay page; "Done" is no longer a button; the portal's name from the config in two log lines.
