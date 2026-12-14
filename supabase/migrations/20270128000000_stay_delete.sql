-- An admin deletes a stay: out of the portal, kept in the database (Alban, 14 Dec 2026: "how can i delete a guest from
-- the bookings manually?"; Sonia: "we should still store the deleted user data but not visible in the portal").
--
-- For a test, a duplicate or a mistake. A guest who isn't coming is still Cancelled, which keeps the stay on screen.
--
--   · public.stays_deleted: the stay as it was, with everything on it (people, next step, payments, charges, log, its
--     room booking), in one row. The server only: no policy and no grant lets a signed-in person read it. The stay
--     leaves the live tables, so no screen, count, email, daily job or assistant can show it by forgetting a filter.
--   · public.stay_delete(stay): admins only, all or nothing. Refused when money came in (a payment checked, or seen by
--     Wise): the team's payments must keep showing it. Frees the bed, as Cancelled does (a room others share stays
--     booked for them). The private links stop working. Nobody is emailed. Files (photo, signature, payment
--     screenshot) stay in their private buckets, under the stay's id.
--   · public.stays_hidden_profiles(): the guests with no account whose only stays were deleted, so People and Roles
--     leave them out. They show again when they book again. Someone with an account, or in Members, is never hidden.
--   · private.stays_forget(): the promise to guests holds for a deleted stay too. Phone, arrival details and the
--     emergency contact go 12 months after the stay (or after it was deleted), a declined request after 6 months.
-- Safe to run again.

create table if not exists public.stays_deleted (
  stay_id              uuid primary key,
  ref                  text not null,
  deleted_at           timestamptz not null default now(),
  deleted_by           uuid references public.user_profiles(id) on delete set null,
  -- Everyone on it who has a profile (placeholder or account)
  profile_ids          uuid[] not null default '{}',
  -- { stay, people, staff, payments, charges, events, booking }, each as its table had it
  data                 jsonb not null check (jsonb_typeof(data) = 'object'),
  -- { contacts, emergency }: on their own, because they are forgotten sooner
  contacts             jsonb check (contacts is null or jsonb_typeof(contacts) = 'object'),
  contacts_purge_after date,
  purge_after          date
);
comment on table public.stays_deleted is 'Stays an admin deleted, kept whole and out of the portal. The server only. stay_delete(), 20270128000000';
alter table public.stays_deleted enable row level security;
revoke all on public.stays_deleted from anon, authenticated;

create or replace function public.stay_delete(p_stay uuid)
 returns void language plpgsql security definer set search_path to ''
as $$
declare
  v public.stays;
  v_people uuid[];
  v_profiles uuid[];
  v_data jsonb;
  v_contacts jsonb;
  v_purge date;
