---
bump: patch
title: The stay page on a phone: the Log without its own scroll box, values clear of the assistant button, Stayed before as a row
public:
  - On a stay's page the Log shows the newest five lines with Show all, instead of a small scroll box inside the page.
  - On a phone, labels wrap so the values start further left, clear of the round assistant button.
  - Stayed before is a row like the others in About them.
---
From the planning session's phone check of the team's stay page (`/admin/stays/<id>`) at 375px:
- **Log** (`StayPage.tsx › Log`, `stays-admin.css`): the list was its own 420px scroll box inside the scrolling page,
  which traps the thumb on a phone. Now it shows the newest 5 lines and **Show all N** (then Show fewer), on every
  screen, with no inner scroll.
- **The assistant's round button** (core, fixed 52px at the bottom right, above the tab bar on a phone; not changed):
  measured with fake data, the page already ends clear of it (at 375 the last card stops 180px above it, at 1280
  137px) and no button sits under it at the end, so no extra bottom space was needed. What it covered was values
  passing under it while scrolling: a long label (Daily work for their own projects) made the label column wide and
  pushed Volunteering's values to x=243–313, under the button (x≥303). On a phone (<640px) the label column is now at
  most 36% and labels wrap, so values start at x=156 and short ones end well before the button. A long value or the
  full-width Amount received field can still pass under it while scrolling, as on any page.
- **Stayed before** in About them was a bigger full-width line; it's now a label and value row in the list above it.
No migration.
