# 2026-11-28 — Booking: a photo of you (PR open, not merged)
- Sonia: "also on the same slide add an option to add a photo". Optional on Tell us about yourself; private with the
  stay (the team reads by signed link), or the profile photo when signed in / once they make their account.
- **To apply at go-live:** core migration `20270114000000_stay_photos.sql` (private bucket `stay-photos`, column
  `stay_people.photo_path`). Without it the code runs and shows no photos; a request with a photo is still saved,
  without the photo.
- Policy proven locally: `supabase/tests/run.sh stay-photos-boundary.sql`, 16 of 16.
- Stacked on the step 1 PR (both change `BookFlow.tsx`): merge that one first. Waiting on: Sonia to look.
