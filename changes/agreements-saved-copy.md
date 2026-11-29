---
bump: minor
title: Finish booking keeps a saved copy of the agreements, for when the second brain can't be read
public:
  - Finish booking always shows the Community Agreements and your stay agreement, even when they can't be read from the community's second brain for a while. You agree to the version you see.
---
Live, 28 Nov: the portal's GitHub token lost access to the second brain (GitHub said 404 for both notes), Finish booking
skipped the stay agreement step without a word, and the guest's agreement was saved as "draft". Sonia: "Yes, add the
fallback". Only with `"stays"` and `stays.agreements.note` / `.stayNote` set.
- **A saved copy** (`m20-stays/lib/agreement-copies.ts`, new table `stay_agreement_copies`, migration
  `20270116000000_stays_agreement_copies.sql`, RLS on with no policy, closed to anon and authenticated): every read that
  works saves the note's text, version and read time, only when the text changed (one row per path).
- **A read that fails uses it** (`lib/agreements.ts`): no token, GitHub 401/403/404, a network error or an 8-second
  timeout. Same parsing and version, so the guest sees the same steps and agrees to that version. GitHub's status is
  still logged, never the token. A fallback is kept 1 minute, so a fixed token shows quickly.
- **The team is told** once a day per note (`alerted_at`, claimed in one update so two guests send one email):
  "Booking can't read the Community Agreements from the second brain", why (GitHub said 404…), and the date of the
  copy guests see, to `teamEmails` (`lib/mail.ts › sendTeamNotice`, no stay to log it on: the Worker's log instead).
- **No copy yet**: as before (no stay agreement step, "draft"), logged as an error, and the team is still emailed.
- The copy fills itself on the first good read after the migration is applied: the token has to work once.
- Proven on a local Postgres: `supabase/tests/agreement-copies-boundary.sql` (10 checks).
