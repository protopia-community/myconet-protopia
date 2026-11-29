-- Protopia: the Bamboo house is a third cabin, not one of the two glass houses (Sonia, 21 Nov 2026).
-- It was showing the teal-roof photo, which is Glass house 2. No photo of the Bamboo house exists yet, so it gets
-- an illustration in the event-cover style until someone takes one; its texts no longer call it a glass cabin.

update public.booking_items set
  photo_url = 'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/item-bamboo-house-3.jpg',
  description = 'Private bamboo house in its own clearing. For one or two people.'
where name = 'Bamboo house';

update public.places set
  photo_url = 'https://shekagkenahesvjdktqc.supabase.co/storage/v1/object/public/branding/item-bamboo-house-3.jpg',
  description = 'A private bamboo house in its own clearing in the forest.'
where slug = 'bamboo-house';
