-- Protopia: the shared restrooms say what is in them, and a few pictures put right (Sonia, 21 Nov 2026).
-- With core v4.113.0 the Map's places that have a photo show under Spaces in Amenities & tools, so these
-- become cards there: both restrooms, the waterfalls, the gardens, the tree net.

-- The restrooms by the rooms: 2 showers and 2 toilets (Sonia)
update public.places set
  description = 'By the rooms, on the path to the glass houses: 2 showers and 2 toilets.'
where slug = 'shared-bathrooms';

-- The Art house restroom has no photo yet: a stand-in illustration (event-cover style), so it is listed too
update public.places set
  photo_url = 'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/place-art-house-restroom-2.jpg'
where slug = 'art-house-restroom' and photo_url is null;

-- Waterfall 1 showed the same picture as Waterfall 2: it gets the waterfall photo Sonia saved, the old one after it
update public.places set
  photo_url = 'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/web-waterfall.jpg',
  photos = array['https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/place-waterfall-1-1.jpg']
where slug = 'waterfall-1';

-- One more Play House photo Sonia saved ("protopia shala")
update public.booking_items set
  photos = photos || array['https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/web-play-shala.jpg']
where name = 'The Play House' and not ('https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/web-play-shala.jpg' = any(photos));
update public.places set
  photos = photos || array['https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/web-play-shala.jpg']
where slug = 'movement-house' and not ('https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/web-play-shala.jpg' = any(photos));
