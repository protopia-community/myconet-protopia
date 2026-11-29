# 2026-11-29 — Sonia's second test account deleted, for a whole-journey test (for Sonia)

Data only, by hand in the database (Supabase Management API). No code, no migration, no deploy.

- Sonia asked to reset her second account (the regentribe address, role Joining, no stays) so she can go through the
  whole stay journey as a brand-new visitor: `/book` → request → Confirm → Finish booking → payment checked.
- Before deleting: the meeting task **"Review the laundry service process"** (a deliverable and its meeting action link)
  was assigned to that account by name; moved to Sonia's main account.
- Then the account was deleted; its join application, 12 value signatures, bio and one request went with it (cascade).
  Checked afterwards: no account, profile or stay left for that address.
- For the test: `stays.wise.details` is still empty, so an admin pastes a Wise payment link on the stay (stay page,
  Deal and payment) before the guest reaches payment; `meetLink` is empty too.
