-- What newcomers may read and do before a steward accepts them (design decisions #71, #72, #74, #77;
-- `design/decisions.md`, 2026-11-23). Anyone can make an account, so "signed in" is not "trusted": the
-- explorer role (account made, not accepted) now reads about as much as a visitor, and the rest opens at
-- joining member. Safe to run again.
--
--   #71  People: city, country and kinds of people (`user_types`), bios and requests open at joining.
--        Explorers keep the public card; what people offer becomes readable by everyone.
--   #72  Calendar: every event is readable by everyone. RSVP still needs an account; posting still
--        needs joining (unchanged policies).
--   #74  Governance is for signed-in people: visitors no longer read proposals, votes or comments.
--        Commenting opens at joining.
--   #77  Asking to join a circle opens at joining.

-- ── The roles from joining member up, in one place ──────────────────────────────────────────────
create or replace function private.is_joining_or_above()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select private.my_role()) in ('joining', 'member', 'circle_lead', 'project_lead', 'advisor', 'admin'), false)
$$;
revoke all on function private.is_joining_or_above() from public, anon;
grant execute on function private.is_joining_or_above() to authenticated;

-- ── #71 Profiles: three columns leave the explorer's reach ──────────────────────────────────────
-- Column grants, as for visitors (20261115000100_public_profiles.sql), because RLS filters rows and
-- cannot hide a column. Signed-in people read every column except city, country and user_types; those
-- come from profile_details() below, which answers joining members and up, and anyone about themselves.
-- A new column on user_profiles must be added to this grant too, or signed-in reads of it fail.
-- `select('*')` on user_profiles no longer works for signed-in people: name the columns.
revoke select on public.user_profiles from authenticated;
grant select (id, username, first_name, last_name, avatar_url, headline, public_bio, website_url, instagram,
              linkedin, twitter, created_at, updated_at, role, lead_circles, approved)
  on public.user_profiles to authenticated;

create or replace function public.profile_details(p_ids uuid[])
returns table (id uuid, city text, country text, user_types text[])
language sql
stable
security definer
set search_path = ''
as $$
  select p.id, p.city, p.country, p.user_types
  from public.user_profiles p
  where p.id = any (p_ids)
    and (p.id = (select auth.uid()) or private.is_joining_or_above())
$$;
revoke all on function public.profile_details(uuid[]) from public, anon;
grant execute on function public.profile_details(uuid[]) to authenticated;

-- Bios (values, skills, personality, goals, travel): joining members and up, and your own
drop policy if exists "signed-in users read bios" on public.user_bio;
drop policy if exists "joining members read bios" on public.user_bio;
create policy "joining members read bios" on public.user_bio
  for select to authenticated
  using (user_id = (select auth.uid()) or (select private.is_joining_or_above()));

-- Requests: joining members and up, and your own
drop policy if exists "signed-in users read requests" on public.user_requests;
drop policy if exists "joining members read requests" on public.user_requests;
create policy "joining members read requests" on public.user_requests
  for select to authenticated
  using (user_id = (select auth.uid()) or (select private.is_joining_or_above()));

-- Offers: what people offer is part of the public picture of the community
drop policy if exists "signed-in users read offers" on public.user_offers;
drop policy if exists "everyone reads offers" on public.user_offers;
create policy "everyone reads offers" on public.user_offers
  for select to anon, authenticated
  using (true);
grant select on public.user_offers to anon;

-- ── #72 Calendar: every event for everyone ──────────────────────────────────────────────────────
drop policy if exists "events are readable" on public.events;
create policy "events are readable" on public.events
  for select to anon, authenticated
  using (true);

-- ── #74 Governance: signed-in people only; comments from joining ────────────────────────────────
revoke select on public.proposals from anon;
revoke select on public.proposal_votes from anon;
revoke select on public.proposal_comments from anon;

drop policy if exists anyone_read_proposals on public.proposals;
drop policy if exists "signed-in users read proposals" on public.proposals;
create policy "signed-in users read proposals" on public.proposals
  for select to authenticated
  using (true);

drop policy if exists anyone_read_votes on public.proposal_votes;
drop policy if exists "signed-in users read votes" on public.proposal_votes;
create policy "signed-in users read votes" on public.proposal_votes
  for select to authenticated
  using (true);

drop policy if exists anyone_read_comments on public.proposal_comments;
drop policy if exists "signed-in users read comments" on public.proposal_comments;
create policy "signed-in users read comments" on public.proposal_comments
  for select to authenticated
  using (true);

drop policy if exists "comments come from joining members" on public.proposal_comments;
create policy "comments come from joining members" on public.proposal_comments
  as restrictive for insert to authenticated
  with check ((select private.is_joining_or_above()));

-- Who voted on open proposals, by role: signed-in people only
revoke execute on function public.open_proposal_voter_roles() from anon;

-- ── #77 Asking to join a circle opens at joining ────────────────────────────────────────────────
drop policy if exists circle_join_ask on public.circle_join_requests;
create policy circle_join_ask on public.circle_join_requests for insert to authenticated
  with check (user_id = (select auth.uid()) and status = 'pending' and decided_by is null
              and (select private.is_joining_or_above()));
