---
bump: minor
title: Booking a stay uses the screen on a desktop, and shows the nicest places first
public:
  - On a computer, booking a stay uses the whole screen: the places four a row, then each question on the left and your answers on the right, with Continue right under them. On a phone nothing changes.
  - The nicest places come first: whole cabins and houses, then private rooms, then dorm beds.
---
Sonia, 28 Nov, looking at `/book` on a desktop: "this should be desktop size on desktop and mobile maintained as the
most likely way people will be looking at it", and "also show the nicest accommodations first". Decision #118. Only
with `"stays": { "requests": true }`; no migration.
- **Desktop** (`m20-stays/book.css`, from 1024px; `BookFlow.tsx` wraps the mark, step, title and help in `.sb-intro`
  and the answers in `.sb-content`): up to 1320px wide. The place step is a gallery, its title across the top and the
  places four a row; every other step is two columns, the question on the left, the answers on the right with Back and
  Continue right under them. Answers keep a readable width (640px); the calendar shows two months; Check and send's
  rows sit in two columns under a larger photo. Still one screen per step (#102): only the answers scroll. Under
  1024px (phones, tablets) nothing changes. Finish booking and the private page keep their width.
- **The nicest first** (`m20-stays/book/kinds.ts › nicestFirst`, used by `kindInfos`, so the place cards and "Free on
  these dates" agree): whole places (a kind with the `cabin` tag: glass houses, the bamboo house, cabins), then private
  rooms (`private-room`, or no tag), then dorm beds (`dorm-bed`); within each, the highest price a night first (from a
  week or month price when there's no night price), then the kind with more places, then the name. Read from each
  place's tags and prices, never from names.
