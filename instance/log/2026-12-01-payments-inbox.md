# 2026-12-01: the Wise payments reader runs on protopiaregenhood@gmail.com (decision, not set up yet)

- Sonia: Alban should pass all payment emails to an inbox an agent can scan; he receives them on protopiacr@gmail.com.
  Asked which inbox: "protopiaregenhood". So no separate payments Gmail (the reader's README suggests one): the
  script runs on the team inbox, protopiaregenhood@gmail.com, and reads only Wise's emails (its `QUERY`). It does get
  Google's permission to read that whole mailbox.
- Alban's part: in protopiacr@gmail.com, add protopiaregenhood@gmail.com as a forwarding address (confirmed from
  protopiaregenhood), keep "Disable forwarding" selected, and a filter
  `from:(wise.com) subject:(received OR "sent you")` → Forward it to protopiaregenhood@gmail.com. Message drafted for
  Sonia to send; not sent by an agent.
- Checked: the table `stay_incoming_payments` exists on Protopia's database (the migration is applied).
- Still to do (README beside `web/src/modules/m20-stays/payments-reader/wise-reader.gs`, steps 3–7): one real Wise
  email in protopiaregenhood, `STAYS_PAYMENTS_SECRET` (Bitwarden + `wrangler secret put`), the script on
  script.google.com signed in as protopiaregenhood, `testParse`, `installTrigger`. Waiting on Alban's filter, then Sonia
  (Bitwarden unlock, Google sign-in).
