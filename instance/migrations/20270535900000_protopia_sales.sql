-- Sales and Marketing as the sales lead works with them (asked for on WhatsApp, 2 Jan 2027).
--
-- * public.strategy_texts: the sales and the marketing strategy as text. Each save is a new row: the newest counts, the others are kept.
--   Sales: admins. Marketing: the community reads, admins and circle leads write.
-- * public.sales_deals: the tracker. Partners, companies, organisers and the sites we're listed on, each with a status and a next step.
--   People who ask for a stay are leads (People › Leads) and aren't copied here.
-- * public.sales_sorted: which offer an amount belongs to, when someone said so. Amounts themselves stay where they are (money_now).
-- * public.sales_goals: what each pillar should bring in a month.
-- * public.sales_now() and sales_act(): admins only, as for money.
-- * public.marketing_calendar: the content calendar, a theme a week and a purpose a day. Ideas only: nothing in it is ever posted.
--   Putting one in the posting plan goes through marketing_plan_set(), with its own yes.
-- * public.performance_now(): how many deals there are by pillar and status. Admins and circle leads: no names, no amounts.
-- The texts, names and amounts themselves are never in this file: the repo is public.
-- Needs 20270509900000, 20270519900000 and 20270520900000. Safe to run again.
begin;
set local lock_timeout = '5s';

create table if not exists public.strategy_texts (
  id        bigint generated always as identity primary key,
  key       text not null check (key in ('sales', 'marketing')),
  -- The few lines shown over the numbers
  summary   text check (length(summary) <= 1500),
  body      text not null check (length(btrim(body)) between 1 and 60000),
  saved_by  uuid references public.user_profiles(id) on delete set null,
  saved_at  timestamptz not null default now()
);
create index if not exists strategy_texts_key on public.strategy_texts (key, id desc);
create index if not exists strategy_texts_saved_by on public.strategy_texts (saved_by);
alter table public.strategy_texts enable row level security;
revoke all on public.strategy_texts from public, anon, authenticated;
grant select on public.strategy_texts to authenticated;
grant all on public.strategy_texts to service_role;
drop policy if exists "strategy: who it is for reads" on public.strategy_texts;
create policy "strategy: who it is for reads" on public.strategy_texts for select to authenticated
  using (case key when 'marketing' then (select private.i_am_accepted()) else (select private.stays_admin()) end);

-- p_was: the one that was open. Someone else's newer text is never written over
create or replace function public.strategy_save(p_key text, p_summary text, p_body text, p_was bigint) returns bigint language plpgsql security definer set search_path to '' as $$
declare v_last bigint; v_id bigint;
begin
  if not coalesce(case p_key when 'marketing' then (select private.marketing_team()) when 'sales' then (select private.stays_admin()) end, false) then raise exception 'Only the team changes this.' using errcode = '42501'; end if;
  perform pg_advisory_xact_lock(hashtext('strategy_texts:' || p_key));
  select max(id) into v_last from public.strategy_texts where key = p_key;
  if v_last is distinct from p_was then raise exception 'Someone changed it in the meantime. Copy your text, then open the page again.' using errcode = 'P0001'; end if;
  if btrim(coalesce(p_body, '')) = '' then raise exception 'There is no text in it.' using errcode = 'P0001'; end if;
  insert into public.strategy_texts (key, summary, body, saved_by) values (p_key, nullif(btrim(p_summary), ''), btrim(p_body), (select auth.uid())) returning id into v_id;
  return v_id;
end $$;
revoke all on function public.strategy_save(text, text, text, bigint) from public, anon;
grant execute on function public.strategy_save(text, text, text, bigint) to authenticated;

