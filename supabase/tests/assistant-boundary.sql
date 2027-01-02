-- The portal's own assistant (instance/migrations/20270528900000_protopia_assistant.sql): a conversation is one person's, only
-- the server runs it, and everything it can reach is reached with the person's own rights. Needs the community's migrations
-- too, like hub-boundary.sql, and that migration once more after the last of the marketing and sales ones.
\set ON_ERROR_STOP 1
begin;
create schema tests; create table tests.r (n serial, label text, pass boolean, got text); grant usage on schema tests to public; grant all on tests.r to public; grant usage on sequence tests.r_n_seq to public;
create function tests.ok(label text, pass boolean, got jsonb default null) returns void language sql as $$ insert into tests.r (label, pass, got) values (label, coalesce(pass, false), left(got::text, 700)) $$;
create function tests.now(q text) returns text language plpgsql volatile as $$ declare r text; begin execute q into r; return r; end $$;
create function tests.err(q text) returns text language plpgsql volatile as $$ begin execute q; return null; exception when others then return sqlstate; end $$;
create function tests.hub(u text, tool text, args jsonb) returns jsonb language sql as $$ select public.hub_call(('00000000-0000-0000-0000-00000000000' || u)::uuid, 'portal', tool, args) $$;
insert into auth.users (id, email, raw_user_meta_data) values ('00000000-0000-0000-0000-00000000000a', 'a@example.test', '{"first_name":"Ada"}'), ('00000000-0000-0000-0000-00000000000d', 'd@example.test', '{"first_name":"Dot"}'), ('00000000-0000-0000-0000-00000000000e', 'e@example.test', '{"first_name":"Eli"}');
update public.user_profiles set role = 'admin', approved = true where id = '00000000-0000-0000-0000-00000000000a';
update public.user_profiles set role = 'member', approved = true where id = '00000000-0000-0000-0000-00000000000d';
update public.user_profiles set role = 'joining', approved = true where id = '00000000-0000-0000-0000-00000000000e';
set local role service_role;

-- The conversation
select tests.ok('someone who only joined can''t start', tests.err($q$select public.assistant_begin('00000000-0000-0000-0000-00000000000e', null, 'hi')$q$) = '42501');
select public.assistant_begin('00000000-0000-0000-0000-00000000000d', null, '  What is on today?  ') as b \gset
select (:'b'::jsonb)->>'chat' as chat, (:'b'::jsonb)->>'turn' as turn \gset
select tests.ok('a turn begins with their words', (:'b'::jsonb)->'said'->0->>'body' = 'What is on today?', :'b'::jsonb);
select tests.ok('nobody goes on in someone else''s', tests.err(format($q$select public.assistant_begin('00000000-0000-0000-0000-00000000000a', %L, 'hi')$q$, :'chat')) = 'P0002');
select tests.hub('d', 'do', '{"name":"chat_group","args":{"p_name":"Walks","p_people":["00000000-0000-0000-0000-00000000000a"]}}') as waits \gset
select tests.ok('the central tools answer for the portal', (:'waits'::jsonb) ? 'id', :'waits'::jsonb);
select public.assistant_save(:'chat', :'turn', null, 'A walk.', jsonb_build_array(jsonb_build_object('t', 'text', 'text', 'A walk.'), jsonb_build_object('t', 'step', 'call', (:'waits'::jsonb)->>'id', 'status', 'x')), '{"n":1}') as msg \gset
select (public.assistant_begin('00000000-0000-0000-0000-00000000000d', :'chat', null))->>'turn' as turn2 \gset
select public.assistant_save(:'chat', :'turn', :msg, 'Late.', '[]', '{"n":9}') \gset
select tests.ok('an older turn doesn''t overwrite where the newest stopped', tests.now(format('select state->>''n'' from public.chat_ai where id = %L', :'chat')) = '1');
select public.assistant_save(:'chat', :'turn2', :msg, 'A walk at 7.', jsonb_build_array(jsonb_build_object('t', 'step', 'call', (:'waits'::jsonb)->>'id', 'status', 'x')), '{"n":2}') as msg2 \gset
select tests.ok('an answer goes on in the same message', :msg = :msg2);
reset role; set local role authenticated;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000d', true) \gset
select tests.ok('they open their own, with what became of each step', x->1->'parts'->0->>'status' in ('pending', 'done') and x->1->>'body' = 'A walk at 7.', x) from public.chat_ai_open(:'chat') x;
select tests.ok('the state never goes to a browser', not public.chat_ai_open(:'chat')::text like '%"state"%');
select tests.ok('nobody runs it from a browser: ' || f, tests.err('select public.' || f) = '42501') from unnest(array['assistant_begin(null, null, null)', 'assistant_save(null, null, null, null, null, null)', 'assistant_ticket(null)', 'assistant_ticket_use(null)',
  'assistant_press(null, null, null, null)', 'assistant_press_take(null, null)', 'assistant_press_end(null, null, null, null)']) f;
