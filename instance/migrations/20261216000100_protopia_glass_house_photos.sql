-- Protopia: the two glass houses show the two photos Sonia named (21 Nov 2026):
-- the wooden cabin shot from the front, and the teal-roof cabin. Both on the item and on its map place.
-- Which of the two is "1" and which is "2" is a guess (the front-shot cabin is Drive's "cabin1"): swap if wrong.
-- The Bamboo house keeps what it has until Sonia says whether it is a third cabin or the same building as one of these.

update public.booking_items set photo_url = 'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/place-glass-house-1-2.jpg'
where name = 'Glass house 1';
update public.places set photo_url = 'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/place-glass-house-1-2.jpg'
where slug = 'glass-house-1';

update public.booking_items set photo_url = 'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/item-bamboo-house-2.jpg'
where name = 'Glass house 2';
update public.places set photo_url = 'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/item-bamboo-house-2.jpg'
where slug = 'glass-house-2';
