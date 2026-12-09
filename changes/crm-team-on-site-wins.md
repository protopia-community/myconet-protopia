---
bump: patch
title: Someone the team marked On site shows On site on People
public: On People, someone the team marked On site (who lives here) shows as On site and is counted there, whatever their stay says, until someone clicks Away or From bookings.
---
Sonia, 9 Dec: Alban, who holds the place, didn't show as On site on People: a test stay on his account (Approved, dates
over) gave the row its status, and since v4.180.6 the row asked "Dates over: did they come?".
`rowStatus` (`admin/status-ui.ts`) now puts the team's On site mark first (Arrived? keeps its own pill), so the On site
chip counts them and the "Also counted there" note no longer lists them. Their stay asks for no arrival to confirm and no
dates to close (`admin/next-action.ts`, `admin/ContactsTable.tsx`), and the row says "Marked On site"
(`admin/SheetTable.tsx`). No migration.
