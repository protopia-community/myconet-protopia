# 2026-11-28 — People count in the menu, new stay emails, a photo on the booking (PRs #258, #262, #261, live)
- Sonia: "Yes, ship them". Coordinator session; each PR had the newest main merged in, lint 0 errors, tsc clean.
- #258: a count of stay requests waiting for review beside People (admins and the hospitality lead), and their next
  step points to People. LOCAL-CHANGES conflict, both kept. Merged 914fcefd.
- #262: one email layout for guests/members (summary card, one button, what happens next) and team emails made for
  acting fast. Conflict with #256 in `lib/messages.ts`: kept #262's version (it reads `no_whatsapp` from the stay's
  facts); removed the two extra arguments #256 passed in `/api/stays/request` and an unused helper. Merged 9f110887.
- #261: optional photo on "Tell us about yourself". Migration `20270114000100_stay_photos` (private `stay-photos`
  bucket, team-only read, `stay_people.photo_path`): policies proven locally (16/16), dry run on live (rolled back),
  applied and recorded in `schema_migrations`. Merged fadd2487.
- Deployed fadd2487 (Worker 89e31707). Checked live as admin: People shows 1, the next step says "1 stay request",
  Your stay says "You're here"; no console errors. Emails and the photo upload not yet sent or tried live.
