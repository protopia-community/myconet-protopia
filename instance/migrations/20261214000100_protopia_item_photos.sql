-- Protopia: a real photo for each kind of accommodation (needs core v4.76.0,
-- supabase/migrations/20261214000000_booking_item_photos.sql).
-- Source: Protopia's property site, protopia-forsale.pages.dev (Cabins and Dorms tabs, gallery), 20 Nov 2026.
-- "The Cabins": 2 private semi-closed cabins with their own bathroom = Glass house 1 and 2.
-- "Dorms": 2 shared rooms with bunk beds, plus 9 private rooms with king-size beds.
-- Files: public `branding` bucket, item-*.jpg (uploaded 20 Nov 2026, resized to 1600 px).
-- Bamboo house keeps its place's photo (none of its own on the site or in Drive).
-- Only fills items that have no photo yet, so a photo an admin sets later is never overwritten.

update public.booking_items set photo_url = 'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/item-glass-house-1.jpg'
where name = 'Glass house 1' and photo_url is null;

update public.booking_items set photo_url = 'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/item-glass-house-2.jpg'
where name = 'Glass house 2' and photo_url is null;

update public.booking_items set photo_url = 'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/item-private-room.jpg'
where name ~ '^Room [0-9]+$' and photo_url is null;

update public.booking_items set photo_url = 'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/item-dorm-bed.jpg'
where name ~ '^Dorm [0-9]+ – bed [0-9]+$' and photo_url is null;