begin
  if not (select private.stays_admin()) then
    raise exception 'Only an admin can delete a stay' using errcode = '42501';
  end if;
  select * into v from public.stays where id = p_stay for update;
  if v.id is null then raise exception 'No such stay' using errcode = 'P0002'; end if;
  if exists (select 1 from public.stay_payments where stay_id = p_stay and (checked_at is not null or wise_seen is not null)) then
    raise exception 'Money came in for this stay, so it can''t be deleted' using errcode = '22023';
  end if;

  -- Keep it, as it is now
  select coalesce(array_agg(id), '{}') into v_people from public.stay_people where stay_id = p_stay;
  select coalesce(array_agg(distinct x), '{}') into v_profiles
    from (select profile_id as x from public.stay_people where stay_id = p_stay union select v.booker_id) t where x is not null;
  v_data := jsonb_build_object(
    'stay', to_jsonb(v),
    'people', (select coalesce(jsonb_agg(to_jsonb(p) order by p.sort_order), '[]') from public.stay_people p where p.stay_id = p_stay),
    'staff', (select to_jsonb(s) from public.stay_staff s where s.stay_id = p_stay),
    'payments', (select coalesce(jsonb_agg(to_jsonb(p) order by p.created_at), '[]') from public.stay_payments p where p.stay_id = p_stay),
    'charges', (select coalesce(jsonb_agg(to_jsonb(c) order by c.created_at), '[]') from public.stay_charges c where c.stay_id = p_stay),
    'events', (select coalesce(jsonb_agg(to_jsonb(e) order by e.id), '[]') from public.stay_events e where e.stay_id = p_stay),
    'booking', (select to_jsonb(b) from public.bookings b where b.id = v.booking_id));
  v_contacts := jsonb_build_object(
    'contacts', (select coalesce(jsonb_agg(to_jsonb(c)), '[]') from public.stay_contacts c where c.person_id = any (v_people)),
    'emergency', (select coalesce(jsonb_agg(to_jsonb(e)), '[]') from public.stay_emergency e where e.person_id = any (v_people)));
  select max(d) into v_purge from (
    select purge_after as d from public.stay_contacts where person_id = any (v_people)
    union all select purge_after from public.stay_emergency where person_id = any (v_people)) t;
  insert into public.stays_deleted (stay_id, ref, deleted_by, profile_ids, data, contacts, contacts_purge_after, purge_after)
  values (v.id, v.ref, (select auth.uid()), v_profiles, v_data, v_contacts,
          coalesce(v_purge, (current_date + interval '12 months')::date), v.purge_after);

  -- Its bed. Left booked, the nights would stay taken with nobody in them (and with the tiers on, the room would make a
  -- new stay). A closed stay whose room others were in too has nothing to give back: their nights stay as they are
  if v.booking_id is not null and not (v.stage in ('left', 'not_coming') and exists (
       select 1 from public.stays where booking_id = v.booking_id and id <> v.id and stage <> 'not_coming')) then
    perform private.stay_let_bed_go(v.booking_id, v.id);
  end if;

  -- People, contacts, links, next step, payments, charges and log go with it (on delete cascade)
  delete from public.stays where id = p_stay;

  -- Marked on site by hand and now with no stay: they'd still count as here. The mark's own log says why
  with gone as (
    delete from public.presence p where p.presence = 'on_site'
      and p.profile_id in (select h from private.stays_hidden_profiles() h) and p.profile_id = any (v_profiles)
    returning p.profile_id)
  insert into public.presence_log (profile_id, presence, note, by)
  select profile_id, null, 'Their stay was deleted', (select auth.uid()) from gone;
end $$;

-- Guests with no account of their own (a placeholder, or someone from the old sheets), not in Members, on a deleted stay
-- and on no other
create or replace function private.stays_hidden_profiles()
 returns setof uuid language sql stable security definer set search_path to ''
as $$
  select distinct up.id
    from public.stays_deleted d cross join unnest(d.profile_ids) as pid
    join public.user_profiles up on up.id = pid
    join auth.users u on u.id = up.id
   where up.approved is not true
     and (u.raw_user_meta_data->>'placeholder' = 'true' or u.raw_app_meta_data->>'ghost' = 'true')
     and not exists (select 1 from public.stay_people p where p.profile_id = up.id)
     and not exists (select 1 from public.stays s where s.booker_id = up.id)
$$;
revoke all on function private.stays_hidden_profiles() from public, anon, authenticated;

-- The same list for the team's screens; empty for anyone else
create or replace function public.stays_hidden_profiles()
 returns setof uuid language sql stable security definer set search_path to ''
as $$ select h from private.stays_hidden_profiles() h where (select private.stays_host()) $$;

revoke all on function public.stay_delete(uuid), public.stays_hidden_profiles() from public, anon;
grant execute on function public.stay_delete(uuid), public.stays_hidden_profiles() to authenticated;

-- Forget what is due: as before (20270106000000), and the same dates for deleted stays
create or replace function private.stays_forget()
 returns jsonb language plpgsql security definer set search_path to ''
as $$
declare v_stays int; v_contacts int; v_emergency int; v_incoming int;
begin
  delete from public.stay_contacts where purge_after is not null and purge_after <= current_date;
  get diagnostics v_contacts = row_count;
  delete from public.stay_emergency where purge_after is not null and purge_after <= current_date;
  get diagnostics v_emergency = row_count;
  delete from public.stays where purge_after is not null and purge_after <= current_date;
  get diagnostics v_stays = row_count;
  delete from public.stays_deleted where purge_after is not null and purge_after <= current_date;
  update public.stays_deleted set contacts = null where contacts is not null and contacts_purge_after <= current_date;
  delete from public.stay_request_log where at < now() - interval '30 days';
  delete from public.stay_incoming_payments where created_at < now() - interval '12 months';
  get diagnostics v_incoming = row_count;
  return jsonb_build_object('stays', v_stays, 'contacts', v_contacts, 'emergency', v_emergency, 'incoming', v_incoming);
end $$;
revoke all on function private.stays_forget() from public, anon, authenticated;
