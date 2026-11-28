---
bump: patch
title: Stay emails reach the inbox again
public: Emails about a stay are plainer, so mail apps no longer put them in Spam.
---
The coordinator's whole-journey test: the guest's "Confirmed: … Finish booking" email in the new layout (#262) went to
Gmail's Spam, while the old two-line emails from the same account reached the inbox. The headers are the same for
both (`m18-meetings/lib/smtp.ts`: From, Date, Message-ID, multipart text + HTML), so the layout's HTML was the change.
`m20-stays/lib/email-layout.ts` now leaves out what spam filters punish: the hidden preview line padded with invisible
characters (hidden text), images from another host than the portal's own (the logo and place photos live on
Supabase storage, a host phishing mail often uses; they come back once the portal serves them from its own address),
and the footer's second link to the portal (the button is the only one). `preview` is gone from `StayMessage`. No
migration.
