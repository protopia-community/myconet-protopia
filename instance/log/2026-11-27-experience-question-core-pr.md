# 2026-11-27 — Core PR: joining asks "What are the areas you have experience with?" (not shipped yet)
- Sonia: "\"happy to share any?\" not clear what this means, seems like too much"; "\"what are the areas you have experience with?\" replaces what you're good at". Decision #104.
- Core PR regen-Tribe/myconet#182 (branch `protopia-experience-question`): the skills screen in Start joining has the new title and no "Happy to share any?" row; picks are saved as skills only, offers are added in Edit profile (which asks the same question and keeps its share row). No migration, no secrets.
- Lint and type check pass; not previewed on a phone. Waiting on Sonia's yes to ship (`cd web && npm run ship -- 182`; GitHub Actions billing on protopia-community may still need the manual update PR).
