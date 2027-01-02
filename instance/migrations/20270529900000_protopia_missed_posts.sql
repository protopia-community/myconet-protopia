-- Posts of the plan that didn't go out (Roux, 2 Jan 2027): what someone decided about each. Move it to another time, say it was
-- posted by hand, or let it go. One row per post of the plan, and the post itself stays where it was, so the week still tells
-- what happened. Empty: nobody decided yet, and the page shows it. Safe to run again. After 20270519900000.
begin;
set local lock_timeout = '5s';

create table if not exists public.marketing_missed (
  plan_id     uuid primary key references public.marketing_plan(id) on delete cascade,
  what        text not null check (what in ('moved', 'by_hand', 'let_go')),
  -- Where it went, when it was moved
  moved_to    uuid references public.marketing_plan(id) on delete set null,
  url         text check (url ~ '^https?://' and length(url) <= 1000),
  decided_by  uuid references public.user_profiles(id) on delete set null,
  decided_at  timestamptz not null default now()
);
comment on table public.marketing_missed is 'What was decided about posts that didn''t go out. Written only through marketing_plan_missed().';
create index if not exists marketing_missed_moved_to_idx on public.marketing_missed (moved_to);
create index if not exists marketing_missed_decided_by_idx on public.marketing_missed (decided_by);
alter table public.marketing_missed enable row level security;
revoke all on public.marketing_missed from public, anon, authenticated;
grant select on public.marketing_missed to authenticated;
grant select, insert, update, delete on public.marketing_missed to service_role;
drop policy if exists "marketing missed: the community reads" on public.marketing_missed;
create policy "marketing missed: the community reads" on public.marketing_missed for select to authenticated using ((select private.i_am_accepted()));

-- p: { what: 'move', to_day, to_at } | { what: 'by_hand', url } | { what: 'let_go' } | { what: 'open' } (undecided again), with
-- topic_kind, topic_id, topic, topic_mark and asset_id as the page showed them, for a suggestion nobody had chosen.
-- A moved post needs a yes at its new time. Answers with the post it is now: the new one, or the same
create or replace function public.marketing_plan_missed(p_day date, p_slot text, p jsonb) returns uuid language plpgsql security definer set search_path to '' as $$
declare v public.marketing_plan; v_to public.marketing_plan; v_slot public.marketing_slots; v_places text[]; v_put jsonb;
  v_now timestamp := now() at time zone coalesce((select time_zone from public.community_settings where id), 'UTC');
  v_what text := p->>'what'; v_day date := nullif(p->>'to_day', '')::date; v_at time := nullif(p->>'to_at', '')::time;
