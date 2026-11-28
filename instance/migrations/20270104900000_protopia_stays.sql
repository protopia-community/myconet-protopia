-- Protopia's stay settings (core 20270104000000_stays.sql): each stay's payment reference starts PROTO- (PROTO-4821).
-- The hospitality lead is a lead of the circle with the 'hosting' duty (20270103900000_protopia_hosting_duties.sql:
-- Hospitality). Nobody is a general manager yet, so only admins read emergency contacts until an admin adds them
-- (stay_settings.general_managers). Safe to run again.

update public.stay_settings set ref_prefix = 'PROTO' where id;
