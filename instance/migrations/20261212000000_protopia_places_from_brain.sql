-- Protopia: fill the Map's places and the accommodation inventory from the second brain (DRAFT, not applied).
--
-- Needs: core supabase/migrations/20261211000000_places.sql and
--        instance/migrations/20261211000100_protopia_places.sql (the 26 pinned places).
-- Photos: instance/places-photos/, uploaded to the public `branding` bucket by
--         instance/scripts/upload-place-photos.sh BEFORE this runs (the URLs below point there).
--
-- Sources: second brain hospitality/accommodation-and-spaces.md (Handbook v3 p.14–15, p.23; website
-- /spaces, 11 Nov 2026; Alban's counts of 22 Oct 2026), farm/land-and-farm-systems.md, and Protopia's
-- Drive (07 Land-Construction › Protopia Site Maps; assets folder for the photos).
-- Prices are left out on purpose: they live only in Key Facts – Public (Alban's "one home per fact").
--
-- Safe to run again: places update by slug; booking items are inserted only when no item of that
-- name exists, and the two renames only touch the old names.

-- 1. Places: descriptions and photos (update by slug, never a near-duplicate) --------------------------

update public.places set
  description = '9 private rooms (2 large, 3 medium, 4 small) and 2 dorms of 10 beds each (5 bunk beds). Built from natural materials, with the jungle right outside the window. Shared bathrooms and hot showers a short walk away. Electricity and Starlink in every building.',
  photo_url   = 'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/place-private-rooms-and-dorms-1.jpg'
where slug = 'private-rooms-and-dorms';

update public.places set
  description = 'Private cabin, glass-enclosed so insects stay out, with its own bathroom. For one or two people; great for couples.'
where slug in ('glass-house-1', 'glass-house-2');

-- The bamboo house (teal roof) is accommodation; the hospitality board pairs it with the cabin.
update public.places set
  description = 'A bamboo house on stilts with a teal roof, in its own clearing in the jungle. One of Protopia''s private places to stay, alongside the glass houses.',
  photo_url   = 'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/place-bamboo-house-1.jpg'
where slug = 'bamboo-house';

-- The earth house is not accommodation (Sonia, 20 Nov). Probably Casa de Barro, the natural-building project.
update public.places set
  kind        = 'space',
  circle      = 'infrastructure',
  description = 'Casa de Barro, the natural-building and learning project: river-stone foundation, reclaimed timber, earth walls, recycled glass bottles and natural pigments. EarthLab workshops run here. Not a place to stay.'
where slug = 'earth-house';

-- The Honey House is the main house (kitchen, and the main shared space for work and hangouts), not a
-- garden. Hospitality cares for shared spaces.
update public.places set
  kind        = 'space',
  circle      = 'hospitality',
  description = 'The kitchen and the main shared space for work and hangouts, over 300 m²: a 100 m² communal kitchen and long dining table, a 100 m² living room and coworking space, the earth couch ("the most loved furniture in Protopia") and a cushioned loft above it. Looks out to Lake Nicaragua and is surrounded by gardens.',
  photo_url   = 'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/place-honey-house-1.jpg'
where slug = 'honey-house';

update public.places set
  name        = 'Movement house (Play House)',
  description = 'A 150 m² open octagonal platform overlooking Tenorio Volcano and Lake Nicaragua, with its own bathroom. Yoga, boxing, bodyweight training, dance and workshops; morning sessions are optional. Quiet when empty, and the best place for sunsets.',
  photo_url   = 'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/place-movement-house-1.jpg'
where slug = 'movement-house';

update public.places set
  name        = 'Art house (Chill & Art House)',
  description = 'Books, games, creative materials and a projector.'
where slug = 'art-house';

update public.places set
  description = 'Shared toilets and hot showers, a short walk from the rooms and dorms. Water for showers and toilets comes from the river; drinking water comes from the spring.',
  photo_url   = 'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/place-shared-bathrooms-1.jpg'
where slug = 'shared-bathrooms';

update public.places set
  description = 'The workshop and wood shop. Ask the Infrastructure circle about tools first.'
where slug = 'tool-shed-woodshop';

update public.places set
  description = 'Drinking water, fed by gravity and filtered with a Berkey filter.'
where slug = 'natural-spring';

-- Which numbered waterfall is the one 5 minutes away is a guess (waterfall 1, nearest the houses).
update public.places set
  description = 'A small waterfall about a 5-minute walk from the main space. Larger waterfalls on the other river are about an hour away.',
  photo_url   = 'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/place-waterfall-1-1.jpg'
where slug = 'waterfall-1';

update public.places set
  description = 'About 60% of the land is primary forest, connected to a large preserved area.'
where slug = 'primary-forest';

update public.places set
  description = 'Former pasture being regenerated: about 38% of the land is reforested.'
where slug = 'regenerated-forest';

update public.places set
  description = 'Cacao grows in a layered agroforestry system with shade and support species.'
where slug = 'cacao-agroforestry';

update public.places set
  description = 'Kitchen beds visited often, including the hugelkultur beds: buried wood holds moisture and feeds the soil.'
where slug = 'zone-1';

update public.places set
  description = 'Longer-lived plantings and the swales and berms that follow the contours to slow rainwater.'
where slug = 'zone-2';

update public.places set
  description = 'Composting and bioferments for the gardens.'
where slug = 'compost';

-- New place: the fireplace isn't drawn on the site plan, so it has no pin until an admin places it on /map.
insert into public.places (slug, name, kind, description, photo_url, circle, sort_order) values
  ('main-fireplace', 'Fire place', 'gathering',
   'The main fireplace seats 40+, surrounded by açaí palms, mango and rambutan trees: live music, conversation, ceremonies and fire shows, or just the fire and the jungle sounds. A smaller fireplace sits by the kitchen.',
   'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/place-main-fireplace-1.jpg',
   'space-holding', 65)
on conflict (slug) do update set
  description = excluded.description,
  photo_url   = excluded.photo_url;

-- 2. Accommodation you can book (booking_items) ----------------------------------------------------
-- One row = one bookable thing, so several people can book the same nights: the 2 glass houses, the
-- bamboo house, rooms 1–9 and each of the 20 dorm beds. Pins sit on their place, so each place's card
-- on the Map shows "Book …". Bookings are confirmed straight away (no approval step, Sonia 20 Nov).
-- Capacity: cabins and private rooms are priced "for two" (Key Facts / website), dorm beds sleep one.

-- Fix the live item that already stands for glass house 1
update public.booking_items set name = 'Glass house 1', capacity = 2, circle = 'hospitality',
  requires_approval = false,
  description = 'Private cabin, glass-enclosed, with its own bathroom. For one or two people.'
where name = 'Glss house 1';

insert into public.booking_items (name, description, category, tags, circle, capacity, requires_approval, map_x, map_y)
select v.name, v.description, 'accommodation', v.tags, 'hospitality', v.capacity, false, v.map_x, v.map_y
from (values
  ('Glass house 2', 'Private cabin, glass-enclosed, with its own bathroom. For one or two people.', array['cabin'], 2, 74.4::real, 79.9::real),
  ('Bamboo house',  'Private bamboo house on stilts, in its own clearing. For one or two people.',  array['cabin'], 2, 81.4::real, 59.0::real)
) as v(name, description, tags, capacity, map_x, map_y)
where not exists (select 1 from public.booking_items b where b.name = v.name);

-- Rooms 1–9
insert into public.booking_items (name, description, category, tags, circle, capacity, requires_approval, map_x, map_y)
select format('Room %s', n),
       'Private room built from natural materials. For one or two people. Shared bathrooms and hot showers a short walk away.',
       'accommodation', array['private-room'], 'hospitality', 2, false, 78.8::real, 47.0::real
from generate_series(1, 9) as n
where not exists (select 1 from public.booking_items b where b.name = format('Room %s', n));

-- Dorm 1 and Dorm 2, beds 1–10 each (5 bunk beds per dorm)
insert into public.booking_items (name, description, category, tags, circle, capacity, requires_approval, map_x, map_y)
select format('Dorm %s – bed %s', d, n),
       format('A bed in dorm %s (10 beds on 5 bunk beds). Electricity and internet; shared bathrooms with hot showers a short walk away.', d),
       'accommodation', array['dorm-bed', 'dorm-' || d], 'hospitality', 1, false, 78.8::real, 47.0::real
from generate_series(1, 2) as d, generate_series(1, 10) as n
where not exists (select 1 from public.booking_items b where b.name = format('Dorm %s – bed %s', d, n));

-- 3. Shared spaces you can book: give the two live ones their place names ----------------------------
update public.booking_items set name = 'Movement house (yoga shala)', location = 'Movement house',
  description = '150 m² open platform for yoga, movement and workshops, with its own bathroom.'
where name = 'yoga shala';

update public.booking_items set name = 'Art house', location = 'Art house',
  description = 'Books, games, creative materials and a projector.'
where name = 'art room';
