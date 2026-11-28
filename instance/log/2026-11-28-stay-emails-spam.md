# 2026-11-28 — Stay emails reach the inbox again (PR open, not merged)

- Why: the coordinator's whole-journey test. "Confirmed: Female dorm bed, 15–31 Dec. Finish booking by 1 Dec ·
  PROTO-3910", sent 22:09 UTC from protopiaregenhood@gmail.com over SMTP, landed in Gmail's Spam; the old-layout
  emails to the same mailbox reached the inbox.
- Cause (by elimination; the headers come from the same `smtp.ts` for both): the new layout's hidden preview line
  padded with invisible characters, two remote images from Supabase storage, and a second link to workers.dev.
- Fix: `m20-stays/lib/email-layout.ts` leaves all three out. Test send with Sonia's OK (23:30 UTC, made-up guest,
  to her own Gmail, with the portal's `smtp.ts` under Node): landed in the **Inbox**, in the same mailbox where
  PROTO-3910 is in Spam. One send: a good sign, not proof.
- Open: deploy after merge (Sonia / coordinator). Later: serve the logo and place photos from the portal's own
  address to bring them back; sending from the community's own domain with DKIM would help more than any content
  change.
