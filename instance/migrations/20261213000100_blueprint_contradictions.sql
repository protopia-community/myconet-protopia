-- Protopia: Sonia settled the three contradictions the Blueprint merge turned up (20 Nov, instance/v4-review.md).
--   Dorms: 10 beds each (Alban's confirmed count), not "four bunk beds each".
--   Farm manager: Marcos. Jean Carlos Salas (Jianca) still leads us in the gardens, without the title.
--   The movement space is the Play House everywhere (Blueprint and the Map's place name).
-- Each change replaces one exact phrase, so rerunning does nothing and later edits elsewhere are untouched.
do $do$
declare
  r record;
begin
  for r in select * from (values
    ('planned_homes',      'two dorms with four bunk beds each', 'two dorms with 10 beds each'),
    ('local_partnerships', 'and locally grown farm manager Jean Carlos Salas (Jianca) leads us in the gardens', 'and Jean Carlos Salas (Jianca), who grew up locally, leads us in the gardens'),
    ('commons',            'We share the Movement House for movement', 'We share the Play House, our 150 m² open-air octagonal platform, for movement'),
    ('amenities',          'The 150 m² open-air Play House, an octagonal platform, hosts', 'The Play House, our 150 m² open-air octagonal platform, hosts'),
    ('events_external',    'the open octagonal platform hosts', 'the Play House, our open-air octagonal platform, hosts')
  ) as t(k, old, new) loop
    update public.blueprints
       set answers = jsonb_set(answers, array[r.k], to_jsonb(replace(answers->>r.k, r.old, r.new))), updated_at = now()
     where is_community and position(r.old in answers->>r.k) > 0;
  end loop;
end
$do$;

update public.places set name = 'Play House' where name = 'Movement house (Play House)';
