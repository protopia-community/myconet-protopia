---
bump: patch
title: The booking says what the apprentice program is
public:
  - Booking a stay, the step about giving time shows the apprentice program as a card under the two choices, with what it is, its price and its facts. Tap it to read more and apply.
  - The first step's line about the program now says who it's for, and that apprentices don't need to pick a place.
---
Sonia, 10 Dec: "some people may not know what the apprenticeship is". The booking (`m20-stays/book/BookFlow.tsx`)
already pointed to the program twice, on the place step ("Here for the apprentice program? Read about it") and at
the bottom of the hours step ("Want to become an apprentice? Read about it"), and neither said what it was.

- **Hours step:** the line becomes a card (`.sb-apcard`, `book.css`) under "Yes, I'd like to" and "Not this time":
  "Or go further: the apprentice program", the first sentence of `stays.apprentice.summary`, the price a month
  (`perMonth`), and the facts from the same settings ("6 months minimum · 3–5 people · scholarships"). The whole card
  opens the program's screen as before; "Back to my booking" still returns to the step with every answer kept. Quieter
  than the two choices: a white card with a thin green edge, no fill.
- **Place step:** "Coming for 6 months or more to learn and lead? You don't need to pick a place: see the apprentice
  program", with a sprout (no months set: "Here to learn and lead?").
- A community without `stays.apprentice.summary` sees no card, as before (only the plain "Read more" link when a
  `url` is set).

No migration, no new setting.
