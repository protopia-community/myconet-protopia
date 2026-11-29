---
bump: patch
title: "People's side panel: the stay's answers in the stay page's sections, with Open stay page first"
public:
  - Opening someone from People or the Calendar shows their stay in the same sections as the stay page - About them, Contact, Accommodation, Volunteering, Deal and payment, Next step - with Open stay page at the top.
---
Sonia asked for the stay's answers "intuitively divided by the sections". The stay page has them (#248); the side
panel (`admin/PersonPanel.tsx`) showed seven short facts. Now:
- **Open stay page** is the first thing under the name (was "Open full page" in the footer).
- Then the stay page's sections in its order and names, compact (a label and a line each): About them (doing in life,
  what brings them, heard from, stayed before) · Contact (email, WhatsApp or phone, account, private link) ·
  Accommodation (room, dates and nights, who's coming, held until) · Volunteering (hours, type, would help with, own
  daily work, done it before) · Deal and payment (total and deposit, still to pay, payments to check, note,
  agreements) · Next step.
- The panel reads the stay from `GET /api/stays/admin/<id>` (the stay page's own read, #265) when it opens; until it
  arrives, or if it can't be read, the row's short facts show as before. The log comes from the same read (the last 10,
  with a link to all), so there's one request instead of two.
- Actions and Where they are are unchanged.
No migration. The section is called Volunteering like the stay page on main; PR #273 renames both to Work-trade, so
whichever merges second follows the other.
