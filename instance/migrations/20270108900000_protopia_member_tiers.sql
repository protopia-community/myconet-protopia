-- Protopia: member tiers and today's room bookings in Stays (Sonia, 28 Nov 2026).
-- Needs core's 20270108000000_member_tiers.sql first.
--
-- Before applying, the dry run (changes nothing, says what it would do):
--   select private.stays_from_bookings(false);
-- It counts the confirmed room bookings with no stay: on site today, left, coming, any with no nights, and those with
-- a note (a shared room names its second person there, for the team to add on the stay).
--
-- The tiers ship OFF until Sonia has tried them. To turn them on:
--   update public.community_settings set member_tiers = true where id;
-- and "tiers": true in instance/config.jsonc, then deploy. With them on, a room booked straight in Bookings also
-- gets its stay.

update public.community_settings set time_zone = 'America/Costa_Rica' where id;
update public.community_settings set member_tiers = false where id;

-- Once, and safe again: every confirmed room booking becomes a stay (On site, Left, or Fully paid if it's ahead)
select private.stays_from_bookings(true);
