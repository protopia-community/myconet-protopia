# M18 · Meetings

Members upload a meeting recording; it's transcribed and summarized by Fireflies
(using one shared Fireflies account — members need no seat of their own); the
synthesized note shows up in the portal.

## Flow

1. `/meetings/upload` (`UploadClient`) — member picks a title, optional attendees,
   and an audio file. The browser uploads the file to the private `meeting-audio`
   Supabase Storage bucket (`<user-id>/<ts>-<name>`), then POSTs the path to the API.
2. `POST /api/meetings/upload` — inserts a `meeting_transcripts` row (`processing`),
   signs the audio object, and calls Fireflies `uploadAudio` with this row's id as
   `client_reference_id` and our webhook as the per-upload `webhook`.
3. Fireflies transcribes, then calls `POST /api/fireflies-webhook?key=…` with
   `{ meetingId, clientReferenceId }`. The route fetches the transcript and fills in
   the row (`summary`, `action_items`, `transcript`, `status = done`).
4. `/meetings` (`MeetingsClient`) lists notes; `/meetings/[id]`
   (`MeetingDetailClient`) shows the summary, action items, and full transcript.

No project classifier is involved — everything uploaded here is this community's.

## Files

- `types.ts`, `lib/fireflies.ts` (server-only Fireflies calls)
- `UploadClient.tsx`, `MeetingsClient.tsx`, `MeetingDetailClient.tsx`
- routes: `app/meetings/{page,upload/page,[id]/page}.tsx`,
  `app/api/meetings/upload/route.ts`, `app/api/fireflies-webhook/route.ts`
- table + bucket: `supabase/migrations/20261116120000_meeting_transcripts.sql`
- service-role client: `core/lib/supabase/service.ts`

## Setup (one-time, needs Protopia Supabase + Cloudflare)

1. **Apply the migration** to the Protopia Supabase project (`shekagkenahesvjdktqc`):
   paste the migration SQL into the Supabase SQL editor, or `supabase db push` once
   the CLI is linked. Creates the `meeting_transcripts` table + `meeting-audio` bucket + RLS.
2. **Set Worker secrets** (`cd web`):
   ```bash
   wrangler secret put FIREFLIES_API_KEY         # Sonia's Fireflies account key
   wrangler secret put SUPABASE_SERVICE_ROLE_KEY # Protopia Supabase → Settings → API
   wrangler secret put FIREFLIES_WEBHOOK_SECRET  # any random string
   ```
   Local dev: put the same three in `web/.dev.vars` (gitignored).
3. **Deploy:** `cd web && npm run deploy:cf`.

The webhook must be reachable on the public internet, so this only works once
deployed (`NEXT_PUBLIC_APP_URL` is the base for the webhook URL). Fireflies can't
call back to localhost.