create table if not exists public.sales_deals (
  id           uuid primary key default gen_random_uuid(),
  sort         integer not null default 0,
  name         text not null check (length(btrim(name)) between 1 and 160),
  -- Empty: not known yet
  offer        text check (offer in ('coliving', 'own_event', 'contribution', 'immersion', 'micro_event', 'leadership', 'offsite')),
  channel_type text check (channel_type in ('owned', 'platform', 'partner', 'referral', 'outreach')),
  channel      text check (length(channel) <= 160),
  status       text not null default 'new' check (status in ('new', 'review', 'contacted', 'talking', 'proposal', 'verbal', 'won', 'completed', 'lost', 'online', 'info', 'submitted')),
  owner        text check (length(owner) <= 80),
  next_step    text check (length(next_step) <= 300),
  next_on      date,
  -- In dollars
  value        numeric(12, 2) check (value > 0),
  last_contact date,
  notes        text check (length(notes) <= 2000),
  source       text check (length(source) <= 160),
  source_url   text check (source_url ~ '^https://' and length(source_url) <= 500),
  created_by   uuid references public.user_profiles(id) on delete set null,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  -- Taken out: kept, not shown
  removed_at   timestamptz
);
create index if not exists sales_deals_created_by on public.sales_deals (created_by);
create table if not exists public.sales_sorted (
  -- 'stay:<id>' or 'entry:<id>'
  key     text primary key check (key ~ '^(stay|entry):[0-9a-f-]{36}$'),
  offer   text not null check (offer in ('coliving', 'own_event', 'contribution', 'immersion', 'micro_event', 'leadership', 'offsite', 'other')),
  by_id   uuid references public.user_profiles(id) on delete set null,
  at      timestamptz not null default now()
);
create index if not exists sales_sorted_by on public.sales_sorted (by_id);
create table if not exists public.sales_goals (
  pillar  text primary key check (pillar in ('b2c', 'b2b2c', 'b2b')),
  amount  numeric(12, 2) not null check (amount > 0),
  by_id   uuid references public.user_profiles(id) on delete set null,
  at      timestamptz not null default now()
);
create index if not exists sales_goals_by on public.sales_goals (by_id);
alter table public.sales_deals enable row level security;
alter table public.sales_sorted enable row level security;
alter table public.sales_goals enable row level security;
-- Nobody reads or writes them directly: the functions below decide
revoke all on public.sales_deals, public.sales_sorted, public.sales_goals from public, anon, authenticated;
grant all on public.sales_deals, public.sales_sorted, public.sales_goals to service_role;

create or replace function public.sales_now() returns jsonb language plpgsql stable security definer set search_path to '' as $$
begin
  perform private.money_admin();
  return jsonb_build_object(
    'today', private.community_today(),
    'deals', (select coalesce(jsonb_agg(to_jsonb(d) - 'created_by' - 'removed_at' order by d.sort, d.created_at), '[]') from public.sales_deals d where d.removed_at is null),
    'sorted', (select coalesce(jsonb_object_agg(s.key, s.offer), '{}') from public.sales_sorted s),
    'goals', (select coalesce(jsonb_object_agg(g.pillar, g.amount), '{}') from public.sales_goals g),
    -- What a stay is, by what the team says it is, else its nights and hours (as on the guest checklist). Null: someone has to say
    'stays', (select coalesce(jsonb_object_agg(s.id, case (private.guest_types(s))[1] when 'volunteer' then 'contribution' when 'apprentice' then 'contribution' when 'event' then 'own_event' when 'guest' then 'coliving' when 'digital_nomad' then 'coliving' end), '{}')
      from public.stays s where s.stage in ('confirmed', 'deposit_paid', 'fully_paid', 'arriving', 'on_site', 'left') or exists (select 1 from public.stay_payments y where y.stay_id = s.id and y.checked_at is not null)));
end $$;
revoke all on function public.sales_now() from public, anon;
grant execute on function public.sales_now() to authenticated;

