# 2026-11-28 — Stay emails reach the inbox again (PR open, not merged)

- Why: the coordinator's whole-journey test. "Confirmed: Female dorm bed, 15–31 Dec. Finish booking by 1 Dec ·
  PROTO-3910", sent 22:09 UTC from protopiaregenhood@gmail.com over SMTP, landed in Gmail's Spam; the old-layout
  emails to the same mailbox reached the inbox.
- Cause (by elimination; the headers come from the same `smtp.ts` for both): the new layout's hidden preview line
  padded with invisible characters, two remote images from Supabase storage, and a second link to workers.dev.
- Fix: `m20-stays/lib/email-layout.ts` leaves all three out. Not yet checked with a real send: a test send needs
  Sonia's OK (the Gmail app password is in Bitwarden).
- Open: deploy after merge (Sonia / coordinator). Later: serve the logo and place photos from the portal's own
  address to bring them back; sending from the community's own domain with DKIM would help more than any content
  change.
