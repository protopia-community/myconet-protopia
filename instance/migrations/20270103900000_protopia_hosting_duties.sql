-- Protopia: which circle hosts and which cooks ("Coming to Protopia", step 2; Sonia, 28 Nov 2026).
-- Core's 20270103000000_profile_questions.sql adds circles.duties and reads it:
--   hosting  the circle's leads read people's answers (what brings them, daily work, experience, ideas) and
--            their diet and allergies: the hospitality lead
--   kitchen  everyone in the circle reads diet and allergies, nothing else
-- Admins read both anyway. Run after the core migration. Safe to run again.
update public.circles set duties = '{hosting}' where slug = 'hospitality';
update public.circles set duties = '{kitchen}' where slug = 'kitchen';
