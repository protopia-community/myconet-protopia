-- An admin deletes a stay for good (web/src/modules/m20-stays/admin/delete-stay.ts: Not coming first, then delete),
-- proven on a local Postgres with made-up people. Run it with supabase/tests/run.sh stay-delete-boundary.sql (it
-- refuses any host but 127.0.0.1 / localhost). Everything happens in one transaction that is rolled back. Prints only
-- test names and counts.

\set ON_ERROR_STOP 1
begin;
-- The bookings → stays trigger is deferred to commit; here it fires after each statement, as it would at commit
set constraints all immediate;
set local timezone = 'UTC';

create schema if not exists tests;
grant usage on schema tests to anon, authenticated, service_role;
create table tests.results (n serial, label text, pass boolean);
grant insert, select on tests.results to anon, authenticated, service_role;
grant usage on sequence tests.results_n_seq to anon, authenticated, service_role;
-- How many rows a statement touched (RLS hides rows: 0), or -1 when it was refused
create function tests.rows(q text) returns int language plpgsql as $$
declare n int; begin execute q; get diagnostics n = row_count; return n; exception when insufficient_privilege then return -1; end $$;
create function tests.ok(label text, pass boolean) returns void language sql as $$
  insert into tests.results (label, pass) values (label, coalesce(pass, false)) $$;
grant execute on all functions in schema tests to anon, authenticated, service_role;

-- ── Made-up people, rooms, stays and their room bookings ──────────────────────
insert into auth.users (id, email, raw_user_meta_data) values
  ('00000000-0000-0000-0000-00000000000a', 'a@example.test', '{"first_name":"Ada"}'),
  ('00000000-0000-0000-0000-00000000000b', 'h@example.test', '{"first_name":"Hal"}'),
  ('00000000-0000-0000-0000-00000000000d', 'm@example.test', '{"first_name":"Mia"}'),
  ('00000000-0000-0000-0000-00000000000f', 'o@example.test', '{"first_name":"Oli"}');
insert into public.circles (slug, name) values ('hospitality', 'Hospitality') on conflict do nothing;
update public.circles set duties = '{hosting}' where slug = 'hospitality';
update public.user_profiles set role = 'admin' where id = '00000000-0000-0000-0000-00000000000a';
update public.user_profiles set role = 'circle_lead', lead_circles = '{hospitality}' where id = '00000000-0000-0000-0000-00000000000b';
update public.user_profiles set role = 'member' where id in ('00000000-0000-0000-0000-00000000000d', '00000000-0000-0000-0000-00000000000f');

select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', true);
insert into public.booking_items (id, name, category, requires_approval) values
  ('00000000-0000-0000-0000-0000000000a1', 'Room one', 'accommodation', false),
  ('00000000-0000-0000-0000-0000000000a2', 'Shared room', 'accommodation', false);
insert into public.bookings (id, item_id, user_id, starts_at, ends_at, note) values
  ('00000000-0000-0000-0000-0000000000e1', '00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-00000000000d', '2027-03-01 00:00Z', '2027-03-20 00:00Z', 'Stay 1'),
  ('00000000-0000-0000-0000-0000000000e2', '00000000-0000-0000-0000-0000000000a2', '00000000-0000-0000-0000-00000000000d', '2027-04-01 00:00Z', '2027-04-10 00:00Z', 'Stays 2 and 3');
update public.bookings set status = 'confirmed' where status <> 'confirmed';
delete from public.stays;
-- s1 alone in Room one; s2 and s3 share a room
insert into public.stays (id, booker_id, item_id, booking_id, check_in, check_out, stage, source_channel) values
  ('00000000-0000-0000-0000-0000000000b1', '00000000-0000-0000-0000-00000000000d', '00000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-0000000000e1', '2027-03-01', '2027-03-20', 'confirmed', 'website'),
  ('00000000-0000-0000-0000-0000000000b2', '00000000-0000-0000-0000-00000000000d', '00000000-0000-0000-0000-0000000000a2', '00000000-0000-0000-0000-0000000000e2', '2027-04-01', '2027-04-10', 'confirmed', 'website'),
  ('00000000-0000-0000-0000-0000000000b3', '00000000-0000-0000-0000-00000000000f', '00000000-0000-0000-0000-0000000000a2', '00000000-0000-0000-0000-0000000000e2', '2027-04-01', '2027-04-10', 'confirmed', 'website');