-- p.action: save (new, or p.id; what isn't in it stays) · remove · restore · sort · goal
create or replace function public.sales_act(p jsonb) returns jsonb language plpgsql security definer set search_path to '' as $$
declare a text := p->>'action'; me uuid := (select auth.uid()); v public.sales_deals; v_id uuid := nullif(p->>'id', '')::uuid;
begin
  perform private.money_admin();
  if a = 'save' then
    if v_id is null then
      insert into public.sales_deals (name, sort, created_by) values (btrim(p->>'name'), coalesce((select max(sort) from public.sales_deals), 0) + 1, me) returning id into v_id;
    end if;
    select * into v from public.sales_deals where id = v_id and removed_at is null for update;
    if not found then raise exception 'That was taken out in the meantime.' using errcode = 'P0001'; end if;
    update public.sales_deals set
      name = case when p ? 'name' then btrim(p->>'name') else v.name end,
      offer = case when p ? 'offer' then nullif(p->>'offer', '') else v.offer end,
      channel_type = case when p ? 'channel_type' then nullif(p->>'channel_type', '') else v.channel_type end,
      channel = case when p ? 'channel' then nullif(btrim(p->>'channel'), '') else v.channel end,
      status = case when p ? 'status' then p->>'status' else v.status end,
      owner = case when p ? 'owner' then nullif(btrim(p->>'owner'), '') else v.owner end,
      next_step = case when p ? 'next_step' then nullif(btrim(p->>'next_step'), '') else v.next_step end,
      next_on = case when p ? 'next_on' then nullif(p->>'next_on', '')::date else v.next_on end,
      value = case when p ? 'value' then nullif(p->>'value', '')::numeric else v.value end,
      last_contact = case when p ? 'last_contact' then nullif(p->>'last_contact', '')::date else v.last_contact end,
      notes = case when p ? 'notes' then nullif(btrim(p->>'notes'), '') else v.notes end,
      source = case when p ? 'source' then nullif(btrim(p->>'source'), '') else v.source end,
      source_url = case when p ? 'source_url' then nullif(btrim(p->>'source_url'), '') else v.source_url end,
      updated_at = now() where id = v_id;
    return jsonb_build_object('id', v_id);
  elsif a in ('remove', 'restore') then
    update public.sales_deals set removed_at = case when a = 'remove' then now() end, updated_at = now() where id = v_id;
    if not found then raise exception 'That isn''t here any more.' using errcode = 'P0001'; end if;
  elsif a = 'sort' then
    if nullif(p->>'offer', '') is null then delete from public.sales_sorted where key = p->>'key';
    else insert into public.sales_sorted (key, offer, by_id) values (p->>'key', p->>'offer', me) on conflict (key) do update set offer = excluded.offer, by_id = excluded.by_id, at = now(); end if;
  elsif a = 'goal' then
    if nullif(p->>'amount', '') is null then delete from public.sales_goals where pillar = p->>'pillar';
    else insert into public.sales_goals (pillar, amount, by_id) values (p->>'pillar', (p->>'amount')::numeric, me) on conflict (pillar) do update set amount = excluded.amount, by_id = excluded.by_id, at = now(); end if;
  else raise exception 'Unknown action.' using errcode = 'P0001';
  end if;
  return '{"ok": true}';
end $$;
revoke all on function public.sales_act(jsonb) from public, anon;
grant execute on function public.sales_act(jsonb) to authenticated;

create or replace function public.performance_now() returns jsonb language plpgsql stable security definer set search_path to '' as $$
begin
  perform private.growth_team();
  return jsonb_build_object(
    'deals', (select coalesce(jsonb_agg(to_jsonb(r)), '[]') from (select d.offer, d.status, count(*)::int as n from public.sales_deals d where d.removed_at is null group by 1, 2) r),
    'overdue', (select count(*) from public.sales_deals d where d.removed_at is null and d.next_on < private.community_today() and d.status in ('new', 'review', 'contacted', 'talking', 'proposal', 'verbal')));
end $$;
revoke all on function public.performance_now() from public, anon;
grant execute on function public.performance_now() to authenticated;

create table if not exists public.marketing_calendar (
  id           uuid primary key default gen_random_uuid(),
  day          date not null,
  theme        text not null check (length(btrim(theme)) between 1 and 80),
  purpose      text not null check (purpose in ('educate', 'sell', 'entertain', 'inspire')),
  -- Empty: open, whoever makes it picks
  topic        text check (length(btrim(topic)) between 1 and 120),
  format       text check (length(format) <= 40),
  cta          text check (length(cta) <= 120),
  sales_focus  text check (length(sales_focus) <= 120),
  owner        text check (length(owner) <= 80),
  state        text not null default 'idea' check (state in ('idea', 'planned', 'making', 'review', 'scheduled', 'published', 'skipped')),
  note         text check (length(note) <= 500),
  created_by   uuid default auth.uid() references public.user_profiles(id) on delete set null,
  created_at   timestamptz not null default now(),
  unique (day, purpose)
);
create index if not exists marketing_calendar_created_by on public.marketing_calendar (created_by);
comment on table public.marketing_calendar is 'The content calendar: what each day is meant to be about. Nothing here is posted; the posting plan is marketing_plan.';
alter table public.marketing_calendar enable row level security;
revoke all on public.marketing_calendar from public, anon, authenticated;
grant select, delete on public.marketing_calendar to authenticated;
grant insert (day, theme, purpose, topic, format, cta, sales_focus, owner, state, note), update (day, theme, purpose, topic, format, cta, sales_focus, owner, state, note) on public.marketing_calendar to authenticated;
grant all on public.marketing_calendar to service_role;
drop policy if exists "marketing calendar: the community reads" on public.marketing_calendar;
create policy "marketing calendar: the community reads" on public.marketing_calendar for select to authenticated using ((select private.i_am_accepted()));
drop policy if exists "marketing calendar: the team adds" on public.marketing_calendar;
create policy "marketing calendar: the team adds" on public.marketing_calendar for insert to authenticated with check ((select private.marketing_team()));
drop policy if exists "marketing calendar: the team changes" on public.marketing_calendar;
create policy "marketing calendar: the team changes" on public.marketing_calendar for update to authenticated using ((select private.marketing_team())) with check ((select private.marketing_team()));
drop policy if exists "marketing calendar: the team removes" on public.marketing_calendar;
create policy "marketing calendar: the team removes" on public.marketing_calendar for delete to authenticated using ((select private.marketing_team()));

select private.watch_for_portal(t) from unnest(array['strategy_texts', 'sales_deals', 'sales_sorted', 'sales_goals', 'marketing_calendar']) t;
commit;
