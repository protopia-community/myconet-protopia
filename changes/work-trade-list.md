---
bump: patch
title: "Work-trade lists who's here now and coming, with their hours a week; the side panel says Work-trade"
public:
  - Bookings › Work-trade groups people into Here now, Coming and Asking, each with how many hours a week they give.
  - Admins can set or change someone's work-trade hours right in the list, and add a booked guest who has no hours yet.
  - The People side panel's section is called Work-trade, like the stay page.
---
Sonia, 29 Nov: "switch to work-trade - and we should list people are work-trading and how many hours a week if we have
that info about them."
- **Side panel** (`admin/PersonPanel.tsx`): the section is **Work-trade** ("No work-trade this stay"), as on the stay
  page since #273; #273 and #275 merged together with different names.
- **Work-trade tab** (`admin/WorkTrade.tsx`): grouped **Here now** (booked and arrived) · **Coming** (booked) ·
  **Asking (not booked yet)**, each heading with the number of stays and their hours a week; hours come second, beside
  the name, so they show on a phone. Admins edit hours in the row (0 takes someone off work-trade) and **Add someone on
  work-trade…** lists booked stays here now or coming with no hours (most came from the old sheets). It writes
  `stays.hours_per_week`, the field the booking asks, which the database lets only admins change; each change goes in
  the stay's log. The hospitality lead sees the hours and sets roles as before.
- Live today only three open stays have hours (25, 25 and 10 a week); the other booked stays came from the sheets
  without any, so the list fills as the team adds them.
No migration.
