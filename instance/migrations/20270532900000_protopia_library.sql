-- Words for each channel, and a library of finished posts (Roux, 2 Jan 2027).
--
-- * marketing_assets.words: what one channel gets instead of the words everywhere ({"tiktok": "…", "youtube_title": "…"}). Empty: the same.
--   Changing them counts as changing the words: a new yes, and not while it waits in the schedule.
-- * marketing_assets.ready_at: finished, so it's in the library until it went out. Anything put in the plan gets there by itself.
-- * public.marketing_library_put: gives a finished one a free day. What it was about goes along, and where it was missed is settled.
-- * marketing_ideas.caption: words written ahead for a video that isn't made yet.
-- The guards are those of 20270415900000, 20270417900000 and 20270519900000, with words. Needs 20270531900000. Safe to run again.
begin;
set local lock_timeout = '5s';

alter table public.marketing_assets add column if not exists words jsonb not null default '{}';
alter table public.marketing_ideas add column if not exists caption text check (length(caption) <= 2000);
grant insert (caption), update (caption) on public.marketing_ideas to authenticated;
do $$ begin
  if not exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'marketing_assets' and column_name = 'ready_at') then
    alter table public.marketing_assets add column ready_at timestamptz;
    -- Only the first time: what is taken out later stays out
    update public.marketing_assets a set ready_at = now() where exists (select 1 from public.marketing_plan p where p.asset_id = a.id);
  end if;
end $$;
comment on column public.marketing_assets.ready_at is 'In the library of finished posts since then. Empty: not in it';

