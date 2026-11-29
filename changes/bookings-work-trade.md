---
bump: minor
title: "Bookings: work-trade instead of Contributions, Arriving & leaving, and rows with what the day needs"
public:
  - Admin › Bookings says work-trade for the hours a guest gives (was Contributions); the stay page's section and the team's emails too.
  - The Arrivals tab is now Arriving & leaving.
  - Each row there shows what the team needs on the day - date and arrival time, room, nights, what's still to pay, a WhatsApp button, and for someone leaving whether the next guest arrives the same day. Diet shows only when it's given.
---
From Sonia's review of Admin › Bookings (decision #125; LEXICON: **work-trade**, **Arriving & leaving**):
- **Work-trade** (`admin/WorkTrade.tsx`, was `Contributions.tsx`): the tab, its empty state, the stay page's section
  (was Volunteering, "No work-trade this stay") and the team email's row (Work-trade: 10 hours a week). The address is
  `?view=work-trade`; `?view=contributions` and `/admin/stays?view=contributions` still open it. M08 Achievements, the
  verb "contribute", the guest type Volunteer and the guest's question about work exchange elsewhere are unchanged.
- **Arriving & leaving** (`admin/ComingGoing.tsx`, was `StaysAdminPage.tsx › Arrivals`; still `?view=arrivals`): one row
  per stay (was one per person), opening the stay page: the date (Today, Tomorrow or the weekday), the arrival time
  when saved, room, nights, still to pay (to collect / still to pay), WhatsApp (Call without WhatsApp), and for
  leavers Next guest the same day or Free after. Diet and allergies only when given, as tags, with the person's first
  name when the stay has several; "No diet given" is gone. It now shows phones: only admins and the hospitality lead
  open Bookings, and they read phones in Contacts already.
- On a phone the three Bookings tabs fit 375px without scrolling sideways; WhatsApp is a round icon button.
- **Not there yet:** no arrival time is saved anywhere (nothing asks for it; `stay_contacts.arrival` is empty), so the
  time shows only once something fills `arrival.time`. No departure time exists either.
No migration.
