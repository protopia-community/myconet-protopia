-- Protopia: what each place to stay costs, and stays wait for approval.
-- Needs core's 20261230000000_stay_prices.sql (the stay_prices column) first.
--
-- Prices are a copy of Key Facts – Public, tab Rates (read 2026-11-27; rows last confirmed 4–25 Oct 2026):
-- https://docs.google.com/spreadsheets/d/18jx1AfzNLBGgPBHM97q_StLFNP4A7I487hCWlIran5o
-- The sheet stays the home of these facts (Alban: one home per fact). When it changes, change them in
-- Admin › Bookings › Edit, or with a new migration. USD, before 13% VAT (instance/config.jsonc › "stays").
--
-- Not in Key Facts: the nightly price for two (private room $90, cabin $130). Those are from the website's
-- Guest Visit page (11 Nov 2026). The Bamboo house is priced as a private cabin: check with Alban.

-- Dorm beds: shared room / dorm
update public.booking_items
set stay_prices = '{"night": 50, "week": 345, "month": 1200}'::jsonb
where category = 'accommodation' and name ~ '^(Dorm [0-9]+|Male dorm|Female dorm) – bed [0-9]+$';

-- Private rooms, one person or two sharing
update public.booking_items
set stay_prices = '{"night": 70, "week": 490, "month": 1700, "two": {"night": 90, "week": 660, "month": 2300}}'::jsonb
where category = 'accommodation' and name ~ '^Private Room [0-9]+$';

-- Private cabins, one person or two sharing
update public.booking_items
set stay_prices = '{"night": 100, "week": 720, "month": 2500, "two": {"night": 130, "week": 920, "month": 3200}}'::jsonb
where category = 'accommodation' and name in ('Glass house 1', 'Glass house 2', 'Bamboo house');

-- Every stay is a request, and only an admin approves it (Sonia, 2026-11-27: "Admins only").
-- Needs core's 20261231000000_admins_approve.sql first.
-- Stays already confirmed stay confirmed; this only changes new ones.
update public.booking_items
set requires_approval = true, admins_approve = true
where category = 'accommodation' and (not requires_approval or not admins_approve);
