---
bump: minor
title: Special events show a photo with line drawings in the calendar's list
public: In the calendar's List view, special events (a party, a movie night, a sharing circle) show a photo of the place with three hand-drawn pale yellow drawings for what happens there. The daily rhythm stays a slim row.
---
Sonia, from the "Calendar directions" mock-up (option "One line, big, cut by the corners"): a full photo with
three thin pale yellow line drawings, all one size, along a loose diagonal, the first and last cut off by
opposite corners of the photo; half the events mirrored. Design decision #158.

- **Off until a community sets themes**: `"events": { "themes": [{ "words", "photos", "drawings" }] }` in
  `instance/config.jsonc` (`NEXT_PUBLIC_EVENT_THEMES`, `web/scripts/instance.mjs`; documented in
  `instance.example/config.jsonc`). An event that isn't daily or a board task takes the first theme with one of
  its words at the start of a word in its title or category; the photo is picked by title, so a repeating
  event keeps it. No themes, or no match: the card is as before.
- `m14-events/lib/drawings.ts`: 22 drawings (silhouettes turned into one line by an SVG filter) and the corner
  layout. `lib/themes.ts`: the config and the matching. `CalendarReview.tsx › EventCard` takes an optional
  `cover`; only the List view (`CalendarViews.tsx › ListView`, and the phone's See all) passes it. Styles in
  `calendar-review.css` (`.evr-card--photo`): the photo on the left at 232px, on top on a phone.
- No migration, no new secret.
