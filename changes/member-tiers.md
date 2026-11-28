---
bump: minor
title: Who is on site, and who is extended community (communities that turn it on)
public:
  - Members shows who is on site now first, then everyone who shows themselves.
  - Visitors and people who haven't joined see two numbers: people on site now, and members.
  - Your Dashboard says where you are: on site until a date, or in the extended community.
---
Sonia, 28 Nov 2026 (Protopia): "we need a way to know who is booked for a stay already and who is not … on-site
members … extended community … for people that are not part of the portal or not staying, only the amount of people
on site and the amount of members". Behind `"tiers"` (`MEMBER_TIERS`) and `community_settings.member_tiers`, off
by default.

- **Tiers** (`core/lib/tiers.ts`): Explorer · Guest · On site · Extended community, worked out in the database from
  stays and room bookings each time (`private.tier_of`, `private.on_site_now`, the community's `time_zone`). Roles
  are unchanged. Decision #114; words in `LEXICON.md`.
- **What each person may learn**, enforced by security-definer functions: `tier_counts()` (everyone, visitors too),
  `my_tier()`, `people_on_site()` (the extended community and people on site: hidden people by name, photo for
  people on site; explorers, guests and visitors get nothing), `stayed_months(profile)` (the profile's "Stayed at"
  line, for the person, the team, and members when the profile is shown).
- **The team's word over the bookings**: `public.presence` (on site · away · test account, with a note and dates), set
  by admins and the hospitality lead through `set_presence()`, every change in `presence_log`. A test account is in no
  list or number. For profile visibility: `private.viewer_joined()` and `private.both_on_site(owner)`.
- **Room bookings become stays**: `private.stays_from_bookings(apply)` (a dry run first, then once; safe again) and a
  deferred trigger so a room confirmed straight in Bookings gets its stay, follows its dates and becomes Not coming
  when cancelled; it never doubles a stay an admin confirms. No email is sent; addresses of placeholder profiles with
  no real address are left empty.
- **Screens**: Members (`MembersV4`, an On site pill in `MembersEveryone`), the Dashboard (`DashboardV4`), Home's
  Members tile (`HomeV4`), Welcome (`JoinNow`); shared parts in `core/components/tiers/`.
- Migration `20270108000000_member_tiers.sql`; proven by `supabase/tests/tiers-boundary.sql` (62 checks). The stub
  now has `auth.users.raw_app_meta_data`, as Supabase does.
