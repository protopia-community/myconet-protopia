-- Protopia: all amenities in Amenities & tools, both shared restrooms on the map, and the cabins' photos
-- put right (Sonia, 21 Nov 2026). Photos: Alban's public sale photo set (Drive "Sale Photos"), uploaded to `branding`.
--
-- Cabins, as Sonia corrected them:
--   * the wooden cabin up the stone steps, with the rock shower down a few steps inside the room, is a glass house
--     (Drive files cabin1_*), so that photo moves from the Bamboo house to Glass house 1;
--   * the teal-roof house (Drive Cabin_mid_view) is the Bamboo house, itself one of the glass cabins.
-- Still to confirm on the land: which photos are Glass house 2 (it keeps the cabin photo it had).
-- The chainsaw, the sewing machine and the Art house (no photo of it exists) get an illustration in the event-cover
-- style (cream marker line on cobalt, Nano Banana 2.1 through OpenRouter with the covers' reference drawings), not photos.

-- 1. Cabins ------------------------------------------------------------------------------------------
update public.booking_items set
  photo_url = 'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/item-bamboo-house-2.jpg'
where name = 'Bamboo house';

update public.places set
  photo_url = 'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/item-bamboo-house-2.jpg',
  description = 'The teal-roof cabin in its own clearing in the forest. One of the glass cabins: private, with its own bathroom.'
where slug = 'bamboo-house';

update public.booking_items set
  description = 'Private cabin, glass-enclosed, with its own bathroom: a rock shower a few steps down inside the room. For one or two people.'
where name = 'Glass house 1';

update public.places set
  photo_url = 'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/place-glass-house-1-2.jpg'
where slug = 'glass-house-1';

-- 2. Shared restrooms: both marked on the map --------------------------------------------------------
update public.places set name = 'Shared restrooms (by the rooms)',
  description = 'Shared toilets and hot showers by the rooms, on the path to the glass houses.'
where slug = 'shared-bathrooms';

insert into public.places (slug, name, kind, description, photo_url, map_x, map_y, circle, sort_order)
values ('art-house-restroom', 'Shared restroom (Art house)', 'amenity', 'The shared restroom at the Art house.',
  'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/place-art-house-restroom-1.jpg',
  68.6, 48.6, 'infrastructure', 33)
on conflict (slug) do nothing;

-- 3. Every shared space is in Amenities & tools ------------------------------------------------------
insert into public.booking_items (name, description, category, tags, circle, location, capacity, requires_approval, map_x, map_y, photo_url)
select v.name, v.description, 'spaces', v.tags, v.circle, v.location, v.capacity, true, v.map_x, v.map_y, v.photo_url
from (values
  ('Honey house', 'The main shared space: the kitchen, the long tables, and the open living and coworking area with the loft above.',
    array['main-space','kitchen'], 'hospitality', 'Honey house', 60, 65.4::real, 36.7::real,
    'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/item-honey-house.jpg'),
  ('Fire place', 'The main fireplace, a stone circle that seats 40 and more.',
    array['outdoor','gathering'], 'space-holding', 'Fire place', 40, null::real, null::real,
    'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/place-main-fireplace-1.jpg'),
  ('Tool shed & woodshop', 'The workshop and wood shop. Ask the Infrastructure circle before using the machines.',
    array['workshop'], 'infrastructure', 'Tool shed & woodshop', null::int, 70.0::real, 50.0::real,
    'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/place-tool-shed-woodshop-1.jpg')
) as v(name, description, tags, circle, location, capacity, map_x, map_y, photo_url)
where not exists (select 1 from public.booking_items b where b.name = v.name);

-- 4. Tools and the Art house get an illustration (see the note above) ---------------------------------------------
update public.booking_items set photo_url = 'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/item-chainsaw.jpg'
where name = 'chainsaw' and photo_url is null;
update public.booking_items set photo_url = 'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/item-sewing-machine.jpg'
where name = 'Sewing machine' and photo_url is null;
update public.booking_items set photo_url = 'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/item-art-house.jpg'
where name = 'Art house' and photo_url is null;
