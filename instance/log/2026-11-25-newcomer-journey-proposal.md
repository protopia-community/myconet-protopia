# 2026-11-25 — Proposal: the whole journey of coming to Protopia, three ways in (Claude, for Sonia; nothing built)
- Design only, no code, no deploy, no live data. Page for Sonia: https://claude.ai/artifact/6bN4dJ5n7iZBDN2CgsFSsz (private until shared).
- Read Protopia's four website forms live (protopia.community/guestvisit, /liveandwork, /volunteer, /apprentice-program; Wix,
  rendered in a browser) and MyCoNet's Start joining, Edit profile and booking form (v4.141.0). 27 questions after merging
  duplicates: 15 profile, 5 both or unclear (work, health, the values promise, why Protopia, ideas), 7 booking. Dietary needs on
  the profile (Sonia's rule); a booking shows profile facts to check ("Still right?"), never asks them again.
- Proposed flows: Way 1 website form first with MyCoNet prefilled; Way 2 apply in MyCoNet (kind of stay, About you, Your stay,
  For Protopia, one steward card, Accept and book); Way 3 found on MyCoNet first (follow, then Plan a stay with only stay questions).
- Page v2, on Sonia's rule (25 Nov, relayed): joining online happens at once with no steward (joining member, the extended
  community); a steward accepts the stay, and an accepted stay makes them a member. Today's code still has a steward accept
  the application (Admin › Applications), which is what opens joining-member access (#71); the page lists what changes.
- Build order proposed: join at once → new profile fields → stay requests → steward card → Way 2 → Way 3 extras → Way 1 prefill
  only if the website forms stay.
- **Open, waiting on Sonia:** 14 decisions listed at the end of the page (stays needing a steward for whom, what joining now
  opens at once (#71, #73, #74), member without a stay, guest visits' length, food visibility, health question, phone,
  video call step, prices/payment, Wix link or hand entry, "habits").
- Not read: the Host an Event form (for event hosts). Core PR regen-Tribe/myconet#169 not touched.
