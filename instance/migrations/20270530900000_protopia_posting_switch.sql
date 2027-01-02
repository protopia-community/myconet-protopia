-- One switch for the automated posting (Roux, 2 Jan 2027): while it's off, everything can be planned and approved, and nothing goes
-- to Postiz. Each time someone turns it is a row, so the plan can tell a post that was missed from one whose time passed while
-- posting was off. Empty: off. Safe to run again.
begin;
set local lock_timeout = '5s';

create table if not exists public.marketing_posting (
  at      timestamptz primary key default clock_timestamp(),
  is_on   boolean not null,
  set_by  uuid references public.user_profiles(id) on delete set null
);
comment on table public.marketing_posting is 'When the automated posting was turned on and off; the last row counts, none is off. Written only through marketing_posting_set().';
create index if not exists marketing_posting_set_by_idx on public.marketing_posting (set_by);
alter table public.marketing_posting enable row level security;
revoke all on public.marketing_posting from public, anon, authenticated;
grant select on public.marketing_posting to authenticated;
grant select, insert, update, delete on public.marketing_posting to service_role;
drop policy if exists "marketing posting: the community reads" on public.marketing_posting;
create policy "marketing posting: the community reads" on public.marketing_posting for select to authenticated using ((select private.i_am_accepted()));

create or replace function public.marketing_posting_set(p_on boolean) returns boolean language plpgsql security definer set search_path to '' as $$
begin
  if not coalesce((select private.my_role()) = 'admin', false) then raise exception 'An admin turns posting on and off.' using errcode = '42501'; end if;
  if p_on is null then raise exception 'On or off?' using errcode = 'P0001'; end if;
  -- One at a time, so two taps make one row
  lock table public.marketing_posting in share row exclusive mode;
  if coalesce((select is_on from public.marketing_posting order by at desc limit 1), false) is distinct from p_on then
    insert into public.marketing_posting (is_on, set_by) values (p_on, (select auth.uid()));
  end if;
  return p_on;
end $$;
revoke all on function public.marketing_posting_set(boolean) from public, anon;
grant execute on function public.marketing_posting_set(boolean) to authenticated;
select private.watch_for_portal('marketing_posting');
commit;
