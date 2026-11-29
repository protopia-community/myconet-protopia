-- Protopia's places on the Map page (needs core v4.69.0, supabase/migrations/20261211000000_places.sql).
-- Every place drawn on Protopia's site plan (community_settings.site_map_url, the aerial photo with
-- hand-drawn labels), pinned where the plan draws it. Positions are percent of that picture.
--
-- Descriptions and photos are left empty on purpose: the second-brain audit fills them (update by slug,
-- never insert a near-duplicate). Circles are a first guess from the circle names; admins change them on
-- /map. Bookable things (Glass house 1, art room, yoga shala, chainsaw, sewing machine) stay booking items:
-- their pins sit on these places, so they show in the place's card under "To book here".
--
-- Safe to run again: on conflict (slug) do nothing, so places edited on /map are never overwritten.

insert into public.places (slug, name, kind, map_x, map_y, circle, sort_order) values
  -- Places to sleep
  ('private-rooms-and-dorms', 'Private rooms & dorms', 'stay',      78.8, 47.0, 'hospitality',    10),
  ('bamboo-house',            'Bamboo house',          'stay',      81.4, 59.0, 'hospitality',    11),
  ('earth-house',             'Earth house',           'stay',      81.5, 67.6, 'hospitality',    12),
  ('glass-house-1',           'Glass house 1',         'stay',      74.2, 71.1, 'hospitality',    13),
  ('glass-house-2',           'Glass house 2',         'stay',      74.4, 79.9, 'hospitality',    14),
  -- Shared spaces
  ('movement-house',          'Movement house',        'space',     59.2, 51.8, 'space-holding',  20),
  ('art-house',               'Art house',             'space',     67.0, 46.9, 'art',            21),
  -- Amenities
  ('shared-bathrooms',        'Shared bathrooms',      'amenity',   77.7, 60.6, 'infrastructure', 30),
  ('tool-shed-woodshop',      'Tool shed & woodshop',  'amenity',   70.0, 50.0, 'infrastructure', 31),
  ('access-road',             'Access road',           'amenity',   88.3,  9.8, 'infrastructure', 32),
  -- Growing food
  ('honey-house',             'Honey house',           'garden',    65.4, 36.7, 'farming',        40),
  ('zone-1',                  'Zone 1',                'garden',    63.3, 39.5, 'farming',        41),
  ('zone-2',                  'Zone 2',                'garden',    58.8, 42.8, 'farming',        42),
  ('compost',                 'Compost',               'garden',    57.2, 33.1, 'farming',        43),
  ('chicken-coop',            'Chicken coop',          'garden',    57.8, 36.7, 'farming',        44),
  ('cacao-agroforestry',      'Cacao agroforestry',    'garden',    26.7, 33.4, 'farming',        45),
  -- Water
  ('fish-pond',               'Fish pond',             'water',     66.7, 31.7, 'farming',        50),
  ('natural-spring',          'Natural spring',        'water',     37.9, 18.0, null,             51),
  ('waterfall-1',             'Waterfall 1',           'water',     89.2, 93.3, null,             52),
  ('waterfall-2',             'Waterfall 2',           'water',     97.6, 63.8, null,             53),
  ('waterfall-3',             'Waterfall 3',           'water',     26.5, 96.0, null,             54),
  -- Forest and trails
  ('primary-forest',          'Primary forest',        'nature',    37.5, 77.6, null,             60),
  ('regenerated-forest',      'Regenerated forest',    'nature',    90.8, 78.5, null,             61),
  ('jungle-trail',            'Jungle trail',          'nature',    37.9, 58.6, null,             62),
  ('mother-tree',             'Mother tree',           'gathering', 12.5, 89.8, null,             63),
  ('tree-net',                'Tree net',              'gathering', 82.2, 93.3, null,             64)
on conflict (slug) do nothing;
