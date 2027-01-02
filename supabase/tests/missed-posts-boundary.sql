-- Posts that didn't go out (instance/migrations/20270529900000_protopia_missed_posts.sql): the team decides once about each, a moved
-- post asks for a new yes, and nothing goes twice. Needs the community's migrations. Made-up people only.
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
delete from public.marketing_posts; delete from public.marketing_plan;
insert into public.marketing_folders (id, name) values ('00000000-0000-0000-0001-000000000001', 'Tests');
insert into public.marketing_assets (id, folder_id, name, path, created_by, caption, status) select ('00000000-0000-0000-0002-00000000000' || o)::uuid, '00000000-0000-0000-0001-000000000001', 'File ' || o, '00000000-0000-0000-0000-000000000001/00000000-0000-0000-0000-00000000000' || o || '.png', '00000000-0000-0000-0000-000000000001', 'Words', 'approved' from unnest(array['1', '2', '3', '4']) o;
create function tests.a(n text) returns uuid language sql immutable as $$ select ('00000000-0000-0000-0002-00000000000' || n)::uuid $$;
create function tests.d(n int) returns date language sql stable security definer as $$ select private.community_today() + n $$;
create function tests.do(d int, p jsonb, s text default 'auto') returns text language sql volatile as $$ select tests.try(format('select public.marketing_plan_missed(%L, %L, %L)', tests.d(d), s, p)) $$;
create function tests.move(d int, at text default '08:00') returns jsonb language sql stable as $$ select jsonb_build_object('what', 'move', 'to_day', tests.d(d), 'to_at', at) $$;
create function tests.row(d int, s text default 'auto') returns jsonb language sql volatile security definer as $$ select to_jsonb(p) || jsonb_build_object('missed', (select to_jsonb(m) from public.marketing_missed m where m.plan_id = p.id)) from public.marketing_plan p where day = tests.d(d) and slot = s $$;
-- Approved and not gone (-1, -3); refused everywhere (-2); half gone (-4); still waiting in Postiz (-5); filled ahead (2)
insert into public.marketing_plan (day, slot, topic_kind, topic, asset_id, state, platforms, note) values
  (tests.d(-1), 'auto', 'own', 'Seeds', tests.a('1'), 'yes', null, 'Wait for Bo'), (tests.d(-2), 'auto', 'own', 'Soil', tests.a('2'), 'yes', null, null), (tests.d(-3), 'auto', 'own', 'Sun', tests.a('3'), 'yes', null, null),
  (tests.d(-4), 'auto', 'own', 'Rain', tests.a('4'), 'yes', null, null), (tests.d(-5), 'auto', 'own', 'Wind', tests.a('4'), 'yes', null, null), (tests.d(2), 'auto', 'own', 'Moon', tests.a('4'), 'open', null, null);
insert into public.marketing_posts (asset_id, channel_id, channel_name, platform, post_at, state, plan_id) select p.asset_id, v.c, v.c, v.pl, now() - interval '2 days', v.st, p.id
  from (values (-2, 'i', 'instagram-standalone', 'error'), (-4, 'i', 'instagram-standalone', 'published'), (-4, 'l', 'linkedin-page', 'error'), (-5, 'i', 'instagram-standalone', 'scheduled')) v(d, c, pl, st) join public.marketing_plan p on p.day = tests.d(v.d) and p.slot = 'auto';
grant execute on all functions in schema tests to public;

set local role authenticated; select tests.be('2');
select tests.ok('only the team decides', tests.do(-1, '{"what":"let_go"}') ~ 'The team decides');
select tests.ok('nobody writes it straight', tests.try('insert into public.marketing_missed (plan_id, what) select id, ''let_go'' from public.marketing_plan limit 1 returning what') ~ 'denied');
select tests.be('1');
select tests.ok('not before its time', tests.do(2, '{"what":"let_go"}') ~ 'hasn.t come yet');
select tests.ok('not onto a day that has a post', tests.do(-1, tests.move(2)) ~ 'has a post already');
select tests.ok('not into the past', tests.do(-1, tests.move(-1, '23:59')) ~ 'over too');
select tests.ok('nothing that still waits in Postiz', tests.do(-5, tests.move(3)) ~ 'still in the posting schedule');
select tests.ok('moved', tests.do(-1, tests.move(1, '09:30')) !~ 'ERROR', tests.do(-1, tests.move(1)));
select tests.ok('with its topic, file, note and new hour, waiting for a yes', tests.row(1) @> jsonb_build_object('topic', 'Seeds', 'asset_id', tests.a('1'), 'note', 'Wait for Bo', 'at', '09:30:00', 'state', 'open'), tests.row(1)::text);
select tests.ok('the old one says where it went', tests.row(-1)->'missed'->>'what' = 'moved' and tests.row(-1)->'missed'->>'moved_to' = tests.row(1)->>'id');
select tests.ok('not twice', tests.do(-1, tests.move(4)) ~ 'decided about this one already' and tests.row(4) is null);
select tests.ok('nor undecided, once moved', tests.do(-1, '{"what":"open"}') ~ 'It was moved');
select tests.ok('refused everywhere: moves whole', tests.do(-2, tests.move(3)) !~ 'ERROR' and tests.row(3)->>'platforms' is null);
select tests.ok('half gone: only the rest moves', tests.do(-4, tests.move(5)) !~ 'ERROR' and tests.row(5)->'platforms' = '["linkedin"]', tests.row(5)::text);
select tests.ok('let go', tests.do(-3, '{"what":"let_go"}') !~ 'ERROR' and tests.row(-3)->'missed'->>'what' = 'let_go');
select tests.ok('and thought better of', tests.do(-3, '{"what":"open"}') !~ 'ERROR' and tests.row(-3)->>'missed' is null);
select tests.ok('a link is a link', tests.do(-3, '{"what":"by_hand","url":"javascript:1"}') ~ 'ERROR');
select tests.ok('posted by hand', tests.do(-3, '{"what":"by_hand","url":"https://example.test/1"}') !~ 'ERROR');
select tests.ok('then the file is posted too, and isn''t suggested again', (select status from public.marketing_assets where id = tests.a('3')) = 'posted');
select tests.ok('a suggestion nobody chose moves as it was shown', tests.do(-6, tests.move(6) || jsonb_build_object('topic_kind', 'own', 'topic', 'Bees', 'asset_id', tests.a('2'))) !~ 'ERROR' and tests.row(6)->>'topic' = 'Bees' and tests.row(-6)->'missed'->>'what' = 'moved');
select tests.ok('no longer than two months back', tests.do(-61, '{"what":"let_go"}') ~ 'too long ago');
select tests.be('2');
select tests.ok('everyone here sees what became of it', (select count(*) from public.marketing_missed) = 5, (select count(*)::text from public.marketing_missed));
reset role; set local role anon; select tests.be('');
select tests.ok('a visitor doesn''t', tests.try('select count(*) from public.marketing_missed') ~ 'denied' and tests.do(-3, '{"what":"open"}') ~ 'denied');
reset role;
select case when pass then 'ok   ' else 'FAIL ' end || label || case when pass then '' else ' → ' || coalesce(got, '') end from tests.r order by n;
select count(*) filter (where not pass) || ' failed of ' || count(*) from tests.r;
rollback;
