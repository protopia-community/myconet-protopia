---
bump: minor
title: "Stays: apply to the apprentice program from the booking form"
public: Someone booking a stay can read about the apprentice program and apply in three short questions, then go back to their booking with every answer kept.
---
Sonia (6 Dec, option D): "make sure they can abort it after reading and continue with their booking / also do not
make it too loud about apprentice". Off unless a community describes its program in `stays.apprentice` (`summary`,
`months`, `group`, `scholarships`, `tracks`; `web/scripts/instance.mjs`, `lib/config.ts`). A quiet line on the Place
step and the hours step open two steps, The apprentice program and Your application (start month, up to 3 tracks,
scholarship), then details, about and account as usual; Back to my booking returns to the exact step. `/book?apprentice=1`
opens it directly. The request is a `lead` stay with `answers.apprentice` and no dates or place; own guest and team
emails; People shows "Apprentice application" and a filter chip. The private page says Application sent (no Change) and
Your stay "Application sent" until the team adds dates (`book/StayStatus.tsx`, `lib/my-stay.ts`; needs #233 first). The form never makes anyone an apprentice: the
team sets Type to Apprentice. Files: `book/BookFlow.tsx`, `book/SummaryCard.tsx` (icon), `book.css`,
`api/stays/request`, `lib/input.ts`, `lib/messages.ts`, `lib/types.ts`, `lib/work-trade.ts`, `lib/create.ts`, admin
People. No migration.
