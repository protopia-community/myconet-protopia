---
bump: patch
title: Link emails say whether they went out
public:
  - After a booking request, the screen says whether we could email your private link, and "Send it again" says whether it went out this time.
  - In Admin, "Private link: Sent" means the email really went out; a failed email says so.
---
The coordinator's final re-test of the account step, 29 Nov: "Send it again" said "Sent again" (and the done screen
"We sent a link") while every send was logged "Email not sent", because the email went out after the response
(`afterResponse`) and the route answered ok either way; Admin's "Private link: Sent, not opened yet" came from
`issueLink`, before any email. Now `sendStayMessage` says what happened (`sent`, `failed`, `nobody`, `later`).
The request waits for the guest's one email and answers `emailed`; the team's email still goes after the response.
`/api/stays/lost-link` waits too, and answers `sent` only to someone who gives the email **and** the stay's
reference (the done screen), so it still reveals nothing about an email to anyone else. `link_sent_at` is set when a
guest email really reaches them (or a link is handed over: copied by the team, opened from their Dashboard), no longer
by `issueLink`; Admin's Private link reads it, and says "Not sent: the email failed (see the log)" when the last
email to them failed (`admin/link-status.ts`). Get a new link adds "Nothing within a few minutes? Write to us on
WhatsApp". No migration.
