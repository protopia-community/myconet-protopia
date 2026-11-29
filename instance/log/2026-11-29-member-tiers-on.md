# 2026-11-29 — Member tiers on (Sonia)
- Sonia said go: "Yes, both" (29 Nov), after #278. `"tiers": true` in `instance/config.jsonc` and
  `community_settings.member_tiers = true` on Protopia's database, then deployed. My own deploy stopped twice because another session's build was running in the same checkout; the
  tiers went live with the v4.155.2 deploy at main 1022116c (it includes the tiers commit 5c2bed2e; built with
  `NEXT_PUBLIC_MEMBER_TIERS=1`).
- Before: `private.stays_from_bookings(false)` found no room booking without a stay (32 already stays); the 9 people who
  left in the last week are all marked Left; nobody is still "on site" past check-out. Nothing imported.
- Checked in a rolled-back transaction on the live database (two throwaway accounts, removed by the rollback): visitors
  get the two numbers (12 on site, 12 members); the test explorer is an Explorer and sees no names; a member on site
  sees the 12 on site with photos where allowed; a member away (extended community) sees the same names, with fewer
  photos.
- Live, signed out: Welcome says "11 on site now · 10 members"; Members shows a visitor the two numbers and "Join to meet
  the people behind the numbers". Not checked on screen while signed in (explorer, on site, away): needs a test sign-in.
- What changes, for whom: the top bar shows your tier (Explorer · Guest · On site · Extended community); Home's Members
  tile and Welcome say "N on site now · N members"; Members and the Dashboard show explorers and guests the two numbers
  only, and members (on site or away) who is on site now.
- To turn it off: `"tiers": false` and `update public.community_settings set member_tiers = false where id;`, then deploy.
