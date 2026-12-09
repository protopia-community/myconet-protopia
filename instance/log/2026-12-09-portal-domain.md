# 2026-12-09 — The portal's address is portal.protopia.community

- **Why:** Sonia signed up a test account (sonia@sponicgardens.com) on portal.protopia.community. Supabase allowed only
  the workers.dev address, so the confirm link sent her back to workers.dev, where she was already signed in as her
  own account. The new account's onboarding (photo, what you're up to, about you, who sees you) never opened.
- **Supabase › Auth URL configuration** (Management API, with Sonia's OK): Site URL is now
  `https://portal.protopia.community`; the redirect list has `https://portal.protopia.community/**` and still
  `https://myconet-protopia.protopiaregenhood.workers.dev/**`, so links in emails already sent keep working.
- **`instance/config.jsonc` › appUrl** is now `https://portal.protopia.community`: emails, meeting notes, the
  second brain's portal links and page previews use it from this deploy on.
- **Core PR regen-Tribe/myconet#260:** pages on workers.dev redirect (308) to the same page on appUrl; `/api` stays,
  for webhooks (Fireflies) still set to the old address.
- Open: point Fireflies' webhook at portal.protopia.community when convenient. Drop the workers.dev entry from
  Supabase's redirect list after a few weeks.
