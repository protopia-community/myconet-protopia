-- Trial reels: two to six versions of one video, and the best one becomes the post (Roux, 2 Jan 2027).
--
-- * public.marketing_trials: the versions in order (A to F), one a day at the same hour, on Instagram as trial reels, which only people
--   who don't follow yet see. An admin says yes to all of them together; nothing goes out while automated posting is off.
-- * marketing_posts.trial_id: a post of a trial. It doesn't make the file "posted": that one can still be the real post.
-- * marketing_trials.first: views and likes of each version about three days after it went out, so they compare. Written by the server.
-- * marketing_trial_set / _yes / _pick / _drop. Picking one gives it a free day in the plan, where it needs its own yes.
-- Needs 20270533900000. Safe to run again.
begin;
set local lock_timeout = '5s';

create table if not exists public.marketing_trials (
  id          uuid primary key default gen_random_uuid(),
  name        text not null check (length(btrim(name)) between 1 and 80),
  assets      uuid[] not null check (cardinality(assets) between 2 and 6),
  day         date not null,
  at          time not null default '15:00',
  -- Everyone who can be recognised in them said yes
  people_ok   boolean not null default false,
  state       text not null default 'open' check (state in ('open', 'yes', 'picked', 'stopped')),
  picked      uuid references public.marketing_assets(id) on delete set null,
  first       jsonb not null default '{}',
  yes_by      uuid references public.user_profiles(id) on delete set null,
  created_by  uuid default auth.uid() references public.user_profiles(id) on delete set null,
  created_at  timestamptz not null default now()
);
create index if not exists marketing_trials_picked_idx on public.marketing_trials (picked);
create index if not exists marketing_trials_yes_by_idx on public.marketing_trials (yes_by);
create index if not exists marketing_trials_created_by_idx on public.marketing_trials (created_by);
alter table public.marketing_trials enable row level security;
revoke all on public.marketing_trials from public, anon, authenticated;
grant select on public.marketing_trials to authenticated;
grant select, insert, update, delete on public.marketing_trials to service_role;
drop policy if exists "marketing trials: the community reads" on public.marketing_trials;
create policy "marketing trials: the community reads" on public.marketing_trials for select to authenticated using ((select private.i_am_accepted()));

alter table public.marketing_posts add column if not exists trial_id uuid references public.marketing_trials(id) on delete set null;
create index if not exists marketing_posts_trial_idx on public.marketing_posts (trial_id);

create or replace function private.marketing_trial_mine(p_id uuid) returns public.marketing_trials language plpgsql security definer set search_path to '' as $$
declare v public.marketing_trials;
begin
  if not coalesce((select private.marketing_team()), false) then raise exception 'The team tries versions.' using errcode = '42501'; end if;
  select * into v from public.marketing_trials where id = p_id for update;
  if not found then raise exception 'That trial is gone.' using errcode = 'P0001'; end if;
  return v;
end $$;
revoke all on function private.marketing_trial_mine(uuid) from public, anon, authenticated;

-- A new one without p_id. Changing one asks for a new yes, and only works while nothing of it is out or waits to go out
create or replace function public.marketing_trial_set(p_id uuid, p_name text, p_assets uuid[], p_day date, p_at time, p_people_ok boolean default false) returns uuid language plpgsql security definer set search_path to '' as $$
declare v public.marketing_trials; v_now timestamp := now() at time zone coalesce((select time_zone from public.community_settings where id), 'UTC');
begin
  if not coalesce((select private.marketing_team()), false) then raise exception 'The team tries versions.' using errcode = '42501'; end if;
  if coalesce(cardinality(p_assets), 0) not between 2 and 6 or (select count(distinct x) from unnest(p_assets) x) <> cardinality(p_assets) then raise exception 'Choose two to six versions.' using errcode = 'P0001'; end if;
  if (select count(*) from public.marketing_assets a where a.id = any (p_assets) and a.path like '%.mp4') <> cardinality(p_assets) then raise exception 'Only videos can be tried.' using errcode = 'P0001'; end if;
  if p_day is null or p_at is null or p_day + p_at <= v_now then raise exception 'That time is over. Choose a later day.' using errcode = 'P0001'; end if;
  if length(btrim(coalesce(p_name, ''))) not between 1 and 80 then raise exception 'Give it a name.' using errcode = 'P0001'; end if;
  if p_id is null then
    insert into public.marketing_trials (name, assets, day, at, people_ok, created_by) values (btrim(p_name), p_assets, p_day, p_at, coalesce(p_people_ok, false), (select auth.uid())) returning * into v;
    return v.id;
  end if;
  v := private.marketing_trial_mine(p_id);
  if v.state not in ('open', 'yes') or exists (select 1 from public.marketing_posts where trial_id = v.id and state in ('sending', 'scheduled', 'held', 'published')) then raise exception 'It has started. Stop it first.' using errcode = 'P0001'; end if;
  update public.marketing_trials set name = btrim(p_name), assets = p_assets, day = p_day, at = p_at, people_ok = coalesce(p_people_ok, false), state = 'open', yes_by = null where id = v.id;
  return v.id;
end $$;

