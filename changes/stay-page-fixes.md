---
bump: patch
title: A stay's page shows the new status after Confirm, and loads without a time-zone error
public:
  - After confirming or declining a stay, its page shows the new status straight away.
  - Times on a stay's page and in the log are shown in the community's time zone, the same everywhere.
---
From the planning session's live test as admin (PROTO-5656):
- **After Confirm the page didn't change** (still "Applied" and the Confirm form until a reload, although the confirm
  had worked and the email was logged). Confirm and Decline now load the page again (`StayPage › run`); other actions
  keep the quick refresh.
- **React error #418 on load** (hydration text mismatch): each log line's time was drawn with `toLocaleTimeString`
  without a time zone, so the server (a Worker, in UTC) and the browser (in Costa Rica) printed different hours (03:30
  against 21:30). Times are now drawn in the community's time zone on both: `NEXT_PUBLIC_COMMUNITY_TIME_ZONE`
  (generated from `timeZone` by `scripts/instance.mjs`), `m20-stays/lib/show.ts › when, dayAt`; used on the stay page
  (the log, link opened, says paid, checked, agreed, held until) and in People › Log.
