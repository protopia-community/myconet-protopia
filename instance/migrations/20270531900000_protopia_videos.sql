-- Two good films a week, and what the next ones are (Roux, 2 Jan 2027).
--
-- * marketing_slots.per_week: how many of a standing post there are in a week. Empty: every day.
-- * public.marketing_ideas: the films to make next, each with a short brief and, once planned, the day it goes out. The post's maker
--   and the team write them. Someone who can't make one says so (marketing_idea_cant), and a spare one takes its day.
-- * marketing_plan.why: how a post fits the bigger picture, when the line the page works out isn't the right one.
-- Needs 20270519900000. Safe to run again.
begin;
set local lock_timeout = '5s';

do $$ begin
  if not exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = 'marketing_slots' and column_name = 'per_week') then
    alter table public.marketing_slots add column per_week smallint check (per_week between 1 and 6);
    -- Only the first time: what the team sets later stays
    update public.marketing_slots set per_week = 2, name = case when name = 'A film of the day' then 'A video' else name end where id = 'film';
  end if;
end $$;
grant update (per_week) on public.marketing_slots to authenticated;
alter table public.marketing_plan add column if not exists why text check (length(why) <= 300);

create table if not exists public.marketing_ideas (
  id          uuid primary key default gen_random_uuid(),
  slot        text not null default 'film' references public.marketing_slots(id),
  title       text not null check (length(btrim(title)) between 1 and 80),
  what        text check (length(what) <= 300),
  shots       text[] not null default '{}' check (cardinality(shots) <= 5 and length(array_to_string(shots, '')) <= 600),
  why         text check (length(why) <= 300),
  -- A person or something to know first, and by when to ask
  needs       text check (length(needs) <= 300),
  ask_by      date,
  make        text check (length(make) <= 80),
  -- The day it goes out. Empty: a spare one
  day         date,
  state       text not null default 'next' check (state in ('next', 'waiting')),
  reason      text check (length(reason) <= 300),
  sort        integer not null default 0,
  created_by  uuid default auth.uid() references public.user_profiles(id) on delete set null,
  created_at  timestamptz not null default now(),
  constraint marketing_ideas_waiting_has_no_day check (state = 'next' or day is null)
);
comment on table public.marketing_ideas is 'Films to make next, with a short brief. state waiting: someone couldn''t make it, and why.';
create unique index if not exists marketing_ideas_day_idx on public.marketing_ideas (slot, day) where day is not null;
create index if not exists marketing_ideas_created_by_idx on public.marketing_ideas (created_by);

-- The team, or who makes that post
create or replace function private.marketing_makes(p_slot text) returns boolean language sql stable security definer set search_path to ''
as $$ select coalesce(private.marketing_team(), false) or (coalesce(private.i_am_accepted(), false) and exists (select 1 from public.marketing_slots where id = p_slot and maker_id = (select auth.uid()))) $$;
revoke all on function private.marketing_makes(text) from public, anon;
grant execute on function private.marketing_makes(text) to authenticated;

alter table public.marketing_ideas enable row level security;
revoke all on public.marketing_ideas from public, anon, authenticated;
grant select, delete on public.marketing_ideas to authenticated;
grant insert (slot, title, what, shots, why, needs, ask_by, make, day, sort), update (title, what, shots, why, needs, ask_by, make, day, state, reason, sort) on public.marketing_ideas to authenticated;
grant select, insert, update, delete on public.marketing_ideas to service_role;
drop policy if exists "marketing ideas: the community reads" on public.marketing_ideas;
create policy "marketing ideas: the community reads" on public.marketing_ideas for select to authenticated using ((select private.i_am_accepted()));
drop policy if exists "marketing ideas: who makes it adds" on public.marketing_ideas;
create policy "marketing ideas: who makes it adds" on public.marketing_ideas for insert to authenticated with check (private.marketing_makes(slot));
drop policy if exists "marketing ideas: who makes it changes" on public.marketing_ideas;
create policy "marketing ideas: who makes it changes" on public.marketing_ideas for update to authenticated using (private.marketing_makes(slot)) with check (private.marketing_makes(slot));
drop policy if exists "marketing ideas: the team removes" on public.marketing_ideas;
create policy "marketing ideas: the team removes" on public.marketing_ideas for delete to authenticated using ((select private.marketing_team()));

