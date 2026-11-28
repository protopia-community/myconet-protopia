-- Protopia turns joining at once on (Sonia, 2026-11-28; "joinAtOnce": true in instance/config.jsonc).
-- Needs core's 20270101000000_join_at_once.sql first: it adds the column and join_now().
-- From here an explorer who finishes the first onboarding is a joining member, with no steward.
update public.community_settings set join_at_once = true where id;
