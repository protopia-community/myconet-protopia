---
bump: patch
title: Stay emails show the logo and the place's photo again, and buttons answer at once
public:
  - Emails about a stay show the community's logo and the place's photo again.
  - "Send" on I paid and "Checked" on a stay's page answer at once: the emails go out right after.
---
Two follow-ups from the coordinator's whole-journey test.

**Images.** Since the spam fix, emails showed images only from the portal's own address, and the logo and place photos
live on Supabase storage. New route `/email-img/[...path]` (`web/src/app/email-img/[...path]/route.ts`, logic in
`m20-stays/lib/email-images.ts`) streams a file of the public `branding` bucket with a week's cache, only when it is
the community's mark (`NEXT_PUBLIC_BRAND_MARK`) or a place's photo (`booking_items.photo_url`, read with the anon key);
anything else is a 404, so it's never an open proxy. `email-layout.ts` rewrites those URLs to the portal's address.
The other spam-safe choices stay (no hidden text, one link).

**Speed.** The stay routes sent their emails before answering ("Send" on I paid and "Checked" took 6–8 s).
`sendStayMessage` and `tellBooker` now run after the response (`afterResponse` in `m20-stays/lib/mail.ts`: Next's
`after()`, the Worker's waitUntil under OpenNext); `sendStayMessage(…, 'team', …)` looks up the team then too. A send
that fails, or anything that throws before it, is still logged on the stay as "email not sent". The daily job keeps
waiting (`{ wait: true }`): nobody waits on it and it sends many. No migration.
