# 2026-12-04 — Stays' go-live settings (for Sonia)

Config only (`instance/config.jsonc`). **Deployed** 4 Dec (Sonia: "Yes, deploy") with `protopia-deploy` from main
`e5cf4618`, Worker version `4f6f9e48`; live checked: `/api/version` answers e5cf4618 and the review link is in the live
bundle. No migration, no new secret.

- **`stays.reviewUrl`**: Protopia Community's Google Maps listing (Sonia, 4 Dec: "there is a google location"), as its
  "write a review" link (`search.google.com/local/writereview?placeid=…`; the place id was checked: it opens Protopia
  Community, Cabanga). The menu's next step now asks guests for a review in the two weeks after their stay.
- **`stays.agreements`**: nothing to fill. Finish booking reads both notes live from the second brain and keeps each
  note's front-matter `version`; `version` / `url` are only a fallback when the notes can't be read. The stay agreement
  is **v0.3** since protopia-second-brain#1 was merged today (Sonia: "Yes, merge it"): balance before arrival, prices
  before 13% VAT with the total including it, USD 150 off a month for every full 5 hours under 20.
- **`stays.wise.details`**: left empty on purpose. Pay with Wise opens Alban's Wisetag with the amount filled in
  (`stays.wise.payMe`, #333), and this repo is public, so account numbers stay out of it.
- **`stays.meetLink`**: left empty (Sonia, 4 Dec: "Leave empty for now"). It's only the team's "Copy the Meet link"
  button; waiting on Alban's booking page.
