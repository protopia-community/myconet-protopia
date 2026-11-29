# 2026-11-29 — #268, #269, #270 live; whole-journey test finished; second-brain token lost (coordinator, for Sonia)

- Sonia: "Yes, ship and test". The three were merged together onto main, then the newest main (the GitHub-orgs log) was
  merged in (f79451c4). The only conflicts were in `instance/LOCAL-CHANGES.md`, and all entries were kept. Lint (0 errors)
  and `tsc` passed. Pushed to main, GitHub marked all three merged, and one deploy via `protopia-deploy` went out
  (Worker version 78ff4ac9). No migrations, no new secrets. The deploy shows the var `STAYS_TEAM_EMAIL` = the shared inbox.
  - #268: the team's stay page on a phone (Log without a scroll box, values clear of the assistant button, Stayed before as a row).
  - #269: Finish booking on a phone (values in one column; the WhatsApp picker and "I don't have WhatsApp" in Check your answers).
  - #270: every stay team email goes only to `stays.teamEmail` (the shared Protopia Gmail).
- The rest of the whole-journey test on test stay PROTO-3910, with `wrangler tail`:
  - Finish booking → I agree → I paid ($447 deposit) → the team's Checked → the guest page says "You're coming" with $446 to pay.
    Every call returned 200 with no exceptions.
  - The guest emails "Almost booked" and "You're coming!" reached Sonia's Gmail **Inbox** (#264 works with a real send).
    The team email "says they paid" was logged as sent and did **not** reach Sonia's own inbox (#270 works).
  - Then cancelled on the private link: the stay is `not_coming`, the hold is cleared and the calendar booking is cancelled,
    so Female dorm bed 3 (15–31 Dec) is free again. The cancel emails went to the guest and to the shared inbox.
- Found:
  - **The agreements aren't read any more.** GitHub answers 404 for both agreement files in `protopia-second-brain`
    (they exist; Sonia's own login reads them). The org's Fine-grained tokens page now lists **no tokens at all**, so
    `SECOND_BRAIN_GITHUB_TOKEN` lost access when Oscar was removed from the org (23:22 UTC); it was most likely his token,
    and it isn't in Sonia's Bitwarden. Result: Finish booking skips the stay agreement step and records the agreement
    as "draft". The meeting pipeline (notes into the second brain) uses the same token, so it fails too.
    Fix: Sonia makes a new fine-grained token (owner protopia-community, only `protopia-second-brain`, Contents read/write),
    saves it in Bitwarden, then `wrangler secret put SECOND_BRAIN_GITHUB_TOKEN`. Waiting on Sonia.
  - After cancelling, the private page still shows the "Cancel your stay? Yes, cancel / Keep it" question under the
    cancelled card. Small; not yet sent to a session.
  - "Send" on I paid and "Checked" take about 6–8 seconds (the emails go out before the answer comes back).
