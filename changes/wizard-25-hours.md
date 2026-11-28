---
bump: patch
title: Booking a stay offers up to 25 hours a week
public:
  - The hours you'd give a week are 5, 10, 15, 20 or 25.
---
Sonia, 28 Nov, on the contribute-time step: "should be 25 hours instead of 30+". The choices are 5 · 10 · 15 · 20 · 25
(`m20-stays/book/BookFlow.tsx`). Existing stays keep their value: a request that says 30 shows "30 hours a week" and
keeps 30 as a choice when it's changed from the private link. The guest-type rule (10+ Volunteer, 20+ for 60+ nights
Apprentice) is unchanged, and the server still accepts 1 to 80.
