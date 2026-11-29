-- Protopia: more real photos, from Alban's public sale photo set (Drive "Sale Photos" › sale_photos_jpeg,
-- linked from protopia-forsale.pages.dev; folders Cabin, Food_plants, views, waterfalls) and the site's House tab.
-- Files: public `branding` bucket, uploaded 20 Nov 2026.
-- The Bamboo house is one of the glass cabins (Sonia, 20 Nov): it gets a cabin photo and says so.
-- Only fills empty photos, so a photo set on /map or in an item's edit form is never overwritten
-- (the Bamboo house place photo is replaced on purpose: the aerial shot was not the cabin).
-- Guess to check on the land: which of the two waterfall photos is Waterfall 2 and which is 3.

update public.booking_items set
  photo_url = 'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/item-bamboo-house.jpg'
where name = 'Bamboo house' and photo_url is null;

update public.booking_items set
  description = 'Private glass cabin with its own bathroom, in its own clearing. For one or two people.'
where name = 'Bamboo house'
  and description = 'Private bamboo house on stilts, in its own clearing. For one or two people.';

update public.places set
  photo_url = 'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/item-bamboo-house.jpg',
  description = 'One of the glass cabins: a private cabin with its own bathroom, in its own clearing in the forest.'
where slug = 'bamboo-house';

update public.places p set photo_url = u.url
from (values
  ('glass-house-1',      'place-glass-house-1-1.jpg'),
  ('glass-house-2',      'place-glass-house-2-1.jpg'),
  ('tool-shed-woodshop', 'place-tool-shed-woodshop-1.jpg'),
  ('waterfall-2',        'place-waterfall-2-1.jpg'),
  ('waterfall-3',        'place-waterfall-3-1.jpg'),
  ('cacao-agroforestry', 'place-cacao-agroforestry-1.jpg'),
  ('zone-1',             'place-zone-1-1.jpg'),
  ('primary-forest',     'place-primary-forest-1.jpg')
) as v(slug, file)
cross join lateral (select 'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/' || v.file as url) u
where p.slug = v.slug and p.photo_url is null;
