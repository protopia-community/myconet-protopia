---
bump: patch
title: Booking asks for your WhatsApp when the number we have can't be used
public:
  - Signed in, booking a stay asks for your WhatsApp again when the number on file has no country code, instead of stopping at Send request.
---
Sonia's live test, signed in: the wizard skipped the WhatsApp screen because a number was on file (from an earlier
stay's contact), then Send request said "We need your WhatsApp or phone number, with its country code" with no box to
type one. The number on file had no country code (an older contact), which the server refuses. The screen is now
skipped only when the number on file is a whole +number; otherwise it shows, filled with what we have.
`m20-stays/book/BookFlow.tsx`. Only with `"stays": { "requests": true }`; no migration.
