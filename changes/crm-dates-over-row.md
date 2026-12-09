---
bump: patch
title: People shows "Dates over: did they come?" on the row
public: On People, a stay whose dates are over shows "Dates over: did they come?" as its next action, instead of "Dates passed".
---
Follow-up to v4.180.6, from checking it live: the row's action was an Open that was due today, and the table and the
row's main button treated every Open as nothing to do, so the row said "Dates passed". A due Open is now a button
(`admin/SheetTable.tsx` › ActionCell, `admin/ContactsTable.tsx`). No migration.
