-- Direct-Fireflies meetings (routed in by the divider) vs app uploads, plus the
-- circle a meeting belongs to. Direct recordings arrive without a chosen circle,
-- so they are flagged needs_review for a human to set the circle / edit later.

alter table public.meeting_transcripts
  add column if not exists source       text    not null default 'app_upload', -- app_upload | fireflies_direct
  add column if not exists needs_review boolean not null default false,
  add column if not exists circle       text;                                   -- circle slug, nullable
