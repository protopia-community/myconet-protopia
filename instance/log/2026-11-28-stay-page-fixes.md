# 2026-11-28 — Stay page: refresh after Confirm, and the #418 hydration error (PR #246, live)
- From the planning session's live test (as admin, PROTO-5656): the page kept "Applied" and the Confirm form after a
  working Confirm; and React error #418 on load.
- Cause of #418: log times drawn without a time zone (UTC on the Worker, Costa Rica in the browser: 03:30 against
  21:30). Now drawn in the community's time zone on both (`NEXT_PUBLIC_COMMUNITY_TIME_ZONE`, new, generated from
  `timeZone`; no secret). Confirm and Decline reload the page. Not tried on the live stay (that would confirm it again).
- Live (planning session): merged as 8bdd7e3b, deployed with protopia-deploy (Worker 51d9ffee). PROTO-5656 reloaded live: no
  console errors (no #418). Confirm refresh not re-tried live (it would confirm again).
