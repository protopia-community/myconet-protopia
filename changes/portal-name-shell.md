---
bump: patch
title: The portal says its own name, and the top bar knows you from the first moment
public:
  - The menu, the top bar, the footer and the sign-in page say "<community> Portal" once joining is instant, instead of "on MyCoNet".
  - The top bar shows your name and photo straight away, instead of "Member" or "Sign in" for a second while the page loads.
---
Sonia's rule for Protopia is "Protopia Portal", never MyCoNet, on anything a member reads; the page title and the stay
emails already said it, but the menu ("Protopia on MyCoNet"), the footer ("Protopia · MyCoNet"), the old top bar, the
sign-in and new-password pages and the landing footnote still printed MyCoNet. `PORTAL_NAME` (`core/lib/instance.ts`)
is "<community> Portal" when `joinAtOnce` is on (the switch that already named the title) and null otherwise, so other
communities keep "on MyCoNet" until they turn it on.

The top bar read who you are only in the browser, so for one to three seconds a signed-in person saw "? Member" on a
computer and "Sign in" on a phone. `layout.tsx` already knows (`menu.me`, `isLoggedIn`); `AppShell` now passes them to
`AppTopBar` as the first values, and the browser's own check takes over when it answers.

`core/lib/instance.ts`, `core/components/shell/{AppShell,AppTopBar,AppFooter,MenuV4}.tsx`, `app/layout.tsx`,
`app/auth/{login,reset-password}/page.tsx`, `app/LandingClient.tsx`. No migration.