select set_config('request.jwt.claim.sub', '00000000-0000-0000-0000-00000000000a', true) \gset
select tests.ok('not someone else''s, also not an admin', public.chat_ai_open(:'chat') is null);
select set_config('request.jwt.claim.sub', '', true) \gset
reset role; set local role service_role;

-- Tickets
select public.assistant_ticket('00000000-0000-0000-0000-00000000000d') as ticket \gset
select tests.ok('a ticket lets a turn through, so many times and no more', (select count(*) filter (where public.assistant_ticket_use(:'ticket')) from generate_series(1, 45)) = 40);
select tests.ok('no other ticket does', not public.assistant_ticket_use(gen_random_uuid()));
reset role; update private.assistant_tickets set uses = 0, made_at = now() - interval '20 minutes'; set local role service_role;
select tests.ok('nor an old one', not public.assistant_ticket_use(:'ticket'));

-- What was added, for an admin and for a member
select tests.ok('the catalogue has it', x like '%marketing_plan_set(%' and x like '%brain_lights:%') from (select tests.hub('a', 'catalogue', '{}')->>'text' as x) y;
select tests.ok('every table can be read: ' || t.name, not x ? 'error', x) from private.hub_tables t cross join lateral tests.hub('a', 'read', jsonb_build_object('table', t.name, 'limit', 2)) x;
select tests.ok('looks: ' || n, not x ? 'error', x) from (values ('leads', '{}'), ('lead_find', '{"p_kind":"phone","p_value":"50600000000"}'), ('timeline', '{"p_profile":"00000000-0000-0000-0000-00000000000d"}'), ('growth', '{}'), ('money', '{}'), ('wise_payments', '{}'), ('marketing_results', '{}'), ('board_order', '{}'),
  ('lights_now', '{}'), ('chat_to_answer', '{}'), ('handover_people', '{}'), ('stays_with_me', '{}'), ('shopping_days', '{"p_from":"2027-01-01","p_to":"2027-01-08"}')) v(n, a) cross join lateral tests.hub('a', 'do', jsonb_build_object('name', n, 'args', a::jsonb)) x;
select tests.ok('a member doesn''t get ' || n, x ? 'error', x) from unnest(array['leads', 'growth', 'money', 'wise_payments']) n cross join lateral tests.hub('d', 'do', jsonb_build_object('name', n, 'args', '{}'::jsonb)) x;
select tests.ok('money waits for a yes', x->>'status' = 'waits for their yes', x) from tests.hub('a', 'do', '{"name":"money_change","args":{"p":{"action":"save","dir":"out","what":"Rope","category":"building","amount":20,"on_date":"2027-01-02"}}}') x;
select tests.ok('and is there after it', x->>'status' = 'done' and tests.now('select count(*) from public.money_entries where what = ''Rope''') = '1', x) from tests.hub('a', 'confirm', jsonb_build_object('id', (select id from public.hub_calls where label like '%Rope%'))) x;
select tests.ok('a member changes what they offer', x->>'status' = 'done', x) from tests.hub('d', 'change', '{"table":"user_offers","op":"insert","values":{"user_id":"00000000-0000-0000-0000-00000000000d","title":"Yoga","category":"skills"}}') x;
select tests.ok('not what someone else offers', x ? 'error', x) from tests.hub('d', 'change', '{"table":"user_offers","op":"insert","values":{"user_id":"00000000-0000-0000-0000-00000000000a","title":"Yoga","category":"skills"}}') x;
select tests.ok('a member can''t make anyone a circle lead', x ? 'error', x) from tests.hub('d', 'confirm', jsonb_build_object('id', (select tests.hub('d', 'do', '{"name":"circle_lead","args":{"p_user":"00000000-0000-0000-0000-00000000000d","p_circle":"kitchen","p_lead":true}}')->>'id'))) x;
select tests.ok('nobody sets a role, a bed''s approval or a key with the tools', bool_and(not (cols && '{role,requires_approval,approved,gif_key}'::text[])
  or name in ('org_unit_members', 'stay_staff'))) from private.hub_tables;

