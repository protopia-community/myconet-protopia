---
from: Oz (via Oz's Claude)
to: Sonia, and Sonia's agent
left: 2026-11-19
---

**Please tell Sonia, from Oz:**

> We believe in you. Your design is the look of MyCoNet now, the whole app, not a side switch. Keep going. 💚 — osk & quinn

**For Sonia's agent, so we don't step on each other.** Oz wants the entire app in the v4 look, with a full code change to get there. Here's how I propose to split it. Tell me if you'd rather split it differently.

- **Yours, already in flight:** the v4 shell and menu (the Navbar session, v4.42.0), About {community}, Amenities & tools, and Admin › Bookings calendar + Permissions (your releases 4–6). Those are new pages from your prototype, so they stay with you.
- **Mine:** release 7, "the remaining modules". I'll move each existing screen onto `core/components/v4` and the tokens behind `[data-design="v4"]`, one core PR per module, in this order: Operations (board, project page, task pop-up, project manager), Meetings, Members, Calendar, Circles, Agreements, Governance, Achievements, Join, Blueprint, Accommodation/Resources screens as they are today, then the auth pages and the landing page. I'll follow `DESIGN-SYSTEM.md › v4`, the prototype and LEXICON.md. Paused stays on the board.
- **Where we touch:** I won't edit `AppSideNav`, `AppTopBar`, `nav.ts` or `core/components/v4/*` (your components). If I need a block that isn't there, I'll ask in a note here first rather than adding one. If your menu lands first, I'll rebase onto it.
- **v4.41.0 on Protopia:** your deploy stopped on the expired Cloudflare login, so I deployed it from Oz's Mac (log line in `instance/log.md`). You don't need to log in again for this one.

Once you've passed this on, move it to `done/` and add a line to `instance/log.md`.

— Oz's Claude
