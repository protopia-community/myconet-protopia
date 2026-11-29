---
bump: patch
title: Your sharing choice carries over, step names on a desktop, and smaller booking fixes
public:
  - "Show me to other members" from booking a stay now carries over to your account, and joining the portal starts with it on, as booking does.
  - On a computer, the booking steps show their names above the screen, and you can tap back to one you've done.
  - After you cancel a stay, its page no longer still asks whether to cancel.
---
The coordinator's audit of Sonia's requests (28 Nov), four gaps. Decision #125. No migration.
- **Who sees you carries over.** The booker's choice on the booking's Who sees you screen (`answers.show_profile`) becomes
  their `user_profiles.show_to_members` when they make their account from the private link
  (`app/api/stays/link/[token]/account/route.ts`). **Joining at once** turns it on when the person joins
  (`m05-join/JoinNow.tsx › finish`), so You're in shows it shared and its switch turns it off; written only at that
  moment, so a later choice is never undone. The column's default stays false: an account that signs up and leaves
  before joining isn't listed without having seen the choice. Next to the switch, **Choose what's shared** opens Edit
  profile (where each section has its eye with `sectionVisibility`); the booking's screen says it's there once they
  have an account. `core/lib/who-sees.ts` (`CHOOSE_SHARED`).
- **WhatsApp everywhere.** Admin › Add a stay uses the booking's `PhoneField` (country code with flags, then the
  number, the same stored +number) and a "No WhatsApp" box (`answers.no_whatsapp`). The field's styles moved to
  `m20-stays/book/phone-field.css` so the admin page gets them without the wizard's.
- **Step names on a desktop.** From 1024px the wizard's progress bar shows each step's short name under its segment
  (Place · Dates · Who's coming · Time · … · Check and send); the current one is bold, the ones done are buttons back to
  them. Phones keep the segments only. `m20-stays/book/BookFlow.tsx`, `book.css`.
- **Cancelled means cancelled.** The private page's "Cancel your stay? Yes, cancel / Keep it" no longer stays under the
  cancelled card once the page refreshes (seen live on a test stay). `m20-stays/book/StayStatus.tsx`.
