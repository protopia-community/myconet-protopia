# 2027-01-02: Likes and views on the posting plan (20270527900000)
- Migration `20270527900000_protopia_post_numbers.sql` goes before or after the deploy, either way; until then the figures are empty.
- Read from Postiz with `POSTIZ_API_KEY`, by the Worker's hourly job. Nothing to set.
- Not built: followers per channel, and taking a scheduled post off by itself when its event moves.
