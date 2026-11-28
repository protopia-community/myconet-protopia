-- Protopia's stay settings (core 20270104000000_stays.sql): the hospitality circle's leads are the hospitality lead,
-- and each stay's payment reference starts PROTO- (PROTO-4821). Nobody is a general manager yet, so only admins read
-- emergency contacts until an admin adds them (stay_settings.general_managers).
-- Safe to run again; does nothing if the circle doesn't exist.

update public.stay_settings
   set hospitality_circle = (select slug from public.circles where slug = 'hospitality'),
       ref_prefix = 'PROTO'
 where id;
