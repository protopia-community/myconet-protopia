-- One switch for the automated posting (instance/migrations/20270530900000_protopia_posting_switch.sql): off from the start, only an
-- admin turns it. Needs the community's migrations. Made-up people only.
\set ON_ERROR_STOP 1
begin;
create schema tests; create table tests.r (n serial, label text, pass boolean, got text); grant usage on schema tests to public; grant all on tests.r to public; grant usage on sequence tests.r_n_seq to public;
create function tests.ok(label text, pass boolean, got text default null) returns void language sql as $$ insert into tests.r (label, pass, got) values (label, coalesce(pass, false), left(got, 300)) $$;
create function tests.try(q text) returns text language plpgsql volatile as $$ declare r text; begin execute q into r; return coalesce(r, 'null'); exception when others then return 'ERROR ' || sqlerrm; end $$;
create function tests.be(u text) returns void language sql as $$ select set_config('request.jwt.claims', case when u = '' then '' else json_build_object('sub', '00000000-0000-0000-0000-00000000000' || u, 'role', 'authenticated')::text end, true), set_config('request.jwt.claim.sub', case when u = '' then '' else '00000000-0000-0000-0000-00000000000' || u end, true) $$;
insert into auth.users (id, email, raw_user_meta_data) select ('00000000-0000-0000-0000-00000000000' || x)::uuid, x || '@example.test', json_build_object('first_name', n)::jsonb from (values ('1', 'Ada'), ('2', 'Bo')) v(x, n);
update public.user_profiles set role = 'admin', approved = true where id::text ~ '-0{11}1$';
update public.user_profiles set role = 'member', approved = true where id::text ~ '-0{11}2$';
select tests.be('');
delete from public.marketing_posting;
grant execute on all functions in schema tests to public;
set local role authenticated; select tests.be('2');
select tests.ok('who isn''t an admin can''t turn it', tests.try('select public.marketing_posting_set(true)') ~ 'An admin turns');
select tests.ok('nor write it straight', tests.try('insert into public.marketing_posting (is_on) values (true) returning is_on') ~ 'denied');
select tests.ok('off from the start', (select count(*) from public.marketing_posting) = 0);
select tests.be('1');
select tests.ok('off again is no row', tests.try('select public.marketing_posting_set(false)') = 'false' and (select count(*) from public.marketing_posting) = 0);
select tests.ok('an admin turns it on', tests.try('select public.marketing_posting_set(true)') = 'true');
select tests.ok('twice is once', tests.try('select public.marketing_posting_set(true)') = 'true' and (select count(*) from public.marketing_posting) = 1);
select tests.ok('and off', tests.try('select public.marketing_posting_set(false)') = 'false');
select tests.ok('nothing in between is nothing', tests.try('select public.marketing_posting_set(null)') ~ 'On or off');
select tests.be('2');
select tests.ok('everyone here sees when it was on', (select count(*) from public.marketing_posting) = 2 and not (select is_on from public.marketing_posting order by at desc limit 1));
reset role; set local role anon; select tests.be('');
select tests.ok('a visitor doesn''t', tests.try('select count(*) from public.marketing_posting') ~ 'denied' and tests.try('select public.marketing_posting_set(true)') ~ 'denied');
reset role;
select case when pass then 'ok   ' else 'FAIL ' end || label || case when pass then '' else ' → ' || coalesce(got, '') end from tests.r order by n;
select count(*) filter (where not pass) || ' failed of ' || count(*) from tests.r;
rollback;
