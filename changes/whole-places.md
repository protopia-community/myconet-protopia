---
bump: patch
title: Booking a stay shows each glass house as its own place
public:
  - Each glass house has its own card, photo, price and calendar of free nights, and you book that house, not "any glass house".
---
Sonia, 28 Nov, after seeing the place cards live: "glass houses should show up as separate rooms". Only with
`"stays": { "requests": true }`; no migration.
- **One card per whole place** (`m20-stays/book/kinds.ts › groupKinds`): a kind is whole places when any of its places
  has the `cabin` tag (the glass houses, the bamboo house); each of its places is then its own card under its own name
  ("Glass house 1", "Glass house 2") with its own photo, description, prices, More about it and calendar, and choosing
  it asks for that place. Shared kinds (private rooms, dorm beds) stay one card per kind. "Free on these dates" lists
  the same cards. Read from the tags, never from names.
- **Nicest first** (#118) is kept: every card of a whole kind counts as whole; at the same price, places whose kind has
  more of them come first, so the two glass houses stay together, before the bamboo house.
- **Named exactly**: Check and send and the team's email say "Glass house 2" (`kinds.ts › chosenLabel`, used by
  `BookFlow.tsx` and `/api/stays/request`); a shared kind still says "Female dorm, any bed". The email reads "in Glass
  house 2", without "the" (`lib/messages.ts`). The stay record (`item_id`), the stay page and the private page already
  named the place itself.
- **Answers kept from before** that still say "Glass house" fall back to the house they had.
- **Data**: on 28 Nov Glass house 1 had no tags and Glass house 2 had `cabin`. Glass house 1 is treated as whole
  through its kind; adding `cabin` to it (Bookings › Manage places › edit the place › tags) makes the data match.
