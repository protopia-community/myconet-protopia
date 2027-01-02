-- Likes and views per post (instance/migrations/20270527900000_protopia_post_numbers.sql): only the server writes them, only the
-- team reads them, and only with what came of the posts. Needs the community's migrations. Made-up people only.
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
insert into public.marketing_folders (id, name) values ('00000000-0000-0000-0001-000000000001', 'Tests');
insert into public.marketing_assets (id, folder_id, name, path, created_by, caption, status) values ('00000000-0000-0000-0002-000000000001', '00000000-0000-0000-0001-000000000001', 'Gold', '00000000-0000-0000-0000-000000000001/00000000-0000-0000-0000-000000000001.png', '00000000-0000-0000-0000-000000000001', 'Words', 'approved');
insert into public.marketing_posts (id, asset_id, channel_id, channel_name, platform, post_at, state) values
  ('00000000-0000-0000-0003-000000000001', '00000000-0000-0000-0002-000000000001', 'c', 'Ours', 'instagram', now() - interval '1 day', 'published'),
  ('00000000-0000-0000-0003-000000000002', '00000000-0000-0000-0002-000000000001', 'd', 'Ours', 'linkedin-page', now() - interval '2 days', 'published');
create function tests.put() returns text language sql immutable as $$ select 'insert into public.marketing_post_numbers (post_id, views, likes) values (''00000000-0000-0000-0003-000000000001'', 120, 0) on conflict (post_id) do update set views = 120 returning views' $$;
create function tests.got() returns jsonb language sql volatile as $$ select jsonb_agg(x order by x->>'platform') from jsonb_array_elements(public.marketing_results()) x where x->>'name' = 'Gold' $$;
grant execute on all functions in schema tests to public;

set local role service_role;
select tests.ok('the server writes them', tests.try(tests.put()) = '120' and tests.try(tests.put()) = '120');
reset role; set local role authenticated; select tests.be('1');
select tests.ok('not even an admin writes them', tests.try(tests.put()) ~ 'ERROR.*denied');
select tests.ok('nor reads them straight', tests.try('select count(*) from public.marketing_post_numbers') ~ 'ERROR.*denied');
select tests.ok('the team reads them with the results', tests.got()->0->>'views' = '120' and tests.got()->0->>'likes' = '0', tests.got()::text);
select tests.ok('what a platform doesn''t tell stays empty, not 0', tests.got()->1->>'views' is null and tests.got()->0->>'shares' is null, tests.got()::text);
select tests.ok('what the link counted is still there', tests.got()->0 ?& array['opened', 'visits', 'contacts', 'url', 'reason', 'slot']);
select tests.be('2');
select tests.ok('someone else here doesn''t', tests.try('select public.marketing_results()') ~ 'ERROR.*Only admins');
reset role; set local role anon; select tests.be('');
select tests.ok('a visitor doesn''t', tests.try('select public.marketing_results()') ~ 'ERROR.*denied' and tests.try('select count(*) from public.marketing_post_numbers') ~ 'ERROR.*denied');
reset role; delete from public.marketing_posts where id = '00000000-0000-0000-0003-000000000001';
select tests.ok('they go with their post', (select count(*) from public.marketing_post_numbers) = 0);
select case when pass then 'ok   ' else 'FAIL ' end || label || case when pass then '' else ' → ' || coalesce(got, '') end from tests.r order by n;
select count(*) filter (where not pass) || ' failed of ' || count(*) from tests.r;
rollback;
