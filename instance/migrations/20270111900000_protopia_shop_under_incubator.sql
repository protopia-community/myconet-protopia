-- Protopia: Shop becomes a subcircle of Incubator (Sonia, 28 Nov 2026: "make shop a subcircle of incubator").
-- Shop had no tasks, events, members, leads or join requests; only one old board review names it.
-- So: add Shop under Incubator (an org_units 'team', like Incubator's other subcircles) and archive the Shop circle.
-- Archiving keeps the board review's link and can be undone (set circles.archived_at back to null).
-- Safe to run again.
insert into public.org_units (kind, circle, name, description, sort_order)
select 'team', 'incubator', 'Shop',
       'A small Protopia store for selling products such as Zenia’s chocolates, stickers, and T-shirts.',
       coalesce((select max(sort_order) + 1 from public.org_units where kind = 'team' and circle = 'incubator'), 1)
where not exists (
  select 1 from public.org_units where kind = 'team' and circle = 'incubator' and lower(name) = 'shop'
);

update public.circles set archived_at = now() where slug = 'shop' and archived_at is null;
