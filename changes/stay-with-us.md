---
bump: minor
title: How people find booking: Stay with us on the Welcome, the Dashboard and the menu; Your stay once booked
public:
  - The Welcome screen offers two ways in: Stay with us (book a stay) and Join the portal, plus Sign in.
  - Members with no stay coming up see Stay with us first on the Dashboard and in the menu; once they've booked, Your stay shows where it stands, the dates and the room, and opens it.
---
Sonia, 28 Nov: "when sent direct link to book (from the website) it takes them straight to the booking form; when on
the portal as a new user they should have an option to 'stay with us' or 'join the portal'; for portal members that
are not booked for a stay - we should have a button to 'stay with us'". Only with `"stays": { "requests": true }`;
without it nothing changes.
- **`/book` unchanged**: the website's link still opens the form directly.
- **Welcome** (joining at once, `/` and `/join`; `m05-join/JoinNow.tsx`): two choices, **Stay with us** (→ `/book`,
  with `?via=member:<name>` when an invite link brought them) and **Join the portal** (→ Sign up), each with one line,
  then "Have an account? Sign in · Look around". The picture gives way so it fits a 667-tall phone without scrolling.
- **Dashboard** (`m00-dashboard/DashboardV4.tsx`): the first card is **Stay with us** with no current or upcoming
  stay, else **Your stay** (in the guest's words: Request sent, On the waiting list, Confirmed: finish booking, You're
  coming, You're here; dates and room). The four "Plan a stay" rows it replaces are gone.
- **Menu** (`core/lib/nav.ts`, `MenuV4.tsx`): **Stay with us** under You (visitors too); **Your stay** → `/stay/me`
  once they have one (`layout.tsx` reads it, `MenuState.hasStay`).
- **`/stay/me`** (`app/stay/me/route.ts`): a signed-in person's current or next stay opens on its private page with a
  fresh private link (the emailed one keeps working); no stay → `/book`. Only stays they're on (RLS `my_stay`).
  `m20-stays/lib/my-stay.ts` (`loadMyStay`, `myStayLine`) and `m20-stays/StayCard.tsx`.
- **Words** (LEXICON): Stay with us, Your stay, Join the portal. "Plan a stay" becomes Stay with us on the space page,
  joining's "You're in" and the stay's source line; a room's pop-up keeps **Plan a stay here**.
