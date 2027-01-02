-- The third post of the day fills itself from finished footage and designs (Roux, 2 Jan 2027).
--
-- * marketing_assets.nobody: nobody can be recognised in it (a place, a plant, an animal, a drawing). Then there's nobody to ask, so
--   the plan may suggest it by itself. Taking it back takes the yes away, unless everyone said yes there.
-- * The standing post 'people' is called "From our footage" and may go everywhere. Someone here can still put their own in.
-- * marketing_plan_yes is that of 20270532900000, with this. An admin's yes is still needed. Needs 20270532900000. Safe to run again.
begin;
set local lock_timeout = '5s';

do $$ begin
  if not exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'marketing_assets' and column_name = 'nobody') then
    alter table public.marketing_assets add column nobody boolean not null default false;
    -- Only the first time, and only what nobody changed
    update public.marketing_slots set name = 'From our footage' where id = 'people' and name = 'From someone here';
    update public.marketing_slots set platforms = '{instagram,facebook,tiktok,youtube}' where id = 'people' and platforms = '{instagram,facebook}';
  end if;
end $$;
comment on column public.marketing_assets.nobody is 'Nobody can be recognised in it, so nobody has to be asked';

create or replace function private.marketing_asset_plan() returns trigger language plpgsql security definer set search_path to '' as $$
begin
  if new.status = 'draft' or (new.caption, new.words) is distinct from (old.caption, old.words) then
    update public.marketing_plan set state = 'open', yes_by = null, yes_at = null where asset_id = new.id and state = 'yes' and day >= private.community_today();
  elsif old.nobody and not new.nobody then
    update public.marketing_plan set state = 'open', yes_by = null, yes_at = null where asset_id = new.id and state = 'yes' and slot <> 'auto' and not people_ok and day >= private.community_today();
  end if;
  return null;
end $$;
revoke all on function private.marketing_asset_plan() from public, anon, authenticated;
drop trigger if exists marketing_asset_plan on public.marketing_assets;
create trigger marketing_asset_plan after update of status, caption, words, nobody on public.marketing_assets for each row execute function private.marketing_asset_plan();

create or replace function public.marketing_plan_yes(p_items jsonb) returns uuid[] language plpgsql security definer set search_path to '' as $$
declare i jsonb; v public.marketing_plan; v_asset public.marketing_assets; v_ids uuid[] := '{}'; v_files uuid[] := '{}';
begin
  if not coalesce((select private.my_role()) = 'admin', false) then raise exception 'An admin says yes to posts.' using errcode = '42501'; end if;
  if jsonb_typeof(p_items) is distinct from 'array' or jsonb_array_length(p_items) not between 1 and 60 then raise exception 'Choose the posts first.' using errcode = 'P0001'; end if;
  for i in select * from jsonb_array_elements(p_items) loop
    select * into v from public.marketing_plan where day = (i->>'day')::date and slot = i->>'slot';
    if found and v.state = 'yes' then continue; end if;
    if found and v.asset_id is not null and v.asset_id is distinct from nullif(i->>'asset_id', '')::uuid then raise exception 'Someone changed a post just now. Look again.' using errcode = 'P0001'; end if;
    v := private.marketing_plan_put((i->>'day')::date, i->>'slot', i - array['day', 'slot', 'caption', 'words', 'skipped']);
    select * into v_asset from public.marketing_assets where id = v.asset_id for update;
    if not found then raise exception 'A post without a picture or clip can’t go out.' using errcode = 'P0001'; end if;
    if coalesce(v_asset.caption, '') is distinct from coalesce(i->>'caption', '') or (i ? 'words' and v_asset.words is distinct from i->'words') then raise exception 'Someone changed the words just now. Look again.' using errcode = 'P0001'; end if;
    if v.slot <> 'auto' and not v.people_ok and not v_asset.nobody then raise exception 'First ask everyone who can be recognised in it.' using errcode = 'P0001'; end if;
    update public.marketing_plan set state = 'yes', yes_by = (select auth.uid()), yes_at = now() where id = v.id;
    v_ids := v_ids || v.id; v_files := v_files || v.asset_id;
  end loop;
  update public.marketing_assets set status = 'approved' where id = any (v_files) and status = 'draft';
  return v_ids;
end $$;
revoke all on function public.marketing_plan_yes(jsonb) from public, anon;
grant execute on function public.marketing_plan_yes(jsonb) to authenticated;
commit;
