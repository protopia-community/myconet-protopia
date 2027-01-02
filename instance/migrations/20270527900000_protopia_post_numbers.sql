-- Likes and views of our posts (Roux, 2 Jan 2027): what Postiz last told us about each post that went out, one row per post, as
-- it stands now. Written by the portal's server only, and read only as part of marketing_results() by admins and circle leads.
-- Empty means the platform doesn't tell, which is something else than 0. Not watched: these move all day, and no open page has
-- to read itself again for that. Safe to run again. After 20270519900000.
begin;
set local lock_timeout = '5s';

create table if not exists public.marketing_post_numbers (
  post_id   uuid primary key references public.marketing_posts(id) on delete cascade,
  views     integer check (views >= 0),
  likes     integer check (likes >= 0),
  comments  integer check (comments >= 0),
  shares    integer check (shares >= 0),
  -- When Postiz was last asked, whatever it said
  read_at   timestamptz not null default now()
);
comment on table public.marketing_post_numbers is 'Likes and views per post, from Postiz. Written by the portal''s server only (modules/marketing/postiz-server).';
alter table public.marketing_post_numbers enable row level security;
revoke all on public.marketing_post_numbers from public, anon, authenticated;
grant select, insert, update, delete on public.marketing_post_numbers to service_role;

-- As it was, with the numbers beside the link's own
create or replace function public.marketing_results() returns jsonb language plpgsql stable security definer set search_path to '' as $$
begin
  perform private.growth_team();
  return coalesce((select jsonb_agg(r order by r.post_at desc) from (
    select p.id, p.asset_id, a.name, a.reason, n.slot, n.topic, p.platform, p.post_at, p.url, s.views, s.likes, s.comments, s.shares,
      coalesce((select sum(h.n) from public.growth_hits h where h.code = l.code and h.kind = 'open'), 0)::int as opened,
      coalesce((select sum(h.n) from public.growth_hits h where h.code = l.code and h.kind = 'visit'), 0)::int as visits,
      ((select count(*) from public.growth_arrivals x where x.code = l.code)
        + (select count(distinct m.contact_phone) from public.whatsapp_messages m where m.direction = 'inbound' and m.created_at >= p.post_at and m.body like '%(via ' || l.code || ')%'))::int as contacts
    from public.marketing_posts p join public.marketing_assets a on a.id = p.asset_id
      left join public.marketing_plan n on n.id = p.plan_id left join public.growth_links l on l.post_id = p.id
      left join public.marketing_post_numbers s on s.post_id = p.id
    where p.state = 'published' and p.post_at > now() - interval '120 days' order by p.post_at desc limit 400) r), '[]');
end $$;
revoke all on function public.marketing_results() from public, anon;
grant execute on function public.marketing_results() to authenticated;
commit;
