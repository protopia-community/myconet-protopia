---
bump: patch
title: Your stay keeps the portal's menu when you're signed in
public:
  - Signed in, your stay's page opens inside the portal, with its menu and top bar; the private link still opens on its own for anyone without an account.
  - The stay page's progress bar shows the finished steps again.
---
Sonia, 29 Nov, looking at her own stay: "the navbar disappears in this view". The booking wizard and the private link
opened in their own bare layout (StaysShell) for everyone, signed in or not. Now a signed-in person on `/stay/<token>`
gets the normal shell (AppShell), and the page sits in a column that fills the screen under the top bar, so Back and
Continue stay pinned to the bottom. `/book` and `/stay/lost` keep their own layout; so does a visitor without an
account. The phones' Stay with us / Your stay strip isn't repeated on the stay page itself.

Also: since the wizard's progress bar got step names (`span > i`), the private page's bars (bare `i`) never turned
dark. One CSS rule colours them again.

`core/components/shell/AppShell.tsx`, `app/stay/[token]/page.tsx`, `m20-stays/book/PrivateStay.tsx`,
`m20-stays/book.css`. Only with `"stays": { "requests": true }`; no migration. Decision #131.
