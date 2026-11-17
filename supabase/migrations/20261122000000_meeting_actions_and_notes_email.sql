-- Meetings: action items → Operations board, and the notes email (Protopia first; core later).
-- 1. Which action item became which task, so an item can't be added twice. One row per item
--    (meeting + its position in action_items). Deleting the task frees the item again.
-- 2. When the notes were emailed, and the attendee emails Fireflies gives for online meetings.
-- Writes go through the server routes (service role) after their role checks.

create table if not exists public.meeting_action_links (
  meeting_id uuid not null references public.meeting_transcripts(id) on delete cascade,
  item_index integer not null check (item_index >= 0),
  item_text text not null,
  deliverable_id uuid references public.deliverables(id) on delete cascade,
  added_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  primary key (meeting_id, item_index)
);
create index if not exists meeting_action_links_deliverable_idx on public.meeting_action_links (deliverable_id);
alter table public.meeting_action_links enable row level security;

-- Reading: the same people who can read meetings (joining members and above)
drop policy if exists meeting_action_links_select on public.meeting_action_links;
create policy meeting_action_links_select on public.meeting_action_links for select to authenticated
  using (coalesce((select private.my_role()) in ('joining', 'member', 'circle_lead', 'project_lead', 'advisor', 'admin'), false));

alter table public.meeting_transcripts
  add column if not exists notes_emailed_at timestamptz,
  add column if not exists notes_email_count integer,
  add column if not exists notes_email_error text;

-- Attendee emails (online meetings only; may include outside guests): server only.
-- RLS on and no policies, so only the service role reads or writes them.
create table if not exists public.meeting_attendee_emails (
  meeting_id uuid primary key references public.meeting_transcripts(id) on delete cascade,
  emails text[] not null default '{}',
  created_at timestamptz not null default now()
);
alter table public.meeting_attendee_emails enable row level security;
revoke all on public.meeting_attendee_emails from anon, authenticated;
