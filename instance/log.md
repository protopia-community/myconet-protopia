# Protopia: change log

## 2026-11-03 — Repo created from MyCoNet core v4.0.0
- `instance/config.jsonc` started: name Protopia, Worker `myconet-protopia`, Cloudflare account set. Still to fill in: `appUrl`, Supabase URL and anon key.

## 2026-11-04 — Cloudflare connected
- Deploys use a separate wrangler login (`XDG_CONFIG_HOME=~/.config-protopia`), signed in as protopiaregenhood@gmail.com, so the RTRN login on the same Mac is untouched.
- The account ID is `aba025e2b9cc6194fbdf064331b20bbf` (the `3d516fa5…` ID in the Bitwarden link was another account).
- The account had no workers.dev subdomain yet; one has to be chosen in the dashboard before the first deploy.
- workers.dev subdomain claimed: `protopiaregenhood` (`protopia` was taken). Portal address: https://myconet-protopia.protopiaregenhood.workers.dev
