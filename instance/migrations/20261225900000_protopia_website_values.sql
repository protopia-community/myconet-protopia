-- Protopia: About's values are the website's twelve (Sonia, 24 Nov 2026).
-- Source: https://www.protopia.community/aboutus, "What we stand for". Titles and words as the website has them
-- (one grammar fix in Creativity), so the portal and the site say the same thing.
--
-- Replaces the one placeholder value ("care for nature · waste & water conscious"). Its signatures go with it
-- (value_signatures cascades): joining members and up are past step 1 anyway; an explorer who had signed it signs
-- the twelve again from About ("I share these values").

delete from public.community_values where title = 'care for nature' and description = 'waste & water conscious';

insert into public.community_values (title, description, sort_order)
select v.title, v.description, v.sort_order
from (values
  ('Protopia', 'Things can get better. Not guaranteed but possible, if you do the work. Not utopia, not dystopia: protopia. Every small improvement counts, and we don''t pretend the problems aren''t there while we''re solving them.', 1),
  ('Sincere Irony', 'No pretending. We know a jungle community rethinking how to live together sounds a bit naive; we''re doing it anyway, eyes open. Fully committed, never too sure of ourselves.', 2),
  ('Magic Realism', 'We see the world for what it is, complex, messy, full of contradictions, and we still choose to find wonder in it. A volcano on the horizon. A jungle that''s also an office. A farm that''s also an experiment.', 3),
  ('Pragmatic Idealism', 'We believe in a better world, and we build toward it, but with tools, budgets and timelines, not just manifestos. The ideals are real. So are the constraints. We aim big, but we''re content with little. But we don''t intend to stop.', 4),
  ('Compassion', 'We assume people are doing their best with what they have, even when it falls short, and we''re willing to say so. That changes how we listen and how we disagree. Curiosity first; being right can wait.', 5),
  ('Humility', 'We are all a product of history, shaped by generations of accumulated knowledge, labor and resources. No one holds privileged status. Humility is acting as one moment in a longer historical process.', 6),
  ('Horizontality', 'Decisions sit with the people they affect. Stewards hold the legal, financial and safety calls, and we say so openly, because hidden hierarchy is worse than visible responsibility. Everything else is shaped together. Learning to govern together changes us too.', 7),
  ('Participation', 'Here, you''re more than a guest: you take, and you give. Not just as exchange, but because giving is what turns strangers into a community. The team facilitates; everyone teaches, everyone learns.', 8),
  ('Regeneration', 'Soil, water, forest, community: all of it responds to how you treat it. We live by the same principle: take less than you give back, and the whole system gets stronger. It''s not just idealism, it''s ecology.', 9),
  ('Creativity', 'Artistic expression and creative thinking share one capacity: imagining what does not yet exist, and acting to make it real. Art does not only reflect reality; it helps transform it. In that sense, every project and decision here is a chance to build differently.', 10),
  ('Reflective Momentum', 'We think about how we think. The systems we build, the decisions we make, the assumptions we carry: we keep turning them over. Not to get stuck in analysis, but to keep moving.', 11),
  ('Playful Seriousness', 'We take the work seriously. We don''t take ourselves seriously. Building a community in the jungle is hard, and also kind of ridiculous. We hold both. The land is real, the governance is real, the projects are real.', 12)
) as v(title, description, sort_order)
where not exists (select 1 from public.community_values c where c.title = v.title);
