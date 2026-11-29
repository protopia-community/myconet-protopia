# 2026-11-29 — Your account fixes on the stay page (PR open)

- Three bugs from the coordinator's re-test of #306 (live in v4.160.0), fixed in one PR from main b4bfb2c9:
  first opening said "Choose a password" after Create account (Next.js memoized the service client's repeated
  reads; also one first opening only, a later one waits); Admin's Account said "Placeholder profile" (now
  `approved = true` when the account is theirs); Join the portal next to "Your account is ready" (now Sign in);
  "Sent again" when the limits sent nothing (now says so).
- Checked on localhost against the live database with made-up example.com bookings (PROTO-1333, -6571, -4554,
  -1283, -6259, -7096, -3950): single and simultaneous first openings, the account confirmed and approved, one log
  line each, the fourth lost-link request `limited`. No email went out (no sender locally). All seven stays and
  their accounts deleted afterwards; the rate-limit rows (hashed) stay and expire by themselves.
- Not yet merged or deployed: the coordinator merges and deploys it. No migration, no new secret.
