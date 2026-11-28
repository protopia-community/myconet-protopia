---
bump: minor
title: Choose who sees each part of your profile; Edit profile without the wizard
public:
  - Every tab of Edit profile has an eye. Tap it to choose who sees that part of your profile: Anyone, Members, On site with me (only people staying here while you are) or Only me.
  - Edit profile is no longer a step-by-step wizard: the tabs are the parts of your profile, each with one Save.
  - Your own profile says on each tab who sees it.
---
Sonia, 28 Nov 2026: "each user should give permissions member type relevant on their profile … there should be an
eyeball icon to click that opens a bar to edit visibility"; "we do not need wizard to edit, it should be divided in
sections/tabs for each main area". Protopia first, behind a new switch, `"sectionVisibility": true` (needs the design
review) and `community_settings.section_visibility`; off for every other community, where nothing changes.

- **Levels**: Anyone · Members (everyone who has joined, here or away) · On site with me (only while both are here) ·
  Only me (the team neither). Growth at most Members. Defaults Members, Growth Only me (an earlier Growth answer keeps
  its choice, never wider: "Full members" → On site with me). While "Show me to other members" is off, nothing goes
  beyond people on site. The name and photo show wherever the name does, as before. "You and <community>" stays the
  person's and the team's.
- **Edit profile** (`app/profile/edit/page.tsx`): the eye on each tab (`modules/m01-network/SectionEye.tsx`,
  `section-eye.css`), saved at once; one Save under the section; no progress bar, ticks, Previous / Save & continue or
  Save at the top; the tab row scrolls sideways. `?tab=<section>&eye=1` opens a tab with its eye bar open.
- **Profile page** (`ProfileReview.tsx`, `app/u/[username]/page.tsx`): shows what the database returns for this
  reader, visitors included (a section set to Anyone); with nothing shared, "This profile is for members". The
  member-tiers line "Stayed at <community>: Mar–May 2026" sits under the name (`loadStayedLine`). Your own
  profile says on each tab who sees it, with "change".
- **Readers of other people's bios** read them through `loadBios()` / `loadPillStats()` (`core/lib/public-profile.ts`):
  Members, Matches, Discover, Home, applications, the skills picker's counts.
- **Migration** `20270111000000_profile_visibility.sql`: `profile_visibility` (one row per person, a level per
  section, only the person reads and writes it); `private.pv_allows()` using member tiers' functions when tiers is on
  (`private.tier_of`, `on_site_now`, `tiers_team`), otherwise roles; row policies on `user_offers`,
  `user_requests`, `user_growth`; `user_bio` readable only by its person while the switch is on, others through
  `public.profile_sections(ids)`; `public.pill_counts()` (counts only); a visitor reads a `user_profiles` row only when the person shares something with
  Anyone (signed-in people still read every name). Switch off: every rule reads as before.
  Proven on a local Postgres with made-up people: `supabase/tests/run.sh profile-visibility-boundary.sql`, 49 checks.
- Not yet closed in the database: the headline, city, links and "who you are" columns of `user_profiles`, which any
  signed-in person can still read column by column; the screens follow the eyes. Closing them is the newcomer-access
  migration's follow-up.
- Decision #115, `LEXICON.md` (Who sees this, the four levels), `instance.example/config.jsonc`.