begin
  if not coalesce((select private.marketing_team()), false) then raise exception 'The team decides that.' using errcode = '42501'; end if;
  if coalesce(v_what, '') not in ('move', 'by_hand', 'let_go', 'open') then raise exception 'Choose what to do with it.' using errcode = 'P0001'; end if;
  select * into v_slot from public.marketing_slots where id = p_slot;
  if not found then raise exception 'There is no such post in the day.' using errcode = 'P0001'; end if;
  if p_day < private.community_today() - 60 then raise exception 'That is too long ago.' using errcode = 'P0001'; end if;
  select * into v from public.marketing_plan where day = p_day and slot = p_slot for update;
  if p_day + coalesce(v.at, v_slot.at) > v_now then raise exception 'Its time hasn’t come yet.' using errcode = 'P0001'; end if;
  if v.id is null or (v.asset_id is null and v.topic is null and v.state = 'open') then
    if v_what = 'open' then return v.id; end if;
    insert into public.marketing_plan (day, slot, topic_kind, topic_id, topic, topic_mark, asset_id, updated_by)
      values (p_day, p_slot, nullif(p->>'topic_kind', ''), nullif(p->>'topic_id', ''), nullif(btrim(p->>'topic'), ''), nullif(p->>'topic_mark', ''), nullif(p->>'asset_id', '')::uuid, (select auth.uid()))
      on conflict (day, slot) do update set topic_kind = excluded.topic_kind, topic_id = excluded.topic_id, topic = excluded.topic, topic_mark = excluded.topic_mark, asset_id = excluded.asset_id, updated_by = excluded.updated_by, updated_at = now()
      returning * into v;
  end if;
  if exists (select 1 from public.marketing_posts where plan_id = v.id and state in ('sending', 'scheduled', 'held')) then
    raise exception 'It’s still in the posting schedule. Take it off there first.' using errcode = 'P0001';
  end if;
  if v_what = 'open' then
    if exists (select 1 from public.marketing_missed where plan_id = v.id and what = 'moved') then raise exception 'It was moved. Change it where it is now.' using errcode = 'P0001'; end if;
    delete from public.marketing_missed where plan_id = v.id;
    return v.id;
  end if;
  if exists (select 1 from public.marketing_missed where plan_id = v.id) then raise exception 'Someone decided about this one already. Look again.' using errcode = 'P0001'; end if;

  if v_what = 'move' then
    if v_day is null or v_at is null then raise exception 'Choose a day and a time.' using errcode = 'P0001'; end if;
    if v_day + v_at <= v_now then raise exception 'That time is over too. Choose a later one.' using errcode = 'P0001'; end if;
    -- It got to some of its places: only the others are left
    if exists (select 1 from public.marketing_posts where plan_id = v.id and state = 'published') then
      select array_agg(distinct x) into v_places from (select split_part(platform, '-', 1) x from public.marketing_posts where plan_id = v.id and state = 'error'
        except select split_part(platform, '-', 1) from public.marketing_posts where plan_id = v.id and state = 'published') e;
      if v_places is null then raise exception 'It went out everywhere.' using errcode = 'P0001'; end if;
    end if;
    v_put := jsonb_build_object('at', to_char(v_at, 'HH24:MI'));
    if v_day = p_day then
      if v_places is not null then raise exception 'Part of it went out that day. Choose another day for the rest.' using errcode = 'P0001'; end if;
      update public.marketing_posts set state = 'cancelled' where plan_id = v.id and state = 'error';
      return (private.marketing_plan_put(v_day, p_slot, v_put || jsonb_build_object('people_ok', v.people_ok))).id;
    end if;
    select * into v_to from public.marketing_plan where day = v_day and slot = p_slot for update;
    if found and (v_to.asset_id is not null or v_to.topic is not null or v_to.state <> 'open' or exists (select 1 from public.marketing_posts where plan_id = v_to.id and state <> 'cancelled')) then
      raise exception 'That day has a post already. Choose another day.' using errcode = 'P0001';
    end if;
    v_put := v_put || jsonb_build_object('topic_kind', coalesce(v.topic_kind, ''), 'topic_id', coalesce(v.topic_id, ''), 'topic', coalesce(v.topic, ''), 'topic_mark', coalesce(v.topic_mark, ''),
      'asset_id', coalesce(v.asset_id::text, ''), 'people_ok', v.people_ok);
    if v_to.note is null then v_put := v_put || jsonb_build_object('note', coalesce(v.note, '')); end if;
    if v_places is not null or v.platforms is not null then v_put := v_put || jsonb_build_object('platforms', to_jsonb(coalesce(v_places, v.platforms))); end if;
    v_to := private.marketing_plan_put(v_day, p_slot, v_put);
    insert into public.marketing_missed (plan_id, what, moved_to, decided_by) values (v.id, 'moved', v_to.id, (select auth.uid()));
    return v_to.id;
  end if;

  insert into public.marketing_missed (plan_id, what, url, decided_by)
    values (v.id, v_what, case when v_what = 'by_hand' then nullif(btrim(p->>'url'), '') end, (select auth.uid()));
  if v_what = 'by_hand' then update public.marketing_assets set status = 'posted', posted_on = coalesce(posted_on, p_day) where id = v.asset_id; end if;
  return v.id;
end $$;
revoke all on function public.marketing_plan_missed(date, text, jsonb) from public, anon;
grant execute on function public.marketing_plan_missed(date, text, jsonb) to authenticated;
commit;
