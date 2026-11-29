-- Protopia: the stays booked before Stays become "Booked before" (Sonia, 29 Nov 2026). Needs core's
-- 20270119000000_stays_booked_before.sql first.
--
-- On 21–22 Nov, 20270108900000 brought in today's room bookings; the ones ahead of today became Fully paid with no
-- total and no payment (11 stays). Their money is in Alban's sheet, so the portal showed them as paid when it doesn't
-- know. This marks exactly those: the import's own log line says it brought them in as Fully paid ('created',
-- data.stage = 'fully_paid'), and they still have no total and no payment of any kind. Found that way because the daily
-- job keeps moving them on (two were Ready to arrive by 29 Nov evening, and more will be by the time this runs).
-- Their stage stays as it is (they keep their beds; presence, tiers and the daily job treat them as before). The deal
-- note the import wrote ("Booked before Stays; money handled outside") goes: the guest reads the deal note, and the
-- status says it now. Each gets a line in its log. Safe to run again.
--
-- Dry run first (changes nothing):
--   select s.ref, s.stage, s.check_in, s.check_out from public.stays s
--    where not s.booked_before and s.total_amount is null
--      and exists (select 1 from public.stay_events e where e.stay_id = s.id and e.kind = 'created' and e.data->>'stage' = 'fully_paid')
--      and not exists (select 1 from public.stay_payments p where p.stay_id = s.id);

with marked as (
  update public.stays s
     set booked_before = true,
         deal_note = case when s.deal_note = 'Booked before Stays; money handled outside' then null else s.deal_note end
   where not s.booked_before and s.total_amount is null
     and exists (select 1 from public.stay_events e where e.stay_id = s.id and e.kind = 'created' and e.data->>'stage' = 'fully_paid')
     and not exists (select 1 from public.stay_payments p where p.stay_id = s.id)
  returning s.id
)
insert into public.stay_events (stay_id, kind, body, data)
select id, 'changed', 'Booked before: booked before Stays, the money is in Alban''s sheet (was shown as Fully paid)',
       jsonb_build_object('booked_before', true, 'migration', '20270119900000')
  from marked;
