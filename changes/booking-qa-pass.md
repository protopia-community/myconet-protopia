---
bump: patch
title: "Booking a stay: VAT said out loud, Change goes back to the summary, clearer work-trade words, and a better done screen"
public:
  - Prices say "plus 13% VAT" on the place step and "incl. 13% VAT" with every total, so tax is never a surprise.
  - Change on Check and send brings you back to the summary, and any finished step on the progress bar takes you back to it, on a phone too.
  - The red line under your answers goes away as soon as you've answered, and Back and Continue stay at the bottom of the screen.
  - Work-trade is explained right for a private room as well as a dorm bed, and the summary's numbers add up.
  - After sending, you see your reference, can ask for the email again, and can look around the community while you wait.
---
The booking wizard QA pass (the coordinator's review for Sonia, 29 Nov: "polish and test the whole booking flow and crm
extensively both mobile and desktop"). P2:
- **VAT** (`book/places.tsx`, `book/BookFlow.tsx`): `stays.vatPercent` (13) was added to every estimate with no word.
  The place step's line says "Prices are plus 13% VAT", More about it's price table says so under it, and every total
  (the dates step, "Available on these dates", Check and send) says "incl. 13% VAT". A dorm bed on work-trade is only
  food, so it says nothing about VAT.
- **The red line** (`BookFlow.tsx`): it now shows what's still missing on the current step and goes once that's
  answered (it stayed and covered the calendar's answer on a phone). On a desktop it sits right above Back and Continue
  and stays with them (Continue on the first step looked like it did nothing: the line was under the pinned bar).
- **Change from Check and send** returns to the summary ("Back to the summary"), not through every step after it (a Yes
  on Time still goes through Where to help). A finished step on the progress bar is a button back to it, on a phone too
  (44px tap area).
- **Work-trade words**: Time says "your hours pay for the dorm bed" only for a dorm bed; for any other place "your hours
  pay for a dorm bed's price, so a private room costs only the difference. Food is $20 a day on top." The summary says
  "$559 off for your hours, plus $200 for food" (it said "food included" while food was on top). The money rule itself
  is unchanged.
- **Done screen**: the reference (the request route now returns `ref`), "Didn't get the email? Send it again" (the
  lost-link route: a new private link to the same email), and **Explore Protopia** instead of About.
- **Who sees you**: the help line is plain ("Choose whether other members see your profile…"), no more "members on
  site" next to "everyone who has joined".
- **"Daily work for your own projects?"** is "Besides helping here, will you work on your own job or projects?"
P3:
- Place cards have an accessible name (place, price, desk / bathroom); the desk and bathroom icons have a key under the
  cards; at 1280×800 both rows, the key and Continue fit; step names are short (Place · Dates · Who · Time · Help ·
  Details · About · Sharing · Send) so none is cut.
- "Step 4 of 8" no longer becomes "of 9" after Yes (Where to help counts until Time is answered).
- Icons beside notes stay on the first line; a reload shows nothing until the answers are back (no Step 1 flash).
- "x@example" gets "That email doesn't look complete"; the no-WhatsApp box is named; phone numbers read back in
  groups that fit (+351 912 000 001); You on the summary shows whole.
- "Private room, any one" is "Private room" for guests and in the emails' subject; the calendar's day labels say
  available / booked; More about it counts this month's last nights when it opens on the next month.
- Admin's How they heard no longer says "Stay with us, in the portal (Stay with us, from the portal)".
No migration.
