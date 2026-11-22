# Design decisions

One line per decision: what, who, when, why. **Read this before changing any screen.** If your change goes
against an entry, add a new entry that replaces it (mark the old one *Replaced by #n*); never change it
silently. Newest at the bottom. The rules themselves are in `DESIGN-SYSTEM.md`; words in `LEXICON.md`.

| # | Date | Who | Decision | Why |
|---|---|---|---|---|
| 1 | 2026-11-18 | Oscar | Minimal and modern, like Apple: calm, plenty of space, one clear action | "lets keep with the styling of everything minimal modern like apple" |
| 2 | 2026-11-18 | Sonia | One word per idea everywhere (`LEXICON.md`); change the lexicon first, then screens | People and agents read the second brain outside the portal too |
| 3 | 2026-11-19 | Sonia | v4 look: one next step per screen in soft green; black main buttons; colour shows status, never a module | Screens were loud and every module had its own colour |
| 4 | 2026-11-19 | Sonia | v4 menu: You · Community · Working together · Admin (`core/lib/nav.ts`) | Group by what people do, not by module number |
| 5 | 2026-11-19 | Oscar | The board keeps its Paused column, after Done, for tasks with subtasks | Paused work shouldn't look like To do |
| 6 | 2026-11-20 | Sonia | Teams are subcircles; projects are parked: work is tasks with subtasks | Fewer layers than the community uses |
| 7 | 2026-11-20 | Sonia | Three visual layers: ink line icons · circle seals (the only coloured marks) · status pills. No emoji | Each look must mean one thing |
| 8 | 2026-11-21 | Oscar | One list of everything to decide in Operations (v4.114.0): drafts and suggestions, Approve / Decline, ideas for later | Leads decide in one place |
| 9 | 2026-11-22 | Sonia | Design review layer (`designReview`), Protopia first, others later | Try it on one community before every community |
| 10 | 2026-11-22 | Sonia | One title per screen: the heading stays; the phone top bar shows the name only after it scrolls away | The name showed twice on phones |
| 11 | 2026-11-22 | Sonia | The profile completion bar leaves the top bar and becomes the next step when it matters | A bar on every page for one task is noise |
| 12 | 2026-11-22 | Sonia | Explain with the interface more than words; words clear and short | Long explanations weren't read |
| 13 | 2026-11-22 | Sonia | Same kind of text, same font and size: six sizes, five roles | 32 sizes in use made screens feel uneven |
| 14 | 2026-11-22 | Sonia | Four pill families told apart by shape; status colours mean task status only | Pills weren't distinct: the same pastels meant five things |
| 15 | 2026-11-22 | Sonia | Operations: Oscar's information and flows stay; only the look and simplification change | Oscar is working on it |
| 16 | 2026-11-22 | Sonia (review) | The phone Menu tab keeps the name Menu; the bold label shows you're inside it (replaces orientation review O9's "Menu shows the page you're on") | The top bar and heading already say where you are; a tab that renames itself loses the way back |
| 17 | 2026-11-22 | Sonia (review) | Governance: tabs Voting · Decided; decided = approved or voting time over. State and checks are Results (green passed, red objected / didn't pass, outline waiting) plus a 4-dot mark; the AI check is green at 80%+ fit, red under 50% | Approved proposals sat under "Open", and pastels read as task status |
