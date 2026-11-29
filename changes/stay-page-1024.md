---
bump: patch
title: "Stay page: fits a 1024-wide screen, phone numbers grouped"
public:
  - A stay's page fits a 1024-wide screen - the money's amounts no longer break one digit per line.
  - Phone numbers read grouped (+506 6000 1234), as in the booking form, and "Own job or projects" matches the booking's question.
---
The journey re-test after #319 (29 Nov).
- The stay page at 1024 wide: Deal and payment's labels stop at 42% and wrap, amounts never break (they broke one digit
  per line), inputs may shrink (`stays-admin.css`).
- Phone numbers grouped as the booking form does (`book/PhoneField.tsx › showPhone`) on the stay page, the side panel
  and People's grid (the export keeps the plain number).
- "Daily work for their own projects" is "Own job or projects", like the booking's question (stay page, side panel,
  Add a stay).
