-- Protopia: what we are, in the words of the 17 Nov 2026 Actopia recording (02:16, "Protopia, a community
-- arts and activist community co living community in Costa Rica. In a regenerative farm"), as Sonia asked
-- (20 Nov): it is the line under the name on About and the opening of the "What we are" answer.
-- Each change replaces one exact phrase, so rerunning does nothing and later edits elsewhere are untouched.
-- Undo: swap old and new below.
do $do$
declare
  r record;
begin
  for r in select * from (values
    ('project_name',   'Protopia Community — a regenerative farm and co-living laboratory in La Cabanga, Costa Rica, between the Arenal and Tenorio volcanoes.',
                       'Protopia Community — an arts and activist co-living community in a regenerative farm'),
    ('community_type', 'We are a regenerative farm and co-living laboratory in the hills of La Cabanga, Costa Rica, between the Arenal and Tenorio volcanoes: an arts and activist co-living community in the jungle and a centre for living, working and gathering.',
                       'We are an arts and activist co-living community in a regenerative farm in the hills of La Cabanga, Costa Rica, between the Arenal and Tenorio volcanoes: a co-living laboratory in the jungle and a centre for living, working and gathering.')
  ) as t(k, old, new) loop
    update public.blueprints
       set answers = jsonb_set(answers, array[r.k], to_jsonb(replace(answers->>r.k, r.old, r.new))), updated_at = now()
     where is_community and position(r.old in answers->>r.k) > 0;
  end loop;
end
$do$;
