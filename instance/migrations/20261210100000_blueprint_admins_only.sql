-- Protopia only (Sonia, 2026-11-20): only admins edit the Blueprint. Core lets circle leads and admins
-- edit it; this narrows the same policies to admins. Goes with "blueprintEditors": "admins" in
-- instance/config.jsonc (the screens: core/lib/roles › canEditBlueprint). Reading is unchanged:
-- everyone reads the Blueprint and values, and circle leads still read leads-only documents.

-- The Blueprint answers
drop policy if exists "leads create the community blueprint" on public.blueprints;
create policy "admins create the community blueprint" on public.blueprints for insert to authenticated
  with check (user_id = (select auth.uid()) and coalesce((select private.my_role()) = 'admin', false));
drop policy if exists "leads edit the blueprint" on public.blueprints;
create policy "admins edit the blueprint" on public.blueprints for update to authenticated
  using (coalesce((select private.my_role()) = 'admin', false))
  with check (coalesce((select private.my_role()) = 'admin', false));

-- The community values (Blueprint › step 1.4)
drop policy if exists "cv_write_admin" on public.community_values;
create policy "cv_write_admin" on public.community_values for all to authenticated
  using (coalesce((select private.my_role()) = 'admin', false))
  with check (coalesce((select private.my_role()) = 'admin', false));

-- The Blueprint's documents
drop policy if exists "leads add documents" on public.community_documents;
create policy "admins add documents" on public.community_documents for insert to authenticated
  with check ((select private.my_role()) = 'admin');
drop policy if exists "leads edit documents" on public.community_documents;
create policy "admins edit documents" on public.community_documents for update to authenticated
  using ((select private.my_role()) = 'admin') with check ((select private.my_role()) = 'admin');
drop policy if exists "leads remove documents" on public.community_documents;
create policy "admins remove documents" on public.community_documents for delete to authenticated
  using ((select private.my_role()) = 'admin');
