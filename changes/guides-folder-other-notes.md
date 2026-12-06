---
bump: patch
title: "Roles & guides: only guides show as guides; a circle's other notes fold into one row"
public: On a circle's Roles & guides tab, only the notes in its guides folder show as guides. The circle's other notes (plans, research, references) are in one folded row, Other notes, that opens when you click it.
---
Sonia, looking at the Vision / Strategy circle: "is this considered finished? i dont get it". The tab listed every note
in the circle's folder as a guide, so a circle with no roles or guides yet showed its vision, plans and replication
research as guides. Now a guide is a note in the circle's `guides/` folder (a topic is a folder inside it; an older
`sops/` folder counts too), and the portal saves a new guide there (`newGuidePath`). Every other note in the folder is
`other` (`CircleGuide.other`, `loadCircleExtras`) and shows in one folded row, "Other notes in the circle's folder · N"
(`v4-fold`), opening to the same list grouped by topic folder. The intro names both folders. Files:
`web/src/modules/m17-org/lib/circle-extras.ts`, `lib/guides.ts`, `CirclesV4.tsx`, the module README, `LEXICON.md`.
No migration. A community whose guides sit at the top of a circle's folder moves them into `guides/` to keep them
under Guides (the notes still open from Other notes until then).
