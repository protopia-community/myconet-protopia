---
bump: minor
title: A stay's page in sections, and clearer stay emails
public:
  - A stay's page is in sections: About them, Contact, Accommodation, Volunteering, Deal and payment, Next step, Log, with the one next action at the top.
  - The team's email about a new request never goes to someone on that stay, and says the place as chosen and where they heard of us.
  - Estimates in the booking are whole dollars.
---
Sonia's own live test (PROTO-3910). Stay page (`m20-stays/admin/StayPage.tsx`): header with status, dates, nights,
code, the next action, WhatsApp and More; Confirm or decline folded in Deal and payment. Emails: `sendStayMessage`
leaves out everyone on the stay from team emails (not the morning summary); "Female dorm, any bed" when no bed was
chosen; "Instagram (they said)" from the typed answer (`show.ts › heardLabel`); a plain body; the guest's request email
in two lines. Wizard estimates rounded. No migration.