insert into public.stay_people (id, stay_id, profile_id, is_booker, first_name, email) values
  ('00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-0000000000b1', '00000000-0000-0000-0000-00000000000d', true, 'Mia', 'm@example.test');
insert into public.stay_contacts (person_id, phone) values ('00000000-0000-0000-0000-0000000000c1', '+50600000000');
insert into public.stay_links (hash, person_id) values (repeat('a', 64), '00000000-0000-0000-0000-0000000000c1');
insert into public.stay_staff (stay_id, next_step) values ('00000000-0000-0000-0000-0000000000b1', 'Call');
insert into public.stay_charges (stay_id, kind, amount) values ('00000000-0000-0000-0000-0000000000b1', 'food', 140);
insert into public.stay_payments (stay_id, amount, claimed_at) values ('00000000-0000-0000-0000-0000000000b1', 100, now());

-- ── Who may not ───────────────────────────────────────────────────────────────
set local role anon;
select tests.ok('visitor: cannot delete a stay', tests.rows($q$delete from public.stays$q$) <= 0);
set local role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000d', true);
select tests.ok('the guest: cannot delete their own stay', tests.rows($q$delete from public.stays$q$) = 0);
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000b', true);
select tests.ok('hospitality lead: cannot delete a stay', tests.rows($q$delete from public.stays$q$) = 0);
select tests.ok('  all three are still there', (select count(*) from public.stays) = 3);

-- ── An admin ──────────────────────────────────────────────────────────────────
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', true);
select tests.ok('admin: moves it to Not coming', tests.rows($q$update public.stays set stage = 'not_coming' where id = '00000000-0000-0000-0000-0000000000b1'$q$) = 1);
select tests.ok('  its room is free', (select status from public.bookings where id = '00000000-0000-0000-0000-0000000000e1') = 'cancelled');
select tests.ok('admin: deletes it, charges and all', tests.rows($q$delete from public.stays where id = '00000000-0000-0000-0000-0000000000b1'$q$) = 1);

select tests.ok('admin: deletes one of two in a shared room',
  tests.rows($q$update public.stays set stage = 'not_coming' where id = '00000000-0000-0000-0000-0000000000b2'$q$) = 1
  and tests.rows($q$delete from public.stays where id = '00000000-0000-0000-0000-0000000000b2'$q$) = 1);
select tests.ok('  the room stays booked for the other', (select status from public.bookings where id = '00000000-0000-0000-0000-0000000000e2') = 'confirmed'
  and (select stage from public.stays where id = '00000000-0000-0000-0000-0000000000b3') = 'confirmed');

reset role;
select tests.ok('nothing of the deleted stay is left', (select count(*) from public.stay_people) + (select count(*) from public.stay_contacts)
  + (select count(*) from public.stay_links) + (select count(*) from public.stay_staff) + (select count(*) from public.stay_charges)
  + (select count(*) from public.stay_payments) + (select count(*) from public.stay_events where stay_id <> '00000000-0000-0000-0000-0000000000b3') = 0);
select tests.ok('the guest''s profile is kept', exists (select 1 from public.user_profiles where id = '00000000-0000-0000-0000-00000000000d'));
-- With the tiers on a confirmed room with no stay gets one: the freed room must not bring the stay back
update public.bookings set note = 'touched' where id = '00000000-0000-0000-0000-0000000000e1';
select tests.ok('the freed room does not bring the stay back', (select count(*) from public.stays) = 1);

-- ── Results ───────────────────────────────────────────────────────────────────
select (case when pass then 'pass  ' else 'FAIL  ' end) || label as result from tests.results order by n;
select count(*) filter (where pass) as passed, count(*) filter (where not pass) as failed from tests.results;
rollback;
