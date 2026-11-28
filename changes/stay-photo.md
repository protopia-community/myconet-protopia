---
bump: minor
title: Booking a stay can add a photo of you
public:
  - On "Tell us about yourself" you can add a photo of you (optional). Without an account only the team sees it; it becomes your profile photo when you make your account.
---
Sonia, 28 Nov: "also on the same slide add an option to add a photo". Only with `"stays": { "requests": true }`.
**Migration** `20270114000100_stay_photos.sql` (to apply at go-live): a private `stay-photos` bucket (2 MB, JPEG or
WebP; the team reads by signed link: `private.stays_host()`, as for payment screenshots; no write policy, only the
server writes) and `stay_people.photo_path`. Proven on a local Postgres: `supabase/tests/stay-photos-boundary.sql`
(16 checks: admins and the hospitality lead read; the kitchen lead, members, explorers and visitors don't; nobody
uploads or deletes from a browser).
- **The control** (`m20-stays/book/PhotoPick.tsx`, on step 7, new requests only): a round preview, Add a photo /
  Change / Remove; on a phone the picker offers the camera or the library (`accept="image/*"`). The browser squares and
  shrinks it to 800px JPEG first. One line says who sees it: the team; members on site with the name when the profile
  is shared on the next screen ("the photo goes with the name", #243).
- **Saved by the server** (`/api/stays/request`, `m20-stays/lib/photo.ts`): checked again (JPEG or WebP, 1.5 MB at most,
  and the file's own first bytes). No account: kept with the stay, `stay-photos/<stay>/<booker>.jpg`. Signed in: their
  profile photo (the avatars bucket, as Edit profile does); the step shows the one they have and lets them replace it.
  A photo that can't be kept never stops the request.
- **Making the account later** (`/api/stays/link/[token]/account`): the booking's photo becomes their profile photo when
  they have none.
- **The team sees it** (signed links, an hour; `admin-server.ts › photoLinks`): on the stay page (About them), as the
  avatar in Contacts, the review strip and the People side panel. Read on its own, so People and the stay page keep
  working before the migration is applied (no photos until then).
