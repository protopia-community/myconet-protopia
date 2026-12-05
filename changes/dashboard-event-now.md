---
bump: patch
title: My dashboard shows a running event as "Happening now", and the next one after it
public:
  - While an event is running, My dashboard says "Happening now" and when it ends, instead of "Next event" with the day it started.
  - The next event shows again after a long event ends. Before, the card could disappear for the rest of the day.
---
Sonia: "why is dec 4 showing as next event?" (a two-day gathering, still running on 5 Dec) and "it should show up
as now until end date". Two fixes in M00 (`web/src/modules/m00-dashboard/`):

- `DashboardPage.tsx`: the events query asked for the first 10 events that started in the last 24 hours and then
  dropped the ones already over. With a daily schedule in the calendar those 10 were all yesterday's, so once a long
  event ended nothing was left. It now asks for events that haven't ended (`ends_at >= now`; an event with no end is
  still taken from a day back and checked in code).
- `DashboardV4.tsx`: an event that has started gets the label "Happening now" and "Now until 13:00" (with the day
  when it ends on another day; "Now · all day" for an all-day event). Design decision #149 (adds to #47).

The old look's Home (`home/HomePage.tsx`) has the same query and is left as is: both communities run v4. No migration.
