-- Protopia: the stays booked before Stays become "Booked before" (Sonia, 29 Nov 2026). Needs core's
-- 20270119000000_stays_booked_before.sql first.
--
-- On 21–22 Nov, 20270108900000 brought in today's room bookings; the ones ahead of today became Fully paid with no
-- total and no payment (11 stays). Their money is in Alban's sheet, so the portal showed them as paid when it doesn't
-- know. This marks exactly those: Fully paid, no total, no payment of any kind. Their stage stays Fully paid (they keep
-- their beds; presence, tiers and the daily job treat them as before). The deal note the import wrote ("Booked before
-- Stays; money handled outside") goes: the guest reads the deal note, and the status says it now. Each gets a line in
-- its log. Safe to run again.
--
-- Dry run first (changes nothing):
--   select ref, check_in, check_out, deal_note from public.stays s
--    where stage = 'fully_paid' and total_amount is null and not booked_before
--      and not exists (select 1 from public.stay_payments p where p.stay_id = s.id);

with marked as (
  update public.stays s
     set booked_before = true,
         deal_note = case when s.deal_note = 'Booked before Stays; money handled outside' then null else s.deal_note end
   where s.stage = 'fully_paid' and s.total_amount is null and not s.booked_before
     and not exists (select 1 from public.stay_payments p where p.stay_id = s.id)
  returning s.id
)
insert into public.stay_events (stay_id, kind, body, data)
select id, 'changed', 'Booked before: booked before Stays, the money is in Alban''s sheet (was shown as Fully paid)',
       jsonb_build_object('booked_before', true, 'migration', '20270119900000')
  from marked;
