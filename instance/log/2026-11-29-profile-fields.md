# 2026-11-29 — Edit profile: one field layout, nicer boxes, the eye on every tab (PR #285, live 29 Nov: see 2026-11-29-profile-fields-live.md)

- **What:** Sonia: "the formatting is not uniform. also spaces to add information are not appealing … still missing
  the eyeball icon and visibility settings for each one". She chose one eye per section (built in #243, switch was off).
  Every field is now label → hint → box with one box style; tabs' parts have headings; offers, requests and travel plans
  are cards; the eye says "Who sees this". Decision #134.
- **Added the same day:** Sonia: "user profile before it open for edits should show up almost as if it was other members
  looking at your profile, then more deep info". Your own profile (`/u/<you>`, where the menus already go) now shows
  what members see first, then "Just for you": the next step, sections set to Only me, what's not on it yet, You and
  Protopia.
- **Switch:** `"sectionVisibility": true` in `instance/config.jsonc`. Still needed at go-live:
  `update public.community_settings set section_visibility = true where id;` on the live database (asked Sonia).
- **Checked:** lint (0 errors), type check, icon check; screenshots at 1280 and 375 px from the local app against an
  in-memory stand-in for Supabase with a made-up person (no live data, no account made):
  `instance/design/screenshots/2026-11-28-profile-fields/`.
- **Second brain:** no new knowledge; the eyes decide who reads each part of a profile, as in #243.
- **Who:** Claude for Sonia, branch `claude/profile-wizard-ui-ux-57ae78`.
