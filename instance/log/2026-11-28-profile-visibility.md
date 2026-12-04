# 2026-11-28 — Who sees each part of a profile, and Edit profile without the wizard (PR, not merged, not deployed)

- **What:** Sonia asked for an eye on every section of a profile and an Edit profile that isn't a wizard. Proposal in the
  shared notes (`2026-11-28-profile-visibility-proposal.md`), her answers the same day: four levels (Anyone · Members ·
  On site with me · Only me); "on site with me" only while both are here; tabs per main area, no wizard. Left to me and
  decided: the "Show me to other members" switch stays member tiers' (nothing beyond people on site while it's off);
  the photo goes with the name; Growth answered "Full members" becomes On site with me (narrower). Decision #115.
- **Database:** core migration `20270111000000_profile_visibility.sql`, **not applied** anywhere. It uses member tiers'
  functions (`20270108000000`, merged as #241) when tiers is on, and roles when it's off; the test runs on the real ones.
  Proven on a local Postgres with made-up people: `supabase/tests/run.sh profile-visibility-boundary.sql`, 49 of 49;
  `stays-boundary.sql` 118 of 118 and `tiers-boundary.sql` 62 of 62 still pass with it.
- **Added after member tiers merged:** the "Stayed at Protopia" line on the profile page, and the visitor rule member
  tiers left to this PR: with the switch on, a visitor reads someone's profile row only if they share something with
  Anyone (otherwise "This profile is for members").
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