-- The yes is for each version with its words as they were on the page: [{"id", "caption", "words"}]
create or replace function public.marketing_trial_yes(p_id uuid, p_items jsonb) returns void language plpgsql security definer set search_path to '' as $$
declare v public.marketing_trials; a public.marketing_assets; i jsonb; v_now timestamp := now() at time zone coalesce((select time_zone from public.community_settings where id), 'UTC');
begin
  if not coalesce((select private.my_role()) = 'admin', false) then raise exception 'An admin says yes to posts.' using errcode = '42501'; end if;
  v := private.marketing_trial_mine(p_id);
  if v.state = 'yes' then return; end if;
  if v.state <> 'open' then raise exception 'That trial is over.' using errcode = 'P0001'; end if;
  if v.day + v.at <= v_now then raise exception 'That time is over. Choose a later day.' using errcode = 'P0001'; end if;
  for a in select * from public.marketing_assets where id = any (v.assets) order by id for update loop
    select x into i from jsonb_array_elements(p_items) x where x->>'id' = a.id::text;
    if i is null or coalesce(a.caption, '') is distinct from coalesce(i->>'caption', '') or a.words is distinct from coalesce(i->'words', '{}') then raise exception 'Someone changed the words just now. Look again.' using errcode = 'P0001'; end if;
    if btrim(coalesce(a.caption, '')) = '' then raise exception 'Every version needs words first.' using errcode = 'P0001'; end if;
    if not a.nobody and not v.people_ok then raise exception 'First ask everyone who can be recognised in it.' using errcode = 'P0001'; end if;
  end loop;
  if (select count(*) from public.marketing_assets where id = any (v.assets)) <> cardinality(v.assets) then raise exception 'One of the versions is gone. Choose again.' using errcode = 'P0001'; end if;
  update public.marketing_assets set status = 'approved' where id = any (v.assets) and status = 'draft';
  update public.marketing_trials set state = 'yes', yes_by = (select auth.uid()) where id = v.id;
end $$;

-- The best one gets a free day in the plan; it needs its own yes there
create or replace function public.marketing_trial_pick(p_id uuid, p_asset uuid, p_day date, p_slot text) returns uuid language plpgsql security definer set search_path to '' as $$
declare v public.marketing_trials := private.marketing_trial_mine(p_id); v_plan uuid;
begin
  if v.state not in ('yes', 'stopped') or not p_asset = any (v.assets) then raise exception 'That version isn’t in this trial.' using errcode = 'P0001'; end if;
  if exists (select 1 from public.marketing_posts where trial_id = v.id and state in ('sending', 'scheduled', 'held')) then raise exception 'A version still has to go out. Stop the trial first.' using errcode = 'P0001'; end if;
  v_plan := public.marketing_library_put(p_asset, p_day, p_slot);
  if v.people_ok then update public.marketing_plan set people_ok = true where id = v_plan; end if;
  update public.marketing_trials set state = 'picked', picked = p_asset where id = v.id;
  return v_plan;
end $$;

-- Not started: it goes. Started: what went out stays, and one can still be picked
create or replace function public.marketing_trial_drop(p_id uuid) returns void language plpgsql security definer set search_path to '' as $$
declare v public.marketing_trials := private.marketing_trial_mine(p_id);
begin
  if exists (select 1 from public.marketing_posts where trial_id = v.id and state in ('sending', 'scheduled', 'held')) then raise exception 'It’s in the posting schedule. Take it off there first.' using errcode = 'P0001'; end if;
  if exists (select 1 from public.marketing_posts where trial_id = v.id and state = 'published') then update public.marketing_trials set state = 'stopped' where id = v.id and state in ('open', 'yes');
  else delete from public.marketing_trials where id = v.id; end if;
end $$;
revoke all on function public.marketing_trial_set(uuid, text, uuid[], date, time, boolean), public.marketing_trial_yes(uuid, jsonb), public.marketing_trial_pick(uuid, uuid, date, text), public.marketing_trial_drop(uuid) from public, anon;
grant execute on function public.marketing_trial_set(uuid, text, uuid[], date, time, boolean), public.marketing_trial_yes(uuid, jsonb), public.marketing_trial_pick(uuid, uuid, date, text), public.marketing_trial_drop(uuid) to authenticated;

-- Other words, a draft again, or someone may be in it after all: a trial that hasn't finished needs a new yes too
create or replace function private.marketing_asset_trial() returns trigger language plpgsql security definer set search_path to '' as $$
begin
  if new.status = 'draft' or (new.caption, new.words) is distinct from (old.caption, old.words) or (old.nobody and not new.nobody) then
    update public.marketing_trials set state = 'open', yes_by = null where state = 'yes' and new.id = any (assets) and not (people_ok and new.status <> 'draft' and (new.caption, new.words) is not distinct from (old.caption, old.words))
      and not exists (select 1 from public.marketing_posts p where p.trial_id = marketing_trials.id and p.state = 'published');
  end if;
  return null;
end $$;
revoke all on function private.marketing_asset_trial() from public, anon, authenticated;
drop trigger if exists marketing_asset_trial on public.marketing_assets;
create trigger marketing_asset_trial after update of status, caption, words, nobody on public.marketing_assets for each row execute function private.marketing_asset_trial();

select private.watch_for_portal('marketing_trials');
commit;
