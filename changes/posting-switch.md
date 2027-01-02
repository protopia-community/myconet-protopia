---
bump: minor
title: One switch for the automated posting
public:
  - The posting plan has one switch for the automated posting. While it's off you plan and approve as usual, and nothing goes out.
  - Posts whose time passes while it's off don't count as missed. Turning it on sends only what is still ahead.
---
Roux (2 Jan 2027). `marketing/plan/PostingSwitch.tsx`, `marketing/postiz-server.ts` (`postingOn`, `turn`, `takeAllOut`).
Migration: `instance/migrations/20270530900000_protopia_posting_switch.sql` (`marketing_posting`, `marketing_posting_set`). Before it ran, posting is off and can't be turned on.
