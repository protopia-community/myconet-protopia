---
bump: patch
title: No "send the link again" for guests already on site
public: Admin › People no longer asks you to send the private link again to someone who has already arrived, and the button now says why it shows ("Link not opened: send again").
---
Sonia: "send the link again for oscar? why, he was on site – these buttons are unclear". The stays rows flagged
`needs: 'link'` (sent 2+ days ago, not opened) for every open stage, `on_site` included, so a guest who arrived
without ever opening their link kept the reminder as their next action. It now stops at arrival
(`BEFORE_ARRIVAL` in `m20-stays/admin/contacts-server.ts`), and the label in `next-action.ts` reads
"Link not opened: send again". No migration.
