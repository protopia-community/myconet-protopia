-- Logged-out visitors can no longer read member bios, or the role and circle
-- leadership on every profile. Signed-in members keep the directory and matching.
--
-- The public pages that already show leads, voter counts, and proposal progress
-- read those through the functions below, which return only what those screens
-- display. They do not restore a general select of role.

-- Bios: visitors get nothing. Members read each other's bios (match scoring
-- needs them); explorers and visitors do not. Owners always read their own.
drop policy if exists "Anyone can view bios" on public.user_bio;

create policy "members read bios; owners always" on public.user_bio
  for select to authenticated
  using (
    user_id = (select auth.uid())
    or (select private.my_role()) in ('joining', 'member', 'circle_lead', 'project_lead', 'advisor', 'admin')
  );

revoke select on public.user_bio from anon;

-- Profiles: visitors keep the public directory columns only. Column grants,
-- not RLS, because RLS filters rows and cannot hide a column.
revoke select on public.user_profiles from anon;
grant select (id, username, first_name, last_name, avatar_url, headline, city, country, user_types, created_at)
  on public.user_profiles to anon;

-- Home, the org chart, and ops name the admins and circle leads. This returns
-- only those people, not every member's role.
create function public.public_circle_directory()
returns table (
  id uuid,
  first_name text,
  username text,
  role text,
  lead_circles text[]
)
language sql
stable
security definer
set search_path = ''
as $$
  select p.id, p.first_name, p.username, p.role, p.lead_circles
  from public.user_profiles p
  where p.role in ('admin', 'circle_lead')
  order by p.first_name
$$;

revoke all on function public.public_circle_directory() from public;
grant execute on function public.public_circle_directory() to anon, authenticated;

-- Governance shows how many people can vote. The count does not list them.
create function public.eligible_voter_count()
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select count(*)::integer
  from public.user_profiles
  where role in ('member', 'circle_lead', 'project_lead', 'advisor', 'admin')
$$;

revoke all on function public.eligible_voter_count() from public;
grant execute on function public.eligible_voter_count() to anon, authenticated;

-- The public governance board scores open proposals by the voter's role.
-- Roles are returned only for people who voted on an open proposal.
create function public.open_proposal_voter_roles()
returns table (
  proposal_id uuid,
  user_id uuid,
  role text
)
language sql
stable
security definer
set search_path = ''
as $$
  select v.proposal_id, v.user_id, p.role
  from public.proposal_votes v
  join public.user_profiles p on p.id = v.user_id
  join public.proposals pr on pr.id = v.proposal_id
  where pr.status = 'open'
$$;

revoke all on function public.open_proposal_voter_roles() from public;
grant execute on function public.open_proposal_voter_roles() to anon, authenticated;