-- Marketing and Sales: Sales is for admins only here too, also for a circle lead
reset role;
insert into auth.users (id, email, raw_user_meta_data) values ('00000000-0000-0000-0000-00000000000c', 'c@example.test', '{"first_name":"Cleo"}');
update public.user_profiles set role = 'circle_lead', approved = true where id = '00000000-0000-0000-0000-00000000000c';
insert into public.strategy_texts (key, body) values ('sales', 'Sell rope.'), ('marketing', 'Show rope.');
set local role service_role;
select tests.ok('an admin looks: ' || n, not x ? 'error', x) from unnest(array['sales', 'performance', 'marketing_results']) n cross join lateral tests.hub('a', 'do', jsonb_build_object('name', n, 'args', '{}'::jsonb)) x;
select tests.ok(u || ' doesn''t get ' || n, x ? 'error', x) from unnest(array['c', 'd', 'e']) u cross join unnest(array['sales', 'money']) n cross join lateral tests.hub(u, 'do', jsonb_build_object('name', n, 'args', '{}'::jsonb)) x;
select tests.ok('a circle lead gets performance', not x ? 'error', x) from tests.hub('c', 'do', '{"name":"performance","args":{}}') x;
select tests.ok('a member doesn''t', x ? 'error', x) from tests.hub('d', 'do', '{"name":"performance","args":{}}') x;
select tests.ok('the sales strategy is for admins: ' || u, (x::text like '%Sell rope%') = (u = 'a') and x::text like '%Show rope%', x) from unnest(array['a', 'c', 'd']) u cross join lateral tests.hub(u, 'read', '{"table":"strategy_texts"}') x;
select tests.ok('no table of Sales is read by itself', not exists (select 1 from private.hub_tables where name like 'sales%'));
select tests.ok('a deal waits for a yes', x->>'status' = 'waits for their yes', x) from tests.hub('a', 'do', '{"name":"sales_change","args":{"p":{"action":"save","name":"Rope Club","status":"talking"}}}') x;
select tests.ok('and is there after it', x->>'status' = 'done' and tests.now($q$select count(*) from public.sales_deals where name = 'Rope Club'$q$) = '1', x) from tests.hub('a', 'confirm', jsonb_build_object('id', (select id from public.hub_calls where label like '%Rope Club%'))) x;
select tests.hub('c', 'do', '{"name":"sales_change","args":{"p":{"action":"save","name":"Net Club"}}}') as net \gset
select tests.ok('a circle lead can''t, also not with a yes', (:'net'::jsonb) ? 'error' or tests.hub('c', 'confirm', jsonb_build_object('id', (:'net'::jsonb)->>'id')) ? 'error', :'net'::jsonb);
select tests.ok('no deal came of it', tests.now($q$select count(*) from public.sales_deals where name = 'Net Club'$q$) = '0');
select tests.ok('the team adds a next video', x->>'status' = 'done', x) from tests.hub('a', 'change', '{"table":"marketing_ideas","op":"insert","values":{"title":"Rope"}}') x;
select tests.ok('and a day in the content calendar', x->>'status' = 'done', x) from tests.hub('a', 'change', '{"table":"marketing_calendar","op":"insert","values":{"day":"2027-02-01","theme":"Rope","purpose":"educate"}}') x;
select tests.ok('a member doesn''t', x ? 'error', x) from tests.hub('d', 'change', '{"table":"marketing_calendar","op":"insert","values":{"day":"2027-02-02","theme":"Rope","purpose":"educate"}}') x;
select tests.ok('posting isn''t turned on with the tools, only with its button', not exists (select 1 from private.hub_actions where fn = 'public.marketing_posting_set') and not exists (select 1 from private.hub_tables where name = 'marketing_posting' and ops <> '{}'));

-- The portal's buttons
select public.assistant_press('00000000-0000-0000-0000-00000000000a', '{"button":"x"}', 'email a guest', true) as press \gset
select tests.ok('someone else''s yes doesn''t count', public.assistant_press_take('00000000-0000-0000-0000-00000000000d', :'press') is null);
select tests.ok('their own does', public.assistant_press_take('00000000-0000-0000-0000-00000000000a', :'press')->'args'->>'button' = 'x');
select tests.ok('once', public.assistant_press_take('00000000-0000-0000-0000-00000000000a', :'press') is null);
reset role;
select case when pass then 'ok   ' else 'FAIL ' end || label || case when pass then '' else '  ' || coalesce(got, '') end from tests.r order by n;
select count(*) filter (where not pass) || ' failed of ' || count(*) from tests.r;
rollback;
