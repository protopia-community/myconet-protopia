---
bump: patch
title: Booking a stay on a computer keeps the place photos' shape and more margin
public:
  - On a computer, the places' photos keep their shape again and the booking keeps a margin around it instead of filling the screen.
---
Sonia, 28 Nov, looking at the place step on a desktop: "we dont want them horizontal in dimensions / change the ratio of
height and width to what it was before / we do not want the whole screen to be filled - we can maintain more margin for
the whole booking wizard on desktop". Decision #121. Only with `"stays": { "requests": true }`; no migration.
- `m20-stays/book.css`, from 1024px: a place photo is 16:10 (as before #256; it had been a height from the screen over
  the full card width, 370x116 at 1280x720). The place step is as wide as three cards whose photos still fit two rows:
  photo height = (screen height − 271px) / 2 − 131px, at most 230px (at 760px tall or less the card's one-line
  description goes: − 114px). The whole wizard is at most 1080px wide (was 1320); the two-column steps 320px + 660px.
- Measured: 1280x720 photo 174x109, 1440x900 291x182, 1536x864 262x164, 1920x1000 300x188, all 1.60, all six cards and
  Continue on the screen with nothing to scroll; 1366x650 scrolls the page 35px. Phones unchanged.
