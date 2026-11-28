---
bump: patch
title: Stay with us is a real button, for who's looking
public:
  - Stay with us is now a button everywhere: at the top of the menu, under the top bar on a phone, first on the Dashboard and on the Welcome.
  - People who haven't joined see Join the portal and Stay with us; members with no stay coming see Stay with us; members with a stay see Your stay with its dates.
---
Sonia, 28 Nov (after #238): "we also need a better way to display stay with us - it is a button, should show up as
such. And for people that have not joined there should also be a button prompting them too. People that joined but are
not currently booked to stay should see the stay with us button." Only with `"stays": { "requests": true }`.
- **Who sees what** (`m20-stays/lib/my-stay.ts › stayCta`): not signed in or explorer: **Join the portal** (primary,
  → /join) and **Stay with us** (secondary, → /book); joining member and up with no current or upcoming stay: **Stay
  with us** (primary); with one: **Your stay · 10–24 Jan** (secondary, → /stay/me). Staff by their own stays.
- **One component** (`m20-stays/StayButtons.tsx`, the v4 Button, one row that wraps): the menu's top area under the
  next step (a bed icon in the slim menu); on phones (≤ 768 px, where the menu is a sheet) a strip under the top bar,
  except on the Dashboard and in Admin; the Dashboard's first row (replaces #238's card); the Welcome's two ways in
  are pill buttons (Join the portal first).
- The menu's "Stay with us / Your stay" row from #238 is gone (the button replaces it). `MenuState.cta` replaces
  `hasStay` (layout.tsx).
