# 2026-12-11 — The account emails speak Protopia (Supabase Auth templates)

- **Why:** Sonia, 11 Dec: "Yes, reword them". Confirm your email, reset password, sign-in link, invite and change email
  were Supabase's plain defaults ("Confirm your email address", no Protopia name, no look).
- **What:** new subjects ("Confirm your email for the Protopia Portal", "Choose a new password for the Protopia
  Portal", …) and bodies in the booking emails' look: logo, a headline with their first name when Sign up gave one,
  one button, what happens next, and "Questions? Just reply to this email: it reaches the team". Source and how to
  redo it: `instance/auth-emails/`.
- **Applied** with the Management API (Sonia's OK in chat), `PATCH /v1/projects/shekagkenahesvjdktqc/config/auth`;
  read back the same. The old ones were Supabase's defaults, kept only in this session's backup.
- **Unchanged:** the reauthentication code email, and Supabase's security notices (off). Sender: protopiaregenhood@gmail.com as "Protopia".
- **Not yet seen in an inbox:** the next sign-up or "Forgot password?" shows it.
