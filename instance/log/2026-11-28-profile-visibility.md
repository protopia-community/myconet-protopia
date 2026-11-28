# 2026-11-28 — Who sees each part of a profile, and Edit profile without the wizard (PR, not merged, not deployed)

- **What:** Sonia asked for an eye on every section of a profile and an Edit profile that isn't a wizard. Proposal in the
  shared notes (`2026-11-28-profile-visibility-proposal.md`), her answers the same day: four levels (Anyone · Members ·
  On site with me · Only me); "on site with me" only while both are here; tabs per main area, no wizard. Left to me and
  decided: the "Show me to other members" switch stays member tiers' (nothing beyond people on site while it's off);
  the photo goes with the name; Growth answered "Full members" becomes On site with me (narrower). Decision #115.
- **Database:** core migration `20270110000000_profile_visibility.sql`, **not applied** anywhere. It calls member tiers'
  functions (`20270108000000`, not merged yet) by name when they exist and falls back to roles, so either order works.
  Proven on a local Postgres with made-up people: `supabase/tests/run.sh profile-visibility-boundary.sql`, 41 of 41;
  `stays-boundary.sql` still 107 of 107.
- **Switches:** `"sectionVisibility": false` in `instance/config.jsonc` and `community_settings.section_visibility` false.
  Nothing changes on the live portal until both are turned on.
- **Checked:** lint (0 errors), type check, icon check; screenshots at 375 px from the local app with a made-up person
  and an in-memory stand-in for the database (no live data, no account made):
  `instance/design/screenshots/2026-11-28-profile-visibility/`.
- **Not closed in the database yet:** the headline, city, links and "who you are" columns on `user_profiles` (any
  signed-in person can read them column by column; the screens follow the eyes). Follow-up with the newcomer-access
  migration, which is still waiting for Oz.
- **Open, waiting on Sonia:** try it, then apply the migration and turn both switches on; the planning session takes it live.
- **Who:** session "profile-visibility" (Claude), branch `claude/profile-visibility-b77a45`.
