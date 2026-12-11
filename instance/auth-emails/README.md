# Protopia's account emails

The emails Supabase Auth sends (confirm your email, reset password, sign-in link, invite, change email), in Protopia's
own words and the same look as the booking's emails. Sonia, 11 Dec: "Yes, reword them" (they were Supabase's plain
defaults, and their subjects didn't say Protopia).

- `build.ts`: the words, rendered with the booking's email layout (`web/src/modules/m20-stays/lib/email-layout.ts`).
  How to run it is at its top. It writes `<kind>.html` and `subjects.json` here.
- `<kind>.html`: what Supabase stores. Supabase fills in `{{ .ConfirmationURL }}`, `{{ .NewEmail }}` and
  `{{ .Data.first_name }}` (the name from Sign up; left out when there's none) when it sends one.

**Applying a change.** Supabase keeps these in its Auth settings, not in a migration. After rendering, send them with
the Management API (Bitwarden "Protopia — Supabase access token (PAT)"): `PATCH
https://api.supabase.com/v1/projects/shekagkenahesvjdktqc/config/auth` with `mailer_subjects_<kind>` from
`subjects.json` and `mailer_templates_<kind>_content` from `<kind>.html`, then read them back with a `GET`. Add an
entry to `instance/log/`.

The reauthentication code email (`{{ .Token }}`) and Supabase's security notices (password or email changed: off)
keep Supabase's defaults.
