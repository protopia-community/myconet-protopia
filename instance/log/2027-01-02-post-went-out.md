# 2027-01-02: The portal hears when a post has gone out
- Webhook address, for Postiz › Settings › Webhooks: `https://portal.protopia.community/api/marketing/postiz/webhook`. No migration, no new secret; it does nothing until `POSTIZ_API_KEY` is set.
- Postiz doesn't sign its notices and doesn't send one again. So a notice only makes the portal ask Postiz itself, and the Worker looks every hour as well.
- Next: likes and views.
