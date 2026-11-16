-- M18 Meetings — audio uploaded by members, transcribed by Fireflies, synthesized
-- notes shown in the portal. See web/src/modules/m18-meetings/README.md.

create table if not exists public.meeting_transcripts (
  id           uuid primary key default gen_random_uuid(),
  title        text not null,
  meeting_date timestamptz,
  attendees    text[] not null default '{}',
  audio_path   text,                                   -- object key in the meeting-audio bucket
  fireflies_id text unique,                            -- set on completion; also dedups
  status       text not null default 'processing',     -- processing | done | error
  summary      text,
  action_items jsonb not null default '[]'::jsonb,
  transcript   text,
  error        text,
  created_by   uuid references auth.users(id) on delete set null,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create index if not exists meeting_transcripts_created_at_idx
  on public.meeting_transcripts (created_at desc);

alter table public.meeting_transcripts enable row level security;

-- Any signed-in member can read the community's meeting notes.
drop policy if exists meeting_transcripts_select on public.meeting_transcripts;
create policy meeting_transcripts_select on public.meeting_transcripts
  for select to authenticated using (true);

-- A member can create their own upload row (the /api/meetings/upload route does this
-- with the service role, setting created_by itself; this policy also allows a direct
-- client insert if ever needed).
drop policy if exists meeting_transcripts_insert on public.meeting_transcripts;
create policy meeting_transcripts_insert on public.meeting_transcripts
  for insert to authenticated with check (created_by = auth.uid());

-- Updates (filling in the transcript on completion) and deletes happen only through
-- the service role in /api/fireflies-webhook, which bypasses RLS. No member-facing
-- update/delete policy on purpose.

create or replace function public.touch_meeting_transcripts_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

drop trigger if exists meeting_transcripts_touch on public.meeting_transcripts;
create trigger meeting_transcripts_touch before update on public.meeting_transcripts
  for each row execute function public.touch_meeting_transcripts_updated_at();

-- Private bucket for the raw audio people upload.
insert into storage.buckets (id, name, public)
  values ('meeting-audio', 'meeting-audio', false)
  on conflict (id) do nothing;

-- Members upload into their own folder: meeting-audio/<user-id>/<file>
drop policy if exists meeting_audio_insert on storage.objects;
create policy meeting_audio_insert on storage.objects
  for insert to authenticated
  with check (bucket_id = 'meeting-audio' and (storage.foldername(name))[1] = auth.uid()::text);

-- ...and can read back their own uploads (the server also signs them for Fireflies).
drop policy if exists meeting_audio_select on storage.objects;
create policy meeting_audio_select on storage.objects
  for select to authenticated
  using (bucket_id = 'meeting-audio' and (storage.foldername(name))[1] = auth.uid()::text);
