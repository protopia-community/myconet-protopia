# 2026-11-29 — Link emails say whether they went out (PR #324, live in v4.163.0)

- The last P2 from the coordinator's final re-test of the account step (#317, live in v4.161.3): "Sent again" and
  "We sent a link" while the log said "Email not sent", and Admin's "Sent, not opened yet" for emails that never went
  out. One PR from main 1933b159 (v4.162.0).
- Checked on localhost against the live database (no email sender locally, so every send fails): a made-up
  example.com guest booking answered `emailed: false`; Send it again with the reference answered `sent: false`, and
  without it, with a wrong reference, or for an unknown email, `{ ok: true }` alike; `link_sent_at` stayed empty. The
  test stay was deleted afterwards. The success path (a real email) wasn't tried locally; it needs the live sender.
- Merged by the coordinator at head 71246f20 (merge 7af40ff3), live in v4.163.0 (77a7fd19). No migration, no new
  secret. Goes to core in round 5. Still to check on live: a real email answers `emailed: true` and sets `link_sent_at`.
