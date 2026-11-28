---
bump: minor
title: Finish booking shows the whole agreements, read from the second brain
public:
  - Before paying for a stay, guests read the Community Agreements and their own stay agreement, filled in with their room, dates, hours and money, and agree to both at once.
  - The texts come from the community's second brain, so an edit there shows up on the next booking.
---
Sonia, 28 Nov: "we should display the whole thing to read among the contract". Finish booking (M20, behind
`"stays"`) keeps seven steps: **Your stay** (the stay agreement's summary filled in, or "Changes wanted"; replaces Your
room and Your hours), **How we live here** (the values as cards, then the Community Agreements, each section folded
to its title, Open all) and **Your stay agreement** (its terms, then one "I agree" for both). The stay keeps both
versions (`agreements_version`, e.g. `community 0.5 · stay 0.2`) and the log says so.

`lib/agreements.ts` reads the two notes from `knowledge.repo` (paths in `stays.agreements.note` and `.stayNote`, kept 5
minutes), drops the team's part (after the first `---` line) and the review marks (`(approved)`, `*(new)*`, To fill and
To decide lines, italic notes), and fills the `{{placeholders}}` from the stay; empty table rows and `{{#if}}` blocks are
left out. `stays.food` (`perDay`, `fromHours`) adds the food line for people who don't pay for accommodation. Without
the notes it falls back to the values and `agreements.url`, as before. New route action `stay`; `room` and `hours` stay
for links already open. The deposit note now says the rest is due when you arrive. No migration.
