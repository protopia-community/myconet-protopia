-- Logged-out visitors can no longer read member bios, or the role and circle
-- leadership on profiles. Signed-in members keep the directory and matching.
--
-- Ship with the app changes in the PR description: the public profile page must
-- request explicit columns (not `*`), and the governance page must not embed
-- voter role for visitors.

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
