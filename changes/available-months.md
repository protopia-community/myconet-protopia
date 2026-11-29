---
bump: patch
title: See when a place is available, month by month, and "available" instead of "free"
public:
  - When you look at a place to stay, its calendar goes month by month, up to a year ahead.
  - Places to stay say "available" instead of "free", so it never sounds like no charge next to the prices.
---
Sonia's live test of booking: "i cannot see other months?" and "use 'available' when talking about accommodation
availability, free is confusing when also listing prices - make sure this is added to the lexicon". Decision #124.
- **More about it** on a place card: one month at a time with arrows to the month before and after (this month and the
  next eleven), its name ("December", "January 2027"), the available stretches of that month in words, then the nights.
  With under a week of this month left it opens on the next. From the bookings the page already loads; no new query.
  `m20-stays/book/places.tsx` (`Availability`), `m20-stays/book/kinds.ts` (`monthNights`, `addMonth`, in place of
  `freeAhead`), `m20-stays/book.css`.
- **Available, never free**, for places to stay and tools: the place step ("Glass house 1 is available"), More about it
  ("When it's available", key Available · Booked), the dates calendar's key (`m15-bookings/StayCalendar.tsx`), the
  booked-out choices ("Available on these dates"), the private page, the stay emails ("the room is available again"),
  Admin's calendar ("Available beds", "Available if requests book") and contacts ("Nothing available"), Resources'
  badges ("2 of 3 available now"). `LEXICON.md` says so (Places and things).
Only with `"stays": { "requests": true }` for the stays screens; no migration.
