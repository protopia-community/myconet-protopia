---
bump: minor
title: "Stays: guests sign their agreements in the portal"
public:
  - Finish booking's "I agree" now asks for your full name and your signature, drawn with a finger or a mouse.
  - The team sees the signature and the name on the stay's page, next to the agreements' version and date.
---
Sonia: "add a signature box for contract agreements in the booking wizard so we have members sign in the portal".
On Finish booking's agreements screen (the stay agreement, or How we live here when there's no stay agreement), ticking
"I agree" opens a signature box (`book/SignatureBox.tsx`): the full name, filled from the booking and editable, and a
white pad to sign on (pointer events: finger, pen or mouse; a tap isn't a signature, Clear starts again). Continue
needs both. Once signed, the screen says "Signed by <name> on <date>"; Back shows that instead of asking again.
- `/api/stays/link/<token>/finish` `agree` takes `name` and `signature` (a PNG data URL, checked as a real PNG of at
  most 256 KB), keeps the PNG in the private `stay-signatures` bucket and saves `signed_name` and `signature_path` with
  `agreed_at` and `agreements_version`; the stay's log says "signed as <name>". A stay already agreed isn't signed
  again.
- Admin › the stay's page › Deal and payment shows the signature (signed link) and the name; stays agreed before this
  say "Agreed before signatures".
- **Migration `20270118000000_stay_signatures.sql`** (not applied): `stays.signed_name`, `stays.signature_path`, the
  private `stay-signatures` bucket (PNG, 256 KB) read by admins and the hospitality lead (`private.stays_host()`), and
  no write policy (only the server writes). **Apply it before deploying**: without it, "I agree" fails.
