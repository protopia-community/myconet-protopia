-- Protopia: circle seals (visual review, 2026-11-21). One colour per circle, evenly spaced so no two look alike,
-- each at least 3:1 against the page; a cream glyph on each (core migration 20261215000000_circle_icons.sql).
-- Undo: the old colours are in the comment on each line.
update public.circles c set color = v.color, icon = v.icon
from (values
  ('vision-circle',                 '#1F3FB8', 'spiral'),    -- was #c2410c ◯
  ('farming',                       '#34893C', 'wheat'),     -- was #15803d
  ('infrastructure',                '#88470D', 'hammer'),    -- was #b45309
  ('kitchen',                       '#BD4238', 'pot'),       -- was #be185d
  ('hospitality',                   '#008796', 'key'),       -- was #0369a1
  ('space-holding',                 '#6F4BAC', 'fire'),      -- was #7c3aed (Community Hosting)
  ('marketing-and-communications',  '#B44E9B', 'megaphone'), -- was #0f766e
  ('financial-circle',              '#A1790C', 'coins'),     -- was #4d7c0f
  ('cleaning',                      '#3389BA', 'broom'),     -- was #0e7490
  ('art',                           '#912946', 'brush'),     -- was #a21caf
  ('community-management',          '#126052', 'ring'),      -- was #1d4ed8
  ('incubator',                     '#535F00', 'egg'),       -- was #9f1239
  ('shop',                          '#6C6158', 'bag')        -- was #57534e
) as v(slug, color, icon)
where c.slug = v.slug;
