# 2026-11-29 — One Bookings calendar (core PR regen-Tribe/myconet#200, draft, not merged)

From the booking flow and CRM test pass (P1: two calendars disagree).

**Why they disagreed** (live data, read only): Manage places' room calendar reads the room bookings and names a bar
after whoever made the booking. Private Room 5's booking for PROTO-7030 (guest Russel) was made by Sonia's admin
account, so it said "Sonia"; PROTO-3535 and PROTO-4752 share one room booking in Private Room 3, so PROTO-4752 had no
bar ("oscar", who made it, showed). Rooms and dates agree; no data to fix.

**The change** (core, behind `STAYS_ON`): Manage places › Rooms has no calendar and points to Bookings; the Bookings
calendar gets shared-room lines, names that stay in view, the month arrows open on the 1st, "Bed 3" labels, wrapped
totals; test accounts are out of every Bookings view and count; Arriving & leaving has Arrived (sets On site, logged)
and names open the side panel; a leaver in a shared room no longer says "Free after". Decision #137, no migration.

**Speed on live** (signed in, Sonia's browser): first load 2.7 s to first byte, month arrows ~1.6 s. Two reads now run
together (saves ~0.25 s a load).

**Open, waiting on Sonia:** her yes on #200, then `npm run ship -- 200`, deploy with `~/.local/bin/protopia-deploy`,
check live signed in. Screenshots (made-up names): branch `pr-shots/one-bookings-calendar`. Community branch
`claude/confident-antonelli-a46f00` has the same commit (`d808cba3`).
