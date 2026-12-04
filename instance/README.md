# Protopia: this community's instance

Everything here is Protopia's own; the rest of the repo is MyCoNet core
([`regen-Tribe/myconet`](https://github.com/regen-Tribe/myconet)), pulled from its releases
(core is the `upstream` remote). Setup checklist: `instance.example/README.md`.

- **Repo:** https://github.com/protopia-community/myconet-protopia (branch `main`), from core v4.0.0
- **Admin:** `protopiaadmin` (protopiaregenhood@gmail.com)
- **Accounts:** Cloudflare and Supabase under protopiaregenhood@gmail.com (Cloudflare account `aba025e2b9cc6194fbdf064331b20bbf`)
  - **Canonical Cloudflare account ID: `aba025e2b9cc6194fbdf064331b20bbf`.** The ID `3d516fa5304f30e0c215250e38ca7a70` is **not** Protopia: it was an early mistake in the first config commit (`861532e`), corrected in `f375125`. Never use it.
- **Live:** https://myconet-protopia.protopiaregenhood.workers.dev (Worker `myconet-protopia`; deploy: `cd web && XDG_CONFIG_HOME=~/.config-protopia npm run deploy`)
- **Database:** Supabase project `shekagkenahesvjdktqc` ("protopia community portal", West US / Oregon, org `ztgjgzcshuaommtsaapy`). Linked with `supabase link`; run SQL with `supabase db query --linked`.

| Path | What |
|---|---|
| `config.jsonc` | Settings (name, URL, Cloudflare and Supabase IDs) |
| `log/` | Protopia's change log, one file per entry (`log/README.md`); `log.md` is the archive up to 2026-11-25 |
| `CONTRIBUTING.md` | How to work on this repo (branches, PRs, core vs instance) |
