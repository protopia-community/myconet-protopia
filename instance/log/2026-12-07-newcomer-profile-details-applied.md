# 2026-12-07 — Decision #71 in the database: migration applied, live as v4.173.0 (Claude, for Sonia)

**Who:** Sonia ("Yes, apply and ship"), with Claude. **State:** live; v4.173.1 follows with the database types.

- Core #241 → **v4.173.0**: migration `20270124000000_newcomer_profile_details.sql`. Signed-in people no longer read
  `user_profiles.city`, `country`, `user_types` column by column; `profile_details()` gives them about yourself, to
  joining members and up, and (eyes on, as here) to whoever the person's About eye allows. Eyes-off rules for bios,
  requests and offers changed too, but Protopia has the eyes on, so nothing else changes here.
- **Applied** on Protopia's database through the Management API: a dry run in a transaction first (rolled back:
  18 of 21 profile columns kept for signed-in people, the three left out), then applied and recorded in
  `supabase_migrations.schema_migrations` as `20270124000000 newcomer_profile_details`. Then
  `npm run ship -- --community v4.173.0 --migrations-applied` deployed.
- **Live check** (counts only, in a rolled-back transaction): an explorer is refused the city column, still reads all
  46 profile rows' public columns, and gets 3 people's details (their own plus those whose About is Anyone); a member
  gets 25 of 46. A visitor is refused `profile_details()` (401).
- Checked before: a local Postgres with every core migration and fake accounts (core #241's description).
- **v4.173.1** (core #243): `npm run db:types` added `profile_details()`; `loadProfileDetails` without the cast.
- **For RTRN:** v4.173.0 carries the migration; apply it with that update. After it, `select('*')` on
  `user_profiles` fails for signed-in people: RTRN-only code must name its columns.
- No new secret.
