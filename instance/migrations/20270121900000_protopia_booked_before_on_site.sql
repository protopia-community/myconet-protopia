-- Protopia: the stays brought in from room bookings while the guest was already here become Booked before too (Sonia,
-- 29 Nov 2026: "Yes, mark them"). Needs core's 20270119000000 (the column) first; 20270121000000 does the same for
-- future imports.
--
-- On 21–22 Nov, 20270108900000 brought them in as On site with no total, no payment and the deal note "Booked before
-- Stays; money handled outside". Their money is in Alban's sheet, like the 11 future ones 20270119900000 marked. This
-- marks exactly those: the import's log line says it brought them in On site ('created', data.stage = 'on_site'),
-- they still have no total and no payment of any kind, and their deal note is still the import's (or empty). A stay
-- whose deal note the team rewrote has a deal of its own (PROTO-3535: a work exchange), so it's left as it is. Dry
-- run on 29 Nov: 7 stays (6 On site, 1 Departed since). Their stage stays as it is. The import's deal note goes (the
-- guest reads it; the money now says "Money in Alban's sheet"). Each gets a line in its log. Safe to run again.
--
-- Dry run first (changes nothing):
--   select s.ref, s.stage, s.check_in, s.check_out, s.deal_note from public.stays s
--    where not s.booked_before and s.total_amount is null
--      and exists (select 1 from public.stay_events e where e.stay_id = s.id and e.kind = 'created' and e.data->>'stage' = 'on_site')
--      and not exists (select 1 from public.stay_payments p where p.stay_id = s.id)
--      and (s.deal_note is null or s.deal_note = 'Booked before Stays; money handled outside');

with marked as (
  update public.stays s
     set booked_before = true,
         deal_note = case when s.deal_note = 'Booked before Stays; money handled outside' then null else s.deal_note end
   where not s.booked_before and s.total_amount is null
     and exists (select 1 from public.stay_events e where e.stay_id = s.id and e.kind = 'created' and e.data->>'stage' = 'on_site')
     and not exists (select 1 from public.stay_payments p where p.stay_id = s.id)
     and (s.deal_note is null or s.deal_note = 'Booked before Stays; money handled outside')
  returning s.id
)
insert into public.stay_events (stay_id, kind, body, data)
select id, 'changed', 'Booked before: here before Stays, the money is in Alban''s sheet (the deal note "money handled outside" goes)',
       jsonb_build_object('booked_before', true, 'migration', '20270121900000')
  from marked;
