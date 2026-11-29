---
bump: patch
title: "Booking a stay: a steady step count, prices never cut off, photos that load fast"
public:
  - The step count stays the same whatever you answer, and the progress bar has a segment for every step it counts.
  - Place cards show the whole price on a laptop; the Desk and bathroom marks sit on the photo.
  - Back and Continue stay in the same place on every step.
  - Check and send shows everything you wrote, without "…" and without gaps.
  - A place's calendar opens on its first month with an available night.
  - Place photos load as small copies, so the cards and the summary appear right away.
---
The coordinator's re-test of the booking wizard after the QA pass (29 Nov), the seven leftovers. Decision #145.
- **Step count**: the bar and "Step 4 of 9" count the same screens (`shownSteps` in `BookFlow.tsx`). Where to help keeps
  its place after Time; after "Not this time" it's a dashed, struck-out segment ("skipped"), so the total no longer
  drops from 9 to 8, and a phone's bar no longer shows 8 segments under "of 9".
- **Place cards** (`places.tsx`, `book.css`): from 640px the marks sit on the photo's bottom-left corner (`.pl-card__pic`),
  so the price has its own line ("from $100/nig…" at 1024 and 1280); on a phone they stay beside the price. The gallery's
  card names are 15px with 2px more room ("Female dorm bed" was 1px short at 1024).
- **Back and Continue** no longer jump about 220px sideways after step 1: on the place step only the title and cards take
  the gallery's width (`--pl-w`), centred; the steps track and the bar keep the width of every other step.
- **Check and send** on a desktop: only Dates and Coming share a row; Work-trade, About you and Your account take the
  card's width and are shown whole (`full`), so nothing ends in "…" and no cell is left empty.
- **More about it**'s calendar opens on the first month with an available night (it opened on December when 29 and 30
  Nov were available).
- **Photos**: `book/Thumb.tsx` loads place photos through `/_next/image` at 256, 384 or 640px (`srcset`, `sizes`), made by
  the Worker's IMAGES binding (`wrangler.jsonc`, OpenNext) and by `next dev` locally; the 1600px originals were loaded for
  150px cards. Used on the place cards, the "Available on these dates" list and the summary card (Check and send, Finish
  booking, the private page). If a small copy fails, the original loads instead.
- **Turnstile**: the script is added once per page and the widget rendered once per opening of Check and send (the
  console said "already loaded / already rendered" after going back), in the light theme (live showed a dark box in the
  light card).
No migration, no secret.
