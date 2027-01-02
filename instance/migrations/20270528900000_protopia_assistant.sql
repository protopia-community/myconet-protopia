-- Protopia: the portal's own assistant (web/src/modules/assistant). Builds on 20270412900000_protopia_chat_2.sql (chat_ai) and
-- the central tools, 20270329900000_protopia_hub.sql and 20270422900000_protopia_hub_roles.sql; run it after
-- 20270535900000_protopia_sales.sql, and again after a rerun of either of those two. Run before one of the marketing or sales files, it
-- leaves out what isn't there yet: run it again after them.
--   1. A conversation keeps what the assistant did in it, and where it stopped, so it can go on.
--   2. Tickets: the website, which holds the key for Claude, lets one turn of the assistant through for each.
--   3. The central tools learn what was added to the portal since. Everyone keeps their own rights in all of it.
--   4. What only the portal's own buttons do (an email to a guest, a post) is written down like every other change.
-- Safe to run again. It fills no data.
begin;
set local lock_timeout = '4s';

-- ---------------------------------------------------------------- 1. the conversation
-- parts: what the assistant said and did, in order. state: the conversation as the model needs it back, unchanged
alter table public.chat_ai_messages add column if not exists parts jsonb;
alter table public.chat_ai add column if not exists state jsonb, add column if not exists turn uuid;

