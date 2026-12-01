---
bump: minor
title: Joining asks who sees you, then you confirm
public:
  - Joining now has a Who sees you screen before You're in: pick Shared or Private, then Confirm and join.
  - You're in says back what you chose, with a Change link, instead of a switch that saved as soon as you touched it.
---
Sonia (29 Nov), on You're in: "this is confusing - no button to firmly confirm my selection first?" The switch
"Show me to other members" sat on the celebration screen, already on, and saved on every tap. Joining at once
(`m05-join/JoinNow.tsx`) now has a seventh screen, `share`, between A bit more about you and You're in: two options
(Shared / Private, words in `core/lib/who-sees.ts`: `SHOWN`, `PRIVATE`), shared picked by default where Stays or the
eyes are on (#126), and **Confirm and join**, which writes `show_to_members` and then calls `join_now()`. Skip for
now on A bit more about you goes to it too. You're in shows the choice and Change (Edit profile). Decision #148
adds to #107 and #126. No migration.
