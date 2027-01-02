---
bump: minor
title: Likes and views on the posting plan
public:
  - The posting plan shows how often each post was seen and how many likes and comments it got, beside who opened its link and who got in touch.
  - The numbers come in by themselves, a few times a day while a post is new. When an app doesn't tell a number, it shows a dash.
---
Roux (2 Jan 2027). `marketing/postiz-server.ts › readNumbers`, `postiz.ts › numbersOf, dueNumbers`, `plan/`. Runs in the hourly `api/marketing/postiz/run`.
Migration: `instance/migrations/20270527900000_protopia_post_numbers.sql` (`marketing_post_numbers`, `marketing_results` with four more fields). Either order with the deploy.
