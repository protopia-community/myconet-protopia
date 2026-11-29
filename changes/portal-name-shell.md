---
bump: patch
title: The top bar knows you from the first moment
public:
  - The top bar shows your name and photo straight away, instead of "Member" or "Sign in" for a second while the page loads.
---
The top bar read who you are only in the browser, so for one to three seconds a signed-in person saw "? Member" on a
computer and "Sign in" on a phone (Sonia's CRM QA, 29 Nov). `layout.tsx` already knows (`menu.me`, `isLoggedIn`);
`AppShell` now passes them to `AppTopBar` as the first values, and the browser's own check takes over when it answers.

The portal's name in the menu and footer ("<community> Portal") came with v4.158.1 (#194), so this change no longer
touches it.

`core/components/shell/{AppShell,AppTopBar}.tsx`. No migration.