-- "I can't make this one": it waits with the reason, and the first spare one takes its day; with less than four days to go one that
-- needs nobody else comes first. Answers with the one that took its place, or null: then that day simply has none
create or replace function public.marketing_idea_cant(p_id uuid, p_reason text) returns uuid language plpgsql security definer set search_path to '' as $$
declare v public.marketing_ideas; v_next public.marketing_ideas; v_plan public.marketing_plan;
begin
  select * into v from public.marketing_ideas where id = p_id for update;
  if not found or not (select private.marketing_makes(v.slot)) then raise exception 'Who makes it, or the team, decides that.' using errcode = '42501'; end if;
  if v.state = 'waiting' then return null; end if;
  select * into v_plan from public.marketing_plan where slot = v.slot and topic_id = 'idea:' || v.id and day >= private.community_today() order by day limit 1 for update;
  if v_plan.id is null and v.day is not null then select * into v_plan from public.marketing_plan where slot = v.slot and day = v.day and topic is null for update; end if;
  if v_plan.asset_id is not null then raise exception 'There’s a clip for it already. Take that out first.' using errcode = 'P0001'; end if;
  update public.marketing_ideas set state = 'waiting', reason = nullif(btrim(left(p_reason, 300)), ''), day = null where id = v.id;
  -- Someone had written it into the plan: that day is free for the next
  if v_plan.topic_id = 'idea:' || v.id then perform private.marketing_plan_put(v_plan.day, v.slot, '{"topic_kind":"","topic_id":"","topic":"","topic_mark":""}'); end if;
  if v.day is null or v.day < private.community_today() then return null; end if;
  select * into v_next from public.marketing_ideas where slot = v.slot and state = 'next' and day is null and id <> v.id
    order by (v.day - private.community_today() < 4 and needs is not null), sort, created_at limit 1 for update;
  if v_next.id is null then return null; end if;
  update public.marketing_ideas set day = v.day, ask_by = null where id = v_next.id;
  return v_next.id;
end $$;
revoke all on function public.marketing_idea_cant(uuid, text) from public, anon;
grant execute on function public.marketing_idea_cant(uuid, text) to authenticated;

-- As in 20270519900000, with why
create or replace function private.marketing_plan_put(p_day date, p_slot text, p jsonb) returns public.marketing_plan language plpgsql security definer set search_path to '' as $$
declare v public.marketing_plan;
begin
  if p_day < private.community_today() then raise exception 'That day is over.' using errcode = 'P0001'; end if;
  if p_day > private.community_today() + 366 then raise exception 'That is more than a year away.' using errcode = 'P0001'; end if;
  insert into public.marketing_plan (day, slot) values (p_day, p_slot) on conflict (day, slot) do nothing;
  select * into v from public.marketing_plan where day = p_day and slot = p_slot for update;
  -- Inside the portal only, so it needs no new yes
  if p ? 'why' and p - 'why' = '{}'::jsonb then
    update public.marketing_plan set why = nullif(btrim(p->>'why'), ''), updated_by = (select auth.uid()), updated_at = now() where id = v.id returning * into v;
    return v;
  end if;
  if exists (select 1 from public.marketing_posts where plan_id = v.id and state in ('sending', 'scheduled', 'held', 'published')) then
    raise exception 'It’s in the posting schedule. Take it off there first.' using errcode = 'P0001';
  end if;
  update public.marketing_plan set
    at = case when p ? 'at' then nullif(p->>'at', '')::time else v.at end,
    platforms = case when p ? 'platforms' then case when jsonb_typeof(p->'platforms') = 'array' then array(select jsonb_array_elements_text(p->'platforms')) end else v.platforms end,
    topic_kind = case when p ? 'topic_kind' then nullif(p->>'topic_kind', '') else v.topic_kind end,
    topic_id = case when p ? 'topic_id' then nullif(p->>'topic_id', '') else v.topic_id end,
    topic = case when p ? 'topic' then nullif(btrim(p->>'topic'), '') else v.topic end,
    topic_mark = case when p ? 'topic_mark' then nullif(p->>'topic_mark', '') else v.topic_mark end,
    asset_id = case when p ? 'asset_id' then nullif(p->>'asset_id', '')::uuid else v.asset_id end,
    note = case when p ? 'note' then nullif(btrim(p->>'note'), '') else v.note end,
    -- It says why this is here, so something else needs its own
    why = case when p ? 'why' then nullif(btrim(p->>'why'), '') when p ? 'topic' and nullif(btrim(p->>'topic'), '') is distinct from v.topic then null else v.why end,
    -- A yes from the people in one file says nothing about the next
    people_ok = case when p ? 'people_ok' then coalesce((p->>'people_ok')::boolean, false) when p ? 'asset_id' and nullif(p->>'asset_id', '')::uuid is distinct from v.asset_id then false else v.people_ok end,
    state = case when coalesce((p->>'skipped')::boolean, false) then 'skipped' else 'open' end,
    yes_by = null, yes_at = null, updated_by = (select auth.uid()), updated_at = now()
    where id = v.id returning * into v;
  return v;
end $$;
revoke all on function private.marketing_plan_put(date, text, jsonb) from public, anon, authenticated;

select private.watch_for_portal('marketing_ideas');
commit;
