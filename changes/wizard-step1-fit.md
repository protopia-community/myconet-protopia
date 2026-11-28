---
bump: patch
title: Booking a stay on a desktop scrolls, and the places fit the screen with clear names
public:
  - On a computer, booking a stay always scrolls when it needs to, and Back and Continue stay at the bottom of the screen.
  - The places show three a row and fit on a laptop screen without scrolling.
  - A card for several places says so: "Private rooms", "Female dorm bed".
---
Sonia, testing `/book` live on a desktop (about 1900x1000): "i cannot scroll down / also make it 3 each row / fully
visible on the page without scrolling / when it is multiple beds/rooms in one card make it clear 'Private rooms' 'Female
dorm bed'". Decision #119. Only with `"stays": { "requests": true }`; no migration.
- **The bug** (`m20-stays/book.css`): from 1024px the step was a fixed-height grid and only the answers box scrolled. On
  step 1 that box was 52px shorter than its cards, with no visible scroll bar on a Mac, and the wheel over the margins
  or the bar did nothing, so the second row looked cut off. Now the step grows with its answers, the page scrolls and
  Back and Continue are pinned to the bottom of the screen (sticky), on every desktop step. Phones and tablets (under
  1024px) are unchanged.
- **Step 1 fits the screen**: three places a row; the photo's height comes from the screen's height
  (`clamp(96px, calc((100dvh - 296px) / 2 - 96px), 260px)`), so both rows, the title and Continue fit from 1280x720 up.
  The title is one compact block, More about it sits on the price's line, and None of these work for me sits in the bar
  beside Continue (`BookFlow.tsx`; the phone keeps it under the cards). Measured: 1280x720, 1440x900 and 1920x1000 fit
  with nothing to scroll; 1366x650 scrolls the page 14px, and the wheel over the side margin scrolls it.
- **Clear names** (`m20-stays/book/kinds.ts`): a card for several places says so, from the data: several beds (the
  `dorm-bed` tag) "Female dorm bed", several rooms the plural "Private rooms"; a whole place keeps its name (Glass house
  1). The same name in More about it and Free on these dates; sentences use one of it ("A private room is free",
  "A female dorm bed isn't free on all those nights"). Check and send and the team's email say "Female dorm bed" or
  "Private room, any one", and the email reads "in a female dorm bed", "in a private room", "in Glass house 2",
  "in the Bamboo house" (`lib/messages.ts`).