create or replace function public.chat_ai_open(p_chat uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select (select coalesce(jsonb_agg(jsonb_strip_nulls(jsonb_build_object('id', m.id, 'role', m.role, 'body', m.body, 'at', m.created_at,
            -- What waits for a yes may have been answered since
            'parts', (select jsonb_agg(case when h.id is null then x.p else x.p || jsonb_build_object('status', h.status) end order by x.n)
                        from jsonb_array_elements(m.parts) with ordinality x(p, n) left join public.hub_calls h on h.id::text = x.p->>'call' and h.user_id = c.user_id))) order by m.id), '[]')
          from (select * from public.chat_ai_messages where chat_id = c.id order by id desc limit 60) m)
  from public.chat_ai c where c.id = p_chat and c.user_id = (select auth.uid())
$$;

-- A turn begins: their words are kept first. Without words it goes on where it stopped
create or replace function public.assistant_begin(p_user uuid, p_chat uuid, p_body text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare b text := left(btrim(coalesce(p_body, '')), 12000); c public.chat_ai; last public.chat_ai_messages; v_turn uuid := gen_random_uuid();
begin
  if not coalesce(private.accepted_person(p_user), false) or not exists (select 1 from public.user_profiles where id = p_user and approved) then
    raise exception 'This opens when you are part of the community.' using errcode = '42501'; end if;
  if p_chat is null then
    if b = '' then raise exception 'Write something first.' using errcode = '22023'; end if;
    insert into public.chat_ai (user_id, title, turn) values (p_user, left(regexp_replace(b, '\s+', ' ', 'g'), 80), v_turn) returning * into c;
    -- Only the newest conversations can go on word for word; older ones go on from what was said
    update public.chat_ai set state = null where user_id = p_user and state is not null
       and id not in (select id from public.chat_ai where user_id = p_user order by updated_at desc limit 4);
  else
    update public.chat_ai set updated_at = now(), turn = v_turn where id = p_chat and user_id = p_user returning * into c;
    if c.id is null then raise exception 'That conversation is gone.' using errcode = 'P0002'; end if;
  end if;
  if b <> '' then
    select * into last from public.chat_ai_messages where chat_id = c.id order by id desc limit 1;
    if last.role is distinct from 'user' or last.body <> b then insert into public.chat_ai_messages (chat_id, role, body) values (c.id, 'user', b); end if;
  end if;
  return jsonb_build_object('chat', c.id, 'turn', v_turn, 'state', c.state,
    -- The answer that goes on, when they said nothing new
    'answer', (select case when m.role = 'assistant' then jsonb_build_object('id', m.id, 'parts', coalesce(m.parts, '[]')) end from public.chat_ai_messages m where m.chat_id = c.id order by m.id desc limit 1),
    'said', (select coalesce(jsonb_agg(jsonb_build_object('role', m.role, 'body', m.body) order by m.id), '[]') from (select * from public.chat_ai_messages where chat_id = c.id order by id desc limit 30) m));
end $$;

-- What it said and did so far. p_message: the same answer, going on. The state stays the newest turn's
create or replace function public.assistant_save(p_chat uuid, p_turn uuid, p_message bigint, p_body text, p_parts jsonb, p_state jsonb) returns bigint
language plpgsql security definer set search_path = '' as $$
declare v_id bigint; b text := coalesce(nullif(left(btrim(coalesce(p_body, '')), 12000), ''), U&'\2026');
begin
  if not exists (select 1 from public.chat_ai where id = p_chat) then return null; end if;
  if p_message is not null then
    update public.chat_ai_messages set body = b, parts = p_parts where id = p_message and chat_id = p_chat and role = 'assistant' returning id into v_id;
  end if;
  if v_id is null then insert into public.chat_ai_messages (chat_id, role, body, parts) values (p_chat, 'assistant', b, p_parts) returning id into v_id; end if;
  update public.chat_ai set updated_at = now(), state = case when turn is not distinct from p_turn then p_state else state end where id = p_chat;
  return v_id;
end $$;

-- ---------------------------------------------------------------- 2. tickets
create table if not exists private.assistant_tickets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  made_at timestamptz not null default now(),
  uses int not null default 0
);
create index if not exists assistant_tickets_user on private.assistant_tickets (user_id);
alter table private.assistant_tickets enable row level security;
revoke all on private.assistant_tickets from public, anon, authenticated;

create or replace function public.assistant_ticket(p_user uuid) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v uuid;
begin
  delete from private.assistant_tickets where made_at < now() - interval '1 hour';
  insert into private.assistant_tickets (user_id) values (p_user) returning id into v;
  return v;
end $$;

-- One call to the model: a turn takes at most this many, and not for longer than this
create or replace function public.assistant_ticket_use(p_ticket uuid) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  update private.assistant_tickets set uses = uses + 1 where id = p_ticket and uses < 40 and made_at > now() - interval '15 minutes';
  return found;
end $$;

-- ---------------------------------------------------------------- 3. what was added to the portal
insert into private.hub_tables (name, about, hide, ops, ask, cols, after) values
 ('marketing_assets', 'pictures, clips and posters for marketing, each with the words that go with it: caption everywhere, words what one channel gets instead. nobody true only when no one can be recognised. status draft, approved or posted. New files are added on the Marketing page', '{path,small_path}', '{update,delete}', '{delete}', '{folder_id,name,caption,words,nobody,status,posted_where,posted_on,public_link,reason}', null),
 ('marketing_folders', 'folders of the marketing files', '{}', '{insert,update,delete}', '{delete}', '{name,parent_id}', null),
 ('marketing_plan', 'the posting plan: what goes out on which day. Change it with marketing_plan_set', '{}', '{}', '{}', '{}', null),
 ('marketing_slots', 'the posts a day has: when, where they go and who makes them', '{}', '{update}', '{}', '{name,at,platforms,maker_id,is_on,per_week}', null),
 ('marketing_posts', 'posts sent to the social channels and what became of them', '{}', '{}', '{}', '{}', null),
 ('brain_scenarios', 'scenarios someone tried out for the order of events. Carry one out with brain_scenario_apply', '{applied}', '{update,delete}', '{delete}', '{name,day}', null),
 ('brain_lights', 'the traffic lights: what is measured and from which number it is green or amber. How they stand now: lights_now', '{}', '{update}', '{}', '{label,hint,green,amber,every_days,main,is_on,sort}', null),
 ('brain_sessions', 'sessions where the core team decided priorities together', '{}', '{}', '{}', '{}', null),
 ('brain_choices', 'what was decided in those sessions', '{before,after}', '{}', '{}', '{}', null),
 ('agent_suggestions', 'what the project manager suggests for the board', '{}', '{}', '{}', '{}', null),
 ('applications', 'applications to join', '{}', '{update}', '{update}', '{status,admin_notes}', null),
 ('collaboration_agreements', 'what someone does on a project and what they get for it', '{}', '{update}', '{update}', '{work_description,expected_reward,status,admin_notes,conditions,points_value}', null),
 ('proposal_comments', 'what people said about a proposal', '{}', '{insert,delete}', '{delete}', '{proposal_id,user_id,content}', null),
 ('value_signatures', 'who signed which of the community''s values', '{}', '{insert}', '{}', '{user_id,value_id}', null),
 ('stay_settings', 'settings of stays and bookings', '{}', '{}', '{}', '{}', null),
 ('schedule_settings', 'when the weekly schedule is filled and published by itself', '{}', '{update}', '{update}', '{is_on,publish_dow,weeks_ahead}', null),
 ('whatsapp_auto_rules', 'automatic answers to guests on WhatsApp', '{}', '{update}', '{update}', '{name,enabled,keywords,hours,response_text,delay_seconds,cooldown_hours}', null),
 ('assistant_questions', 'questions people asked the assistant that it had no answer to', '{}', '{update}', '{}', '{status,admin_note}', null),
 ('presence_log', 'when people were marked as on site or away', '{}', '{}', '{}', '{}', null)
on conflict (name) do update set about = excluded.about, hide = excluded.hide, ops = excluded.ops, ask = excluded.ask, cols = excluded.cols, after = excluded.after;

update private.hub_tables t set ops = n.ops::text[], ask = n.ask::text[], cols = n.cols::text[] from (values
 ('user_bio', '{insert,update}', '{}', '{user_id,skills,interests,goals,what_creating,values_principles}'),
 ('user_offers', '{insert,update,delete}', '{delete}', '{user_id,category,title,description,compensation_model,price,is_active}'),
 ('user_requests', '{insert,update,delete}', '{delete}', '{user_id,request_text,category,urgency,is_active}'),
 ('proposals', '{insert,update}', '{}', '{title,description,proposer_id,decision_mode,status,closes_at}'),
 ('proposal_votes', '{insert,update,delete}', '{delete}', '{proposal_id,user_id,vote,note,layer}')) n(name, ops, ask, cols) where t.name = n.name;

insert into private.hub_actions (name, fn, about, looks, ask, after) values
 ('leads', 'public.leads_list', 'people who got in touch and may come: where from, last contact, their stay. p_lead for one person', true, false, null),
 ('lead_find', 'public.lead_find', 'find a lead by p_kind phone, email, instagram or profile and its p_value', true, false, null),
 ('timeline', 'public.person_timeline', 'everything that happened with one person, newest first: messages, stays, notes. Give one of p_lead, p_profile or p_person (a guest)', true, false, null),
 ('growth', 'public.growth_now', 'visits, sign-ups and where they come from, with the tracked links', true, false, null),
 ('money', 'public.money_now', 'money in and out, month by month: lines, what repeats, targets, what has to be checked', true, false, null),
 ('wise_payments', 'public.wise_board', 'payments that came in through Wise and whose they are', true, false, null),
 ('board_order', 'public.board_order', 'the tasks on the board in the order of events: what unlocks most comes first', true, false, null),
 ('lights_now', 'public.brain_lights_now', 'the traffic lights as they stand now', true, false, null),
 ('chat_to_answer', 'public.chat_inbox', 'questions and problems from the chat that nobody answered yet', true, false, null),
 ('handover_people', 'public.handover_people', 'people who leave or have left, and whether their things were passed on', true, false, null),
 ('stays_with_me', 'public.stays_with_me', 'who is at the place at the same time as me', true, false, null),
 ('shopping_days', 'public.supply_calendar', 'what is bought or delivered on which day', true, false, null),
 ('lead_change', 'public.lead_change', 'change a lead. p_what: note, name, phone or email with p_text; not_lead, not_interested or reopen without', false, false, null),
 ('money_change', 'public.money_act', 'change the money page. p = {"action":"save","dir":"in|out","what","category","amount","currency":"USD|CRC","on_date","monthly":false,"until","note"} (with "id" to change a line), {"action":"remove|restore","id"}, {"action":"target","month","amount"}, {"action":"rate","amount"} (colones for a dollar) or {"action":"paid_on","id","on"} (the day a guest''s payment came)', false, true, null),
 ('link_add', 'public.growth_link_add', 'make a tracked link. p = {"name","target":"https://…","source","medium","campaign"}', false, false, null),
 ('link_change', 'public.growth_link_change', 'change a tracked link by its p_code. p = {"name","campaign","is_off"}', false, false, null),
 ('marketing_plan_set', 'public.marketing_plan_set', 'plan a post: p_day, p_slot (id of marketing_slots), p = any of {"at","platforms":[],"topic","asset_id","note","people_ok","skipped"}. people_ok only when everyone who can be recognised agreed', false, false, null),
 ('marketing_plan_yes', 'public.marketing_plan_yes', 'an admin''s yes to planned posts. p_items = [{"day","slot","asset_id","caption","words"}] with exactly the file and words that stand there now', false, true, null),
 ('account_save', 'public.account_save', 'add or change an account in the register. b = {"id" to change one, "name","category","used_for","login_url","login_name","login_with","owner_id","backup_id","mfa","cost","currency","cost_every","renews_on","note","status"}. Never a password, code or key', false, true, null),
 ('account_checked', 'public.account_checked', 'say that an account''s details were checked today', false, false, null),
 ('guest_step_save', 'public.guest_step_save', 'add or change a step of the guest checklist. p = {"id" to change one, "title","note","how":"person|message","anchor":"arrival|departure","days","types":[],"owner","message","active","stay" for one guest only}', false, true, null),
 ('guest_step_remove', 'public.guest_step_remove', 'take a step off the guest checklist; p_back true puts it back', false, true, null),
 ('handover_keep', 'public.handover_keep', 'say that someone who leaves keeps their things; p_keep false takes it back', false, false, null),
 ('handover_undo', 'public.handover_undo', 'take one handover back, by its p_log', false, true, null),
 ('core_role_delete', 'public.core_role_delete', 'delete a core team role', false, true, null),
 ('circle_lead', 'public.set_circle_lead', 'make someone a lead of a circle, or not any more (p_lead false)', false, true, null),
 ('badge_take_back', 'public.take_back_badge', 'take a badge back, by the id in badge_awards', false, true, null),
 ('chat_group_remove', 'public.chat_group_remove', 'take someone out of a chat group', false, true, null),
 ('chat_group_close', 'public.chat_group_close', 'close a chat group', false, true, null),
 ('chat_group_lead', 'public.chat_group_lead', 'let someone look after a chat group too, or not any more', false, false, null),
 ('chat_topic_save', 'public.chat_topic_save', 'add or change a topic of the community chat. p_id null for a new one; p_audience community, arriving, here or team', false, true, null),
 ('room_match_set', 'public.room_match_set', 'how rooms are given by themselves: p_give, p_later and p_here are auto, ask or off', false, true, null),
 ('event_times', 'public.event_set_times', 'move an event to other times', false, false, null),
 ('brain_scenario_apply', 'public.brain_scenario_apply', 'carry a scenario out: its changes are made for real', false, true, null),
 ('brain_scenario_undo', 'public.brain_scenario_undo', 'take a carried out scenario back', false, true, null),
 ('brain_undo', 'public.brain_undo', 'take back something decided in the order of events', false, true, null)
on conflict (name) do update set fn = excluded.fn, about = excluded.about, looks = excluded.looks, ask = excluded.ask, after = excluded.after;

-- Marketing and Sales as they are since January. Only what is there: one missing function would stop the whole list
insert into private.hub_tables (name, about, hide, ops, ask, cols, after)
select n.name, n.about, '{}', n.ops::text[], n.ask::text[], n.cols::text[], null from (values
 ('marketing_ideas', 'the next videos to make: title, what, shots, why, what or who it needs, the day it goes out. state next or waiting. One that can''t be made: marketing_video_cant', '{insert,update,delete}', '{delete}', '{slot,title,what,shots,why,needs,ask_by,make,day,state,reason,sort,caption}'),
 ('marketing_calendar', 'the content calendar: a theme a week, a purpose a day (educate, sell, entertain or inspire). Ideas only, nothing in it is posted', '{insert,update,delete}', '{delete}', '{day,theme,purpose,topic,format,cta,sales_focus,owner,state,note}'),
 ('marketing_trials', 'versions of one video tried on Instagram', '{}', '{}', '{}'),
 ('marketing_missed', 'what was decided about posts that didn''t go out', '{}', '{}', '{}'),
 ('marketing_posting', 'the switch for automated posting: the newest row counts, none is off. Change it with the button posting_switch', '{}', '{}', '{}'),
 ('strategy_texts', 'the sales strategy (admins) and the marketing strategy: the newest row of a key counts. Change one with strategy_save', '{}', '{}', '{}')) n(name, about, ops, ask, cols)
where to_regclass('public.' || n.name) is not null
on conflict (name) do update set about = excluded.about, hide = excluded.hide, ops = excluded.ops, ask = excluded.ask, cols = excluded.cols, after = excluded.after;

insert into private.hub_actions (name, fn, about, looks, ask, after)
select n.name, n.fn, n.about, n.looks, n.ask, null from (values
 ('marketing_results', 'public.marketing_results', 'how posts did', true, false),
 ('sales', 'public.sales_now', 'the Sales page, admins only: partners, companies and organisers with status and next step, goals, and which offer stays and amounts belong to. Amounts of money: the action money', true, false),
 ('performance', 'public.performance_now', 'how many deals there are by offer and status, and how many are late: no names, no amounts. Visits and sign-ups: the action growth', true, false),
 ('sales_change', 'public.sales_act', 'change the Sales page. p = {"action":"save","name","offer":"coliving|own_event|contribution|immersion|micro_event|leadership|offsite","channel_type":"owned|platform|partner|referral|outreach","channel","status":"new|review|contacted|talking|proposal|verbal|won|completed|lost|online|info|submitted","owner","next_step","next_on","value","last_contact","notes","source","source_url"} (with "id" to change one, and only what changes), {"action":"remove|restore","id"}, {"action":"sort","key":"stay:<id>|entry:<id>","offer"} or {"action":"goal","pillar":"b2c|b2b2c|b2b","amount"}', false, true),
 ('strategy_save', 'public.strategy_save', 'save the sales or marketing strategy. p_key sales or marketing, p_summary, p_body the whole text, p_was the id of the newest row of strategy_texts for it (null when there is none). Read it first and keep what they didn''t ask to change', false, true),
 ('marketing_missed_set', 'public.marketing_plan_missed', 'decide about a post that didn''t go out: p_day, p_slot, p = {"what":"move","to_day","to_at"}, {"what":"by_hand","url"}, {"what":"let_go"} or {"what":"open"}. A moved one needs a new yes', false, false),
 ('marketing_video_cant', 'public.marketing_idea_cant', 'a next video can''t be made now: p_id in marketing_ideas and why. A spare one takes its day', false, false),
 ('marketing_library_put', 'public.marketing_library_put', 'give a finished post from the library a free day in the plan, where it needs its own yes', false, false),
 ('marketing_trial_set', 'public.marketing_trial_set', 'plan a trial of two to six versions of a video; p_id null for a new one. p_people_ok only when everyone who can be recognised agreed', false, false),
 ('marketing_trial_yes', 'public.marketing_trial_yes', 'an admin''s yes to a trial. p_items = [{"id","caption","words"}] for every version, exactly as they stand in marketing_assets', false, true),
 ('marketing_trial_pick', 'public.marketing_trial_pick', 'pick the version that did best and give it a free day in the plan', false, false),
 ('marketing_trial_drop', 'public.marketing_trial_drop', 'stop a trial', false, true)) n(name, fn, about, looks, ask)
where to_regproc(n.fn) is not null
on conflict (name) do update set fn = excluded.fn, about = excluded.about, looks = excluded.looks, ask = excluded.ask, after = excluded.after;

-- Who made a row is filled in only where a person may: some tables do that themselves, and refuse it from outside
do $$ declare d text := pg_get_functiondef('private.hub_change(uuid,jsonb,boolean)'::regprocedure); a text := $a$if 'created_by' = any (v_have) and not v_vals ? 'created_by' then$a$;
  b text := $b$if 'created_by' = any (v_have) and not v_vals ? 'created_by' and has_column_privilege('authenticated', format('public.%I', t), 'created_by', 'insert') then$b$; begin
  if position(b in d) > 0 then return; end if;
  if position(a in d) = 0 then raise exception 'hub_change has changed: check it by hand'; end if;
  execute replace(d, a, b);
end $$;

-- ---------------------------------------------------------------- 4. the portal's own buttons
alter table public.hub_calls drop constraint if exists hub_calls_tool_check;
alter table public.hub_calls add constraint hub_calls_tool_check check (tool in ('change', 'do', 'press'));

create or replace function public.assistant_press(p_user uuid, p_args jsonb, p_label text, p_wait boolean) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v uuid;
begin
  if (select count(*) from public.hub_calls where user_id = p_user and created_at > now() - interval '1 day') >= 300 then
    raise exception 'That is a lot of changes for one day. Please do the rest in the portal.' using errcode = 'P0001'; end if;
  insert into public.hub_calls (user_id, surface, tool, args, label, status) values (p_user, 'portal', 'press', p_args, left(p_label, 1500), case when p_wait then 'pending' else 'done' end) returning id into v;
  return v;
end $$;

-- Their yes: taken once, so nothing is sent twice
create or replace function public.assistant_press_take(p_user uuid, p_id uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare c public.hub_calls;
begin
  update public.hub_calls set status = 'done', decided_at = now() where id = p_id and user_id = p_user and tool = 'press' and status = 'pending' and created_at > now() - interval '1 day' returning * into c;
  return case when c.id is null then null else jsonb_build_object('args', c.args, 'label', c.label) end;
end $$;

create or replace function public.assistant_press_end(p_user uuid, p_id uuid, p_error text, p_result jsonb) returns void
language sql security definer set search_path = '' as $$
  update public.hub_calls set status = case when p_error is null then 'done' else 'failed' end, error = left(p_error, 500), result = p_result, decided_at = now() where id = p_id and user_id = p_user and tool = 'press'
$$;

do $$ declare f text; begin
  foreach f in array array['assistant_begin(uuid, uuid, text)', 'assistant_save(uuid, uuid, bigint, text, jsonb, jsonb)', 'assistant_ticket(uuid)', 'assistant_ticket_use(uuid)',
    'assistant_press(uuid, jsonb, text, boolean)', 'assistant_press_take(uuid, uuid)', 'assistant_press_end(uuid, uuid, text, jsonb)'] loop
    execute format('revoke all on function public.%s from public, anon, authenticated', f);
    execute format('grant execute on function public.%s to service_role', f);
  end loop;
end $$;
revoke all on function public.chat_ai_open(uuid) from public, anon;
grant execute on function public.chat_ai_open(uuid) to authenticated;

commit;
notify pgrst, 'reload schema';