create or replace function private.marketing_words_ok(p jsonb) returns boolean language sql immutable set search_path to ''
as $$ select case when jsonb_typeof(p) = 'object' then not exists (select 1 from jsonb_each(p) e
  where e.key not in ('instagram', 'facebook', 'tiktok', 'youtube', 'youtube_title', 'linkedin', 'threads') or jsonb_typeof(e.value) <> 'string'
    or length(e.value #>> '{}') > case e.key when 'youtube_title' then 100 else 5000 end) else false end $$;
revoke all on function private.marketing_words_ok(jsonb) from public, anon;
grant execute on function private.marketing_words_ok(jsonb) to authenticated, service_role;
do $$ begin
  if not exists (select 1 from pg_constraint where conname = 'marketing_assets_words_ok') then
    alter table public.marketing_assets add constraint marketing_assets_words_ok check (private.marketing_words_ok(words));
  end if;
end $$;

create or replace function private.marketing_asset_guard() returns trigger language plpgsql security definer set search_path to ''
as $$
declare
  v_me uuid := (select auth.uid());
  v_team boolean := v_me is null or (select private.marketing_team());
  v_posted text[] := array['status', 'posted_where', 'posted_on', 'updated_at'];
begin
  if tg_op = 'INSERT' then
    if v_me is not null then
      if split_part(new.path, '/', 1) <> v_me::text or split_part(coalesce(new.small_path, new.path), '/', 1) <> v_me::text then
        raise exception 'That file isn’t yours to add.' using errcode = '42501';
      end if;
      if not v_team then new.status := 'draft'; new.public_link := false; end if;
    end if;
    return new;
  end if;

  new.updated_at := now();
  if v_me is not null then
    new.created_by := old.created_by; new.path := old.path; new.small_path := old.small_path; new.bytes := old.bytes; new.created_at := old.created_at;
  end if;
  if not v_team then
    if old.created_by is distinct from v_me and (to_jsonb(new) - v_posted) is distinct from (to_jsonb(old) - v_posted) then
      raise exception 'Only whoever added it and the team change this.' using errcode = '42501';
    end if;
    if new.status is distinct from old.status and not (old.status = 'approved' and new.status = 'posted') and not (old.created_by = v_me and new.status = 'draft') then
      raise exception 'Someone on the team approves it first.' using errcode = '42501';
    end if;
    if new.public_link and not old.public_link then raise exception 'Only the team makes a public link.' using errcode = '42501'; end if;
    if old.status <> 'draft' and (new.name, new.caption, new.words) is distinct from (old.name, old.caption, old.words) then new.status := 'draft'; end if;
  end if;
  if new.status = 'draft' then new.public_link := false; end if;
  return new;
end $$;
revoke all on function private.marketing_asset_guard() from public, anon, authenticated;

create or replace function private.marketing_asset_keep_schedule() returns trigger language plpgsql security definer set search_path to ''
as $$
begin
  if (tg_op = 'DELETE' or new.status = 'draft' or (new.caption, new.words) is distinct from (old.caption, old.words))
     and exists (select 1 from public.marketing_posts p where p.asset_id = old.id and p.state in ('sending', 'scheduled', 'held')) then
    raise exception 'It’s in the posting schedule. Take it off there first.' using errcode = 'P0001';
  end if;
  return case when tg_op = 'DELETE' then old else new end;
end $$;
revoke all on function private.marketing_asset_keep_schedule() from public, anon, authenticated;

create or replace function private.marketing_asset_plan() returns trigger language plpgsql security definer set search_path to '' as $$
begin
  if new.status = 'draft' or (new.caption, new.words) is distinct from (old.caption, old.words) then
    update public.marketing_plan set state = 'open', yes_by = null, yes_at = null where asset_id = new.id and state = 'yes' and day >= private.community_today();
  end if;
  return null;
end $$;
revoke all on function private.marketing_asset_plan() from public, anon, authenticated;
drop trigger if exists marketing_asset_plan on public.marketing_assets;
create trigger marketing_asset_plan after update of status, caption, words on public.marketing_assets for each row execute function private.marketing_asset_plan();

-- The yes is for every channel's words as they were on the page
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
    if v.slot <> 'auto' and not v.people_ok then raise exception 'First ask everyone who can be recognised in it.' using errcode = 'P0001'; end if;
    update public.marketing_plan set state = 'yes', yes_by = (select auth.uid()), yes_at = now() where id = v.id;
    v_ids := v_ids || v.id; v_files := v_files || v.asset_id;
  end loop;
  update public.marketing_assets set status = 'approved' where id = any (v_files) and status = 'draft';
  return v_ids;
end $$;
revoke all on function public.marketing_plan_yes(jsonb) from public, anon;
grant execute on function public.marketing_plan_yes(jsonb) to authenticated;

-- Put in the plan: it's finished, and stays in the library when its day changes
create or replace function private.marketing_plan_ready() returns trigger language plpgsql security definer set search_path to '' as $$
begin
  if new.asset_id is not null and (tg_op = 'INSERT' or new.asset_id is distinct from old.asset_id) then
    update public.marketing_assets set ready_at = now() where id = new.asset_id and ready_at is null;
  end if;
  return null;
end $$;
revoke all on function private.marketing_plan_ready() from public, anon, authenticated;
drop trigger if exists marketing_plan_ready on public.marketing_plan;
create trigger marketing_plan_ready after insert or update of asset_id on public.marketing_plan for each row execute function private.marketing_plan_ready();

-- A finished post gets a free day. Who makes that standing post may do it with their own, the team with any. It needs a yes there
create or replace function public.marketing_library_put(p_asset uuid, p_day date, p_slot text) returns uuid language plpgsql security definer set search_path to '' as $$
declare v_me uuid := (select auth.uid()); v_asset public.marketing_assets; v_slot public.marketing_slots; v_to public.marketing_plan; v_last public.marketing_plan; v_put jsonb;
  v_now timestamp := now() at time zone coalesce((select time_zone from public.community_settings where id), 'UTC');
begin
  select * into v_slot from public.marketing_slots where id = p_slot and is_on;
  if not found then raise exception 'There is no such post in the day.' using errcode = 'P0001'; end if;
  select * into v_asset from public.marketing_assets where id = p_asset for update;
  if not found then raise exception 'That file is gone.' using errcode = 'P0001'; end if;
  if v_me is null or not coalesce((select private.marketing_team()), false) and not (coalesce((select private.i_am_accepted()), false) and v_asset.created_by is not distinct from v_me and v_slot.id <> 'auto' and (v_slot.maker_id is null or v_slot.maker_id = v_me)) then
    raise exception 'Who makes it, or the team, decides that.' using errcode = '42501';
  end if;
  if p_day + v_slot.at <= v_now then raise exception 'That time is over. Choose a later day.' using errcode = 'P0001'; end if;
  select * into v_to from public.marketing_plan where day = p_day and slot = p_slot for update;
  if (found and (v_to.asset_id is not null or v_to.topic is not null or v_to.state <> 'open')) or exists (select 1 from public.marketing_ideas where slot = p_slot and day = p_day) then
    raise exception 'That day has a post already. Choose another day.' using errcode = 'P0001';
  end if;
  if exists (select 1 from public.marketing_plan p join public.marketing_slots s on s.id = p.slot where p.asset_id = p_asset and p.state <> 'skipped' and p.day + coalesce(p.at, s.at) > v_now) then
    raise exception 'It has a day already. Take it out there first.' using errcode = 'P0001';
  end if;
  -- What it was about the last time, except an event or a session: that was another day
  select * into v_last from public.marketing_plan where asset_id = p_asset and day < p_day or asset_id = p_asset and day = p_day and slot <> p_slot order by day desc limit 1;
  v_put := jsonb_build_object('asset_id', p_asset, 'people_ok', coalesce(v_last.people_ok, false)) || case
    when v_last.topic is not null and v_last.topic_kind in ('own', 'step', 'year') then jsonb_build_object('topic_kind', v_last.topic_kind, 'topic_id', coalesce(v_last.topic_id, ''), 'topic', v_last.topic, 'topic_mark', coalesce(v_last.topic_mark, ''), 'why', coalesce(v_last.why, ''))
    else jsonb_build_object('topic_kind', 'own', 'topic_id', '', 'topic', v_asset.name, 'topic_mark', '') end;
  v_to := private.marketing_plan_put(p_day, p_slot, v_put);
  insert into public.marketing_missed (plan_id, what, moved_to, decided_by)
    select p.id, 'moved', v_to.id, v_me from public.marketing_plan p join public.marketing_slots s on s.id = p.slot
    where p.asset_id = p_asset and p.id <> v_to.id and p.state <> 'skipped' and p.day + coalesce(p.at, s.at) <= v_now
      and not exists (select 1 from public.marketing_posts x where x.plan_id = p.id and x.state not in ('error', 'cancelled'))
    on conflict (plan_id) do nothing;
  return v_to.id;
end $$;
revoke all on function public.marketing_library_put(uuid, date, text) from public, anon;
grant execute on function public.marketing_library_put(uuid, date, text) to authenticated;
commit;
