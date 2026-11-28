---
bump: minor
title: Booking a stay starts with the place, with everything about it, then the dates
public:
  - Booking a stay starts with where you'd like to stay: one card per kind of place with a photo and a price, and "More about it" for the photos, what's included, prices and where it is on the land.
  - The calendar then shows when that place is free. If it isn't free on your dates, you see what is, or change the dates, or choose another place.
---
Sonia, 28 Nov, looking at the live room step: "people should be able to see all about the accommodation first - popup
with more info, photos etc. And maybe we should let them choose accommodation first and then dates - then if it is not
available - show me available in those dates - or choose again accommodation". Only with `"stays": { "requests": true }`.
- **Step 1, "Where would you like to stay?"** (`m20-stays/book/places.tsx › PlaceCards`): one card per kind (the
  place's name without its number), cheapest first: photo, one line of its description, "from $X a night", and **More
  about it**.
- **More about it** (`PlacePop`): the photo strip (the cover and `booking_items.photos`, `PhotoStrip`), the description,
  what's included (from the tags and capacity: whole cabin, private room or shared dorm, women or men only, sleeps,
  bathroom, how many), prices a night, a week and a month (one person and two), where it is on the site map (its pin),
  and **Choose this**. One screen on a phone, scrolling inside.
- **Step 2, "When would you like to come?"**: the calendar shows the chosen kind only: a night is taken when every bed
  or room of the kind is (`kinds.ts › fullNights`); the estimate shows under it.
- **Not free on those dates** (`NotFree`): one line, then "Free on these dates" (the other kinds with their estimate,
  one tap to switch), **Change dates**, **Choose another place**, and **None of these work for me** (the nothing-free
  path with one line of what they'd like; also on step 1).
- A bed or room number is never asked: a free one of the kind is sent and the team picks at Confirm. `?room=` opens
  with that kind chosen, `?from&to` with the dates. Answers are kept on reload; the place is checked again against the
  dates every time, so out-of-date saved answers can't send a taken bed.
- `book-server.ts` also reads the photos, tags and map pins (on their own, like the space page) and the site map.
