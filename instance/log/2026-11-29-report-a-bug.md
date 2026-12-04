# 2026-11-29 — Report a bug, with a picture of the screen (live, v4.159.0)

**Who:** Sonia, with Claude. **State:** live since v4.159.0 (now v4.160.0, commit c9096cf); migration applied.

- **Report a bug** in the menu under your name: Something's wrong / Feature request, a picture of the visible page taken
  when it's clicked, saved to `bug_reports` + private bucket `bug-reports`; admins see them in Admin › Reports and the
  bell; each report is also a note in the second brain (`community coordination operations/reports`), without the
  picture or the name.
- **Core:** [regen-Tribe/myconet#197](https://github.com/regen-Tribe/myconet/pull/197), released as v4.159.0 (0880f84).
  Protopia: core update #307, config #290 (`knowledge.reportsFolder`), both merged.
- **Migration:** `20270120000000_bug_reports.sql` (renamed from 20270117…: core's stay_charges took that number) is on
  the live database and recorded in `schema_migrations`. Checked: 4 policies, RLS on, bucket private.
- **Live check (2026-11-29):** in a transaction rolled back on the live database, a non-admin inserts their own report,
  reads 0 and updates 0; an admin reads and updates it. 0 reports left. Signed out, `POST /api/reports` gives 401 and
  `/admin/reports` goes to sign in.
- **Not checked yet:** a report sent through the real menu while signed in (the picture upload and the second-brain
  note). First real report shows it; or send one and mark it done.
- New dependency `modern-screenshot` 4.7.0. No new secret.
