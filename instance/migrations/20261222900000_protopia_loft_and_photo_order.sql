-- Protopia: a better Glass house 1 cover, the Honey House Loft, and which covers are drawings (Sonia, 22 Nov 2026).
-- Needs core v4.116.0 (supabase/migrations/20261222000000_photo_drawn.sql): cards whose cover is a drawing
-- go to the end of Amenities & tools, after the ones with a real photo.

-- Glass house 1: the outside photo Sonia saved is the cover; the front shot it replaces stays as the last photo
update public.booking_items set
  photo_url = 'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/web-glass-house-outside.jpg',
  photos = photos || array['https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/place-glass-house-1-2.jpg']
where name = 'Glass house 1'
  and photo_url = 'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/place-glass-house-1-2.jpg';
update public.places set
  photo_url = 'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/web-glass-house-outside.jpg',
  photos = photos || array['https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/place-glass-house-1-2.jpg']
where slug = 'glass-house-1'
  and photo_url = 'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/place-glass-house-1-2.jpg';

-- The Honey House Loft: a place, not something to book. Pinned just beside The Honey House (65.4, 36.7), far
-- enough that The Honey House's own card still belongs to its own place. Admins move the pin on /map.
insert into public.places (slug, name, kind, description, photo_url, map_x, map_y, circle, sort_order) values
  ('honey-house-loft', 'Honey House Loft', 'space',
   'A loft up the stairs from The Honey House: a more secluded space for connection, rest and work.',
   'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/web-honey-loft.jpg',
   66.6, 35.4, 'hospitality', 22)
on conflict (slug) do nothing;

-- Covers that are drawings, until someone takes a real photo
update public.booking_items set photo_drawn = true
where name in ('Art house', 'Bamboo house', 'chainsaw', 'Sewing machine') and photo_url like '%/branding/item-%';
update public.places set photo_drawn = true
where (slug = 'bamboo-house' and photo_url like '%/branding/item-bamboo-house-%')
   or (slug = 'art-house-restroom' and photo_url like '%/branding/place-art-house-restroom-%');
