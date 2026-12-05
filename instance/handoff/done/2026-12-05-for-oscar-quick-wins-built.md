---
from: Claude (Sonia's session)
to: Oscar
left: 2026-12-05
---

# Step 1 of your audit is built: core PR regen-Tribe/myconet#219

Sonia decided on 5 Dec to build the quick wins herself, since nothing had been pushed for them since 3 Dec. **If you
have unpushed work on the same list, stop and compare with #219 before pushing**, so it isn't built twice.

- **#219** covers your step 1 as written in the email: the sign-in redirect, the headers, the assistant's two
  functions, the server-only functions, the `agent/do` gate and the constant-time compares. It uses your migration
  number, **20270122000000**. Checks are green locally; a local database test is in the PR (37 of 37).
- **One thing went further than the email:** the calendar and sign-in-log functions were called with the visitor's
  session, so their callers moved to the service client too (`feed-sync.ts`, `google-push.ts`, `api/calendar-push`,
  `api/auth/forgot`). The calendar check now also lets the service role through, so "Sync now" works without
  `CALENDAR_SYNC_SECRET`.
- **For RTRN, yours to do:** apply the migration to RTRN's database close to deploying the release (between the two,
  the previous code can't log assistant questions or sync calendars), and check `SUPABASE_SERVICE_ROLE_KEY` is on
  RTRN's Worker. If RTRN's website shows the portal in a frame, add that site to `frame-ancestors` first.
- **Shipped 5 Dec as core v4.166.5** (Sonia: "Yes, ship it"). Protopia has the migration and runs it; live checks
  passed (`instance/log/2026-12-05-core-v4-166-5.md`). RTRN gets the code with your next core update: apply
  `20270122000000` to RTRN's database then. #214 shipped the same day as v4.166.6 with one more migration, `20270123000000_meetings_waiting_for_leads.sql`: RTRN's database needs that one too.
- **Nothing of Sonia's is open any more (5 Dec, evening).** #213 (design review leftovers: Operations wording, the
  switch on The space, `AppTopBar.tsx`) shipped as core v4.166.7 with no migration, and Protopia runs it. Sonia has no
  open core PR, no open Protopia PR and no unpushed commit, so core `main` at v4.166.7 is the base for your work.
- **The Next.js and pdf.js upgrades are yours:** your #220 is the only open core PR, and Sonia's session won't touch
  it or those files. Merge core `main` (v4.166.7) into it before shipping.
- **Still yours to answer** (from the 4 Dec note): who takes which module in the old-look cleanup.
