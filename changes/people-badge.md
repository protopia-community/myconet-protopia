---
bump: patch
title: A count of stay requests beside People
public: Admins and the hospitality lead see how many stay requests are waiting for an answer beside People in the menu, and My dashboard's next step points there.
---
Sonia: "where would Alban see the new applications in the left nav bar?" … "Yes, add it". With Stays on, the menu's
People item shows the stay requests nobody has answered yet (stage Applied, the top of People's "Applications to
review" strip), for admins and the hospitality lead only; the slim rail shows a dot and the phone menu the same
count. The admins' next step says "N stay requests" and opens People. One query on the viewer's own client
(`web/src/modules/m20-stays/lib/review-count.ts`), used by `web/src/core/lib/menu-server.ts` (`counts.people`) and
`web/src/core/components/shell/MenuV4.tsx`. No migration.
