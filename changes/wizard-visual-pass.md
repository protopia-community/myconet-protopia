---
bump: minor
title: Booking a stay, nicer screens: country code, Who sees you, a summary to check
public:
  - Each screen of booking a stay has its own mark and step count, bigger choices and people shown as cards.
  - Your WhatsApp is two fields, the country (Costa Rica first) and the number.
  - Said yes to work exchange before? A box opens to tell us where, and for how long.
  - Who sees you is its own screen: your name is visible to members on site, and your profile is shared unless you make it private.
  - Check and send is one summary card with a photo of your place.
---
Sonia, 28 Nov, on the booking wizard (handover 5.A item 4): "experience: if Yes, open a panel to explain it", "WhatsApp:
country code, then number", "'Who sees you' as its own slide: shared by default, click to make private … your name will
be visible to members on site and you choose what else is shared from your profile", and "in general all slides of
wizard should be nicer", more visual, with Check and send as a summary card. Decision #117. Only with
`"stays": { "requests": true }`; no migration.
- **Experience** (`m20-stays/book/BookFlow.tsx`): a Yes opens "Tell us about it" (where, and for how long). Saved in
  the same answer as before, `answers.exchange_experience`, as "Yes: …" (or "Yes" / "No"), so the stay page shows it
  under "Work exchange before"; the private link reads it back into both fields (`book/private-server.ts`).
- **WhatsApp** (`book/PhoneField.tsx`): the country's code (a native list: Costa Rica +506 first, then common ones, then
  A to Z) and the number. Saved as one `+50688887777`, as before, so the server check (`lib/input.ts › cleanPhone`),
  the stay page and wa.me links are unchanged. A number typed with its own `+` or `00` wins over the list; a leading
  0 is dropped. Check and send shows it as "+506 8888 7777".
- **Who sees you** (no account only): its own screen after Tell us about yourself: the name card ("Members on site
  see your name") and **Show me to other members**, on by default (was an unticked box), tap to make it private. Saved
  in `answers.show_profile` as before. The words live in `core/lib/who-sees.ts` and match the profile's eye (PR #243);
  joining at once's last screen shows the same line under its switch (`m05-join/JoinNow.tsx`).
- **The look** (`m20-stays/book.css`): a stepped track, a mark per screen (one icon on a pastel round) with
  "Step n of N", tiles for yes or no, number tiles for the hours, a segmented control for daily work and experience,
  people as cards with an initial, dashed add buttons, Back and Continue with arrows. **Check and send** is one card:
  the place's photo, name and estimate (whole dollars) on top, then a row per answer with its icon and Change. Still one
  phone screen per step (#102); Finish booking's screens are unchanged.
