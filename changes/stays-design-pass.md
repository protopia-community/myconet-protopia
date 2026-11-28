---
bump: minor
title: People and Bookings, made clear: one colour per status, a grid like Airtable with a side panel, a simpler calendar
public:
  - Every status has one colour, used the same way in the pills, the filters (which are the legend), the Pipeline and the Calendar.
  - Applications to review is a horizontal strip of compact cards; Contacts is a grid with groups, a filter bar and columns you can widen; clicking a person opens them in a side panel with their stay, actions and log.
  - Bookings opens on the Calendar with one filter row (month, room type, show requests, legend) and rooms grouped by type with free beds; rooms, tools and spaces are under Manage places.
  - The team can say where someone is when the bookings are wrong: on site, away, or a test account (left out of every list), with a note.
---
Sonia's review of the live People and Bookings (28 Nov): "the bookings - the way it is organized doesn't really make
sense to me with the filtering. people - the desktop slice the 'to review' should be horizontal slice instead of
checking the whole thing, also the organization of the legend / filtering with color coding should be more clear, and
the database should also look much nicer like airtable". Decision #116. Only with `"stays"`; no migration.
- **Status colours** (`m20-stays/admin/status-ui.ts`, `status.css`): one per status (Asking blues, Booked yellow to
  teal, Here a solid violet, Done greys and reds) in `StatusPill`, the phase-grouped chips (the legend), the Pipeline's
  columns and the Calendar's bars.
- **Applications to review**: a strip of compact cards (name, status, dates and room, the one action), sideways on
  computers, a short list on phones; a card opens the person.
- **Contacts, a grid** (`SheetTable`): sticky header and first column, thin lines, compact rows with hover, avatars,
  status and type as pills, columns to hide and widen (dragging a header edge; remembered), **Group by** status, type or
  arrival month, and a filter bar ("Type is … · Arrival in … · Group by … · Sort by …"). Export, Sheet view, Cards and
  every action stay.
- **Side panel** (`PersonPanel`): opened from a grid row, a strip card or a Calendar bar: who, the stay, every action
  (the row's own), **Where they are** and the stay's log; **Open full page**.
- **Where they are** (member tiers' `public.presence`, `set_presence`): shown on the row and in the panel, set there to
  From bookings · On site · Away · Test account with a note (logged by `set_presence`). Test accounts are left out of
  Contacts' lists and counts (a "Test accounts" chip shows them) and of the Pipeline.
- **Bookings** (`CalendarBoard`): the Calendar is the page: month arrows · Rooms (Cabins, Private rooms, Dorm: female,
  Dorm: male) · Show requests · a legend; rows grouped by room type with free beds per night; bars in their status's
  colour open the side panel. Arrivals and Contributions stay tabs; Rooms and Tools & spaces are under **Manage places**.
