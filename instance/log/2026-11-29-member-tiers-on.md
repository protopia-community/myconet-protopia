# 2026-11-29 — Member tiers on (Sonia)
- Sonia said go: "Yes, both" (29 Nov), after #278. `"tiers": true` in `instance/config.jsonc` and
  `community_settings.member_tiers = true` on Protopia's database, then deployed (DEPLOY_ID).
- Before: `private.stays_from_bookings(false)` found no room booking without a stay (32 already stays); the 9 people who
  left in the last week are all marked Left; nobody is still "on site" past check-out. Nothing imported.
- Checked in a rolled-back transaction on the live database (two throwaway accounts, removed by the rollback): visitors
  get the two numbers (12 on site, 12 members); the test explorer is an Explorer and sees no names; a member on site
  sees the 12 on site with photos where allowed; a member away (extended community) sees the same names, with fewer
  photos. Not checked on screen while signed in: needs a test sign-in on the live site.
- What changes, for whom: the top bar shows your tier (Explorer · Guest · On site · Extended community); Home's Members
  tile and Welcome say "N on site now · N members"; Members and the Dashboard show explorers and guests the two numbers
  only, and members (on site or away) who is on site now.
- To turn it off: `"tiers": false` and `update public.community_settings set member_tiers = false where id;`, then deploy.
