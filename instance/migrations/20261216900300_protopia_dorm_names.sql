-- Protopia: the dorms say who they are for, in the name (Sonia, 21 Nov 2026).
-- Dorm 1 is the male dorm and Dorm 2 the female dorm (Sonia's answer in the bookings import, instance/log.md).
-- "Dorm 1 – bed 3" becomes "Male dorm – bed 3", so the card in Amenities & tools reads "Male dorm" with its 10 beds.
-- The tags dorm-1 / dorm-2 stay (filters and old links keep working); male / female are added.

update public.booking_items set
  name = replace(name, 'Dorm 1 – bed', 'Male dorm – bed'),
  description = 'A bed in the male dorm (10 beds on 5 bunk beds). Electricity and internet; shared bathrooms with hot showers a short walk away.',
  tags = case when 'male' = any(tags) then tags else tags || array['male'] end
where name ~ '^Dorm 1 – bed [0-9]+$';

update public.booking_items set
  name = replace(name, 'Dorm 2 – bed', 'Female dorm – bed'),
  description = 'A bed in the female dorm (10 beds on 5 bunk beds). Electricity and internet; shared bathrooms with hot showers a short walk away.',
  tags = case when 'female' = any(tags) then tags else tags || array['female'] end
where name ~ '^Dorm 2 – bed [0-9]+$';

update public.places set
  description = replace(description, '2 dorms of 10 beds each', 'a male dorm and a female dorm of 10 beds each')
where slug = 'private-rooms-and-dorms';
