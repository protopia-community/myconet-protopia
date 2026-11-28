-- Protopia's switch for joining at once (Sonia, 2026-11-28; "joinAtOnce" in instance/config.jsonc).
-- Needs core's 20270101000000_join_at_once.sql first: it adds the column and join_now().
-- Shipped OFF until Sonia has tried it (agreed 28 Nov). To turn it on, run:
--   update public.community_settings set join_at_once = true where id;
-- and set "joinAtOnce": true in instance/config.jsonc, then deploy.
update public.community_settings set join_at_once = false where id;

-- 28 Nov, later: Sonia asked to see it, so it was turned on by hand on the live database
-- (update public.community_settings set join_at_once = true where id;) with "joinAtOnce": true in the config.
