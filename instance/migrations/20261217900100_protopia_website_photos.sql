-- Protopia: the website's photos and words on every space (Sonia, 21 Nov 2026).
-- Source: www.protopia.community/spaces (six sections, 28 photos) and the photos Sonia saved from the site,
-- named by place. Files: public `branding` bucket, web-*.jpg, uploaded 21 Nov 2026.
-- Needs core supabase/migrations/20261217000000_more_photos.sql (`photos`, the pictures after the cover).
-- Descriptions are the website's facts in the portal's words. Written over what was there: the earlier texts
-- came from the same sources, shorter.
-- Not from the website: the rock shower photo (Alban's sale set) and the Bamboo house illustration (kept).

-- 1. Shared spaces ------------------------------------------------------------------------------

update public.booking_items set
  photo_url = 'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/web-honey-outside.jpg',
  photos = array['https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/web-honey-inside.jpg', 'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/web-honey-kitchen.jpg', 'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/web-honey-3.jpg', 'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/web-honey-4.jpg', 'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/web-honey-1.jpg', 'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/web-honey-5.jpg'],
  description = 'The heart of Protopia: over 300 m² under one roof. A 100 m² kitchen, a 100 m² living room and coworking space, the earth couch by the entrance and a loft full of cushions above it. Open to the jungle, with a view toward Lake Nicaragua.'
where name = 'Honey house';

update public.places set
  photo_url = 'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/web-honey-outside.jpg',
  photos = array['https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/web-honey-inside.jpg', 'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/web-honey-kitchen.jpg', 'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/web-honey-3.jpg', 'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/web-honey-4.jpg', 'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/web-honey-1.jpg', 'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/web-honey-5.jpg'],
  description = 'The heart of Protopia: over 300 m² under one roof. A 100 m² kitchen, a 100 m² living room and coworking space, the earth couch by the entrance and a loft full of cushions above it. Open to the jungle, with a view toward Lake Nicaragua.'
where slug = 'honey-house';

update public.booking_items set
  photo_url = 'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/web-play-2.jpg',
  photos = array['https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/web-play-1.jpg', 'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/web-play-4.jpg', 'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/web-play-6.jpg', 'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/web-play-3.jpg'],
  description = 'A 150 m² open-air platform overlooking Tenorio Volcano. Yoga, boxing, dance and workshops, or stretching in silence. The best place for sunsets.',
  name = 'Play House (yoga shala)',
  location = 'Play House'
where name in ('Movement house (yoga shala)', 'Play House (yoga shala)');

update public.places set
  photo_url = 'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/web-play-2.jpg',
  photos = array['https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/web-play-1.jpg', 'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/web-play-4.jpg', 'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/web-play-6.jpg', 'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/web-play-3.jpg'],
  description = 'A 150 m² open-air platform overlooking Tenorio Volcano. Yoga, boxing, dance and workshops, or stretching in silence. The best place for sunsets.'
where slug = 'movement-house';

update public.booking_items set
  photo_url = 'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/web-fire-1.jpg',
  photos = array['https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/web-fire-3.jpg', 'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/web-fire-4.jpg'],
  description = 'The main fire circle seats over 40, among açaí palms, mango trees and rambutans. Music, conversation, ceremony and fire shows, or just the fire and the jungle. A smaller fireplace is by the kitchen.'
where name = 'Fire place';

update public.places set
  photo_url = 'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/web-fire-1.jpg',
  photos = array['https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/web-fire-3.jpg', 'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/web-fire-4.jpg'],
  description = 'The main fire circle seats over 40, among açaí palms, mango trees and rambutans. Music, conversation, ceremony and fire shows, or just the fire and the jungle. A smaller fireplace is by the kitchen.'
where slug = 'main-fireplace';

-- 2. Cabins: Glass house 1 from outside, Glass house 2 the teal roof; the inside photos on both -------

update public.booking_items set
  photo_url = 'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/place-glass-house-1-2.jpg',
  photos = array['https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/web-cabin-2.jpg', 'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/web-cabin-3.jpg', 'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/web-cabin-4.jpg', 'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/web-cabin-5.jpg', 'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/web-cabin-rock-shower.jpg'],
  description = 'A private cabin in the jungle with its own bathroom, enclosed with glass: you see out, the insects stay out. For one or two people. The rock shower is a few steps down inside the room.'
where name = 'Glass house 1';

update public.places set
  photo_url = 'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/place-glass-house-1-2.jpg',
  photos = array['https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/web-cabin-2.jpg', 'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/web-cabin-3.jpg', 'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/web-cabin-4.jpg', 'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/web-cabin-5.jpg', 'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/web-cabin-rock-shower.jpg'],
  description = 'A private cabin in the jungle with its own bathroom, enclosed with glass: you see out, the insects stay out. For one or two people. The rock shower is a few steps down inside the room.'
where slug = 'glass-house-1';

update public.booking_items set
  photo_url = 'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/web-cabin-1.jpg',
  photos = array['https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/web-cabin-3.jpg', 'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/web-cabin-4.jpg', 'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/web-cabin-5.jpg'],
  description = 'A private cabin in the jungle with its own bathroom, enclosed with glass: you see out, the insects stay out. For one or two people.'
where name = 'Glass house 2';

update public.places set
  photo_url = 'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/web-cabin-1.jpg',
  photos = array['https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/web-cabin-3.jpg', 'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/web-cabin-4.jpg', 'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/web-cabin-5.jpg'],
  description = 'A private cabin in the jungle with its own bathroom, enclosed with glass: you see out, the insects stay out. For one or two people.'
where slug = 'glass-house-2';

-- 3. Rooms and dorm beds (the beds match whether or not the dorms are renamed yet) ------------------

update public.booking_items set
  photo_url = 'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/web-room-1.jpg',
  photos = array['https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/web-room-3.jpg', 'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/web-room-4.jpg', 'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/web-room-2.jpg', 'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/web-room-5.jpg'],
  description = 'A private room built from natural materials, with the jungle outside the window. For one or two people. Shared bathrooms and hot showers are a short walk away.'
where name ~ '^Room [0-9]+$';

update public.booking_items set
  photo_url = 'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/web-dorm-1.jpg',
  photos = array['https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/item-dorm-bed.jpg']
where name ~ '^(Dorm [0-9]+|Male dorm|Female dorm) – bed [0-9]+$';

update public.places set
  photo_url = 'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/web-room-1.jpg',
  photos = array['https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/web-room-3.jpg', 'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/web-room-4.jpg', 'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/web-room-2.jpg', 'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/web-room-5.jpg', 'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/web-dorm-1.jpg']
where slug = 'private-rooms-and-dorms';

-- 4. Other places on the Map -------------------------------------------------------------------

update public.places set
  photo_url = 'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/web-shared-bathroom.jpg',
  photos = array['https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/web-shared-restroom-by-cabins.jpg', 'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/place-shared-bathrooms-1.jpg', 'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/place-shared-bathrooms-2.jpg']
where slug = 'shared-bathrooms';

-- The photo it had is the restroom by the cabins (Sonia's file name), so the Art house one has none yet

update public.places set
  photo_url = null,
  photos = '{}'::text[]
where slug = 'art-house-restroom';

update public.places set
  photos = array['https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/web-waterfall.jpg']
where slug = 'waterfall-1';

update public.places set
  photo_url = 'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/web-garden-cacao.jpg',
  photos = array['https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/place-cacao-agroforestry-1.jpg']
where slug = 'cacao-agroforestry';

update public.places set
  photo_url = 'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/web-garden.jpg',
  photos = '{}'::text[]
where slug = 'zone-2';

update public.places set
  photo_url = 'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/web-tree-net.jpg',
  photos = '{}'::text[]
where slug = 'tree-net';

-- 5. Names as on the website (Sonia, 21 Nov 2026: "stay aligned with names on the website") --------------
-- The Honey House, The Play House, Fire Place, Private Rooms. The two private cabins keep their own names,
-- Glass house 1 and 2; the Bamboo house is a different building and keeps its name too.
update public.booking_items set name = 'The Honey House', location = 'The Honey House' where name = 'Honey house';
update public.booking_items set name = 'The Play House', location = 'The Play House' where name = 'Play House (yoga shala)';
update public.booking_items set name = 'Fire Place', location = 'Fire Place' where name = 'Fire place';
update public.booking_items set name = replace(name, 'Room ', 'Private Room ') where name ~ '^Room [0-9]+$';

update public.places set name = 'The Honey House' where slug = 'honey-house';
update public.places set name = 'The Play House' where slug = 'movement-house';
update public.places set name = 'Fire Place' where slug = 'main-fireplace';
update public.places set name = 'Private Rooms & Dorms' where slug = 'private-rooms-and-dorms';
