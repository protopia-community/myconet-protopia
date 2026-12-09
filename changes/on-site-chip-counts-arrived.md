---
bump: patch
title: On site counts the arrivals still to confirm
public: On People, the On site chip counts everyone here, with the arrivals not confirmed yet. Arrived? is the part still to confirm.
---
Sonia, 9 Dec, after Alex read "On site 4" on People while 10 were here: "we agreed they should be on site even if
not approved" (decision #157 puts Arrived? in the On site group). The On site chip on People now counts and shows
stays with status Arrived? as well as On site; the Arrived? chip still shows only the ones waiting for Confirm
arrival. `chipHas` in `m20-stays/admin/status-ui.ts`, used by `ContactsTable.tsx`. The dashboard's On site now
(`private.on_site_now`, by dates) is unchanged. No migration.
