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
- Later the same day, Sonia: ask Alban for every way guests pay (PayPal, Revolut…); his PayPal and Revolut mix
  personal payments, which is fine if only names and references matching a booking count. Proposed, **not built**:
  tag each payment by provider; money from PayPal or Revolut that matches no stay isn't kept in the portal (Wise
  unchanged). Revolut may send no money-in email at all. Sonia: "we should review first - do not build without
  confirmation from alban". On hold until Alban answers which ways guests pay and confirms the forwarding.
