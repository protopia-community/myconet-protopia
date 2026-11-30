# Stack and tool results (review, 2026-11-28)

Reviewed: `main` at 66281ec4 (live v4.152.0 runs 5f4de73, same code). Repo: `protopia-community/myconet-protopia`,
a community repo of MyCoNet core (`regen-Tribe/myconet`); only `instance/` is Protopia's own.

## Stack

| Layer | What | Version / where |
|---|---|---|
| Language | TypeScript (strict already: `tsc --strict` adds no errors), SQL (Postgres 17 migrations), Node scripts (`.mjs`) | ~58k lines of TS/TSX in 404 files |
| Framework | Next.js App Router, React 19 | `next` 16.2.6, `react` 19.2.4 |
| Hosting | Cloudflare Workers via OpenNext | `@opennextjs/cloudflare` ^1.19.9, `wrangler` ^4.90.0; flags `nodejs_compat`, `global_fetch_strictly_public`; compatibility date 2026-05-11 |
| Database | Supabase Postgres, one project per community | 71 core migrations (`supabase/migrations/`) + 22 community (`instance/migrations/`); 61 tables, 175 effective RLS policies, 97 SECURITY DEFINER functions |
| Auth | Supabase Auth (magic link, email + password), cookie sessions via `@supabase/ssr` 0.10 | `web/middleware.ts` refreshes the session and guards `/profile`, `/onboarding` |
| Storage | Supabase Storage | buckets `avatars`, `branding` (public), `meeting-audio`, `stay-payments` (private) |
| Jobs | pg_cron + pg_net calling the Worker with header secrets | meetings sweep (every 2 min), board review (every 10 min) |
| AI | MiniMax M2.7 chat completions (7 call sites) | `MINIMAX_API_KEY` |
| Other services | GitHub REST (second brain read/write), Fireflies (transcripts + webhooks), Gmail SMTP over `cloudflare:sockets`, Resend (Supabase Auth mail), Google Calendar (service account), ICS feeds, Cloudflare Turnstile | see `ARCHITECTURE.md` §4 |
| UI | Tailwind 4 (sparingly), CSS custom properties, Radix primitives, `pdfjs-dist` 5.7 (in-browser PDF reading for Blueprint scans) | |
| CI | GitHub Actions: lint + icon check, change-note check, core drift, skills sync, daily core-update cron | no tests run in CI; no deploy from CI |
| Deploy | `cd web && npm run deploy` (runs `scripts/deploy-check.mjs`, generates `wrangler.jsonc` from `instance/config.jsonc`, OpenNext build, deploy); Sonia uses `~/.local/bin/protopia-deploy` | manual, from a maintainer's machine |
| Tests | No unit/integration test runner in `web/`. Database boundary tests: `supabase/tests/*.sql` + `run.sh` against a throwaway local Postgres (stays, tiers, profile questions) | run by hand / the `verify` skill |

No Dockerfile, no Python, no Android, no MCP server definitions, no Vercel/Netlify config. `.env.example` absent;
secrets are listed in `instance/config.jsonc` comments and `CLAUDE.md`.

### Checklist modules that apply

Web app (Next.js App Router) · Supabase / RLS / SECURITY DEFINER · Serverless (Workers: per-request limits, 50
subrequests, no in-process state across instances) · LLM integration (prompt injection into actions) · Webhooks ·
File uploads · Email · Payments (records only: no card processing; Wise transfers recorded by hand or from email).
Not applicable: mobile, device control, Python, containers.

## Tools run (raw output in `tools/`)

| Tool | Result | File |
|---|---|---|
| gitleaks (whole history, 11,432 commits) | 5 hits, all Supabase **anon** JWTs (decoded: `role: anon`) in `instance/config.jsonc` and an old `web/wrangler.jsonc`; two projects (`shekagkenahesvjdktqc` = live Protopia, `vzgoulsqmhvhbjhzlzkf` = an older project). **False positives**: the anon key is public by design. | `gitleaks.json`, `gitleaks.txt` |
| semgrep (`--config auto` refuses to run with metrics off, so: `p/typescript p/nextjs p/react p/javascript p/secrets p/owasp-top-ten`, 114 rules, 468 files) | 1 hit: `dangerouslySetInnerHTML` in `core/components/v4/lucide-compat.tsx:37`, fed from the static `ICONS` table: **false positive**. The other `dangerouslySetInnerHTML` sites (`v4/index.tsx:26` static icons, `CircleSeal.tsx:29,31` circle art, `app/layout.tsx:78` theme script) are checked in pass A | `semgrep.json`, `semgrep-summary.txt`, `semgrep.log` |
| npm audit | 2 critical, 14 high, 4 moderate (+ low). Real and reachable: see triage below | `npm-audit.json`, `npm-audit.txt` |
| knip 5 | 4 unused files, 2 unlisted deps, 79 unused exports, 59 unused exported types | `knip.txt` |
| `tsc --noEmit` and `--strict` | 0 errors | `tsc.txt`, `tsc-strict.txt` |
| eslint (project config) | exit 0; 13 warnings (12 `react-hooks/exhaustive-deps`, 1 unused var) | `eslint.txt` |
| Supabase advisors | **not run**: the Supabase MCP isn't connected and the CLI isn't linked here (`supabase/.temp` absent); running `db lint` needs the live database password, and the rules say not to touch the live database without being asked | — |
| RLS / SECURITY DEFINER dump | extracted from migrations by script | `rls-policies.txt`, `rls-effective-by-table.txt`, `security-definer-functions.txt` |

### Triage

**Real issues**

- `next` 16.2.6 → advisories up to 16.4.4 include a **middleware/proxy bypass in App Router** and a server-action
  DoS (fix: 16.4.6). Impact here is limited: middleware only guards `/profile*` and `/onboarding*`, and those pages
  read with the user's session, so a bypass shows an empty page rather than data (UNVERIFIED for every page).
  Still the top dependency to bump.
- `@opennextjs/cloudflare` ≤1.20.18: "cache interception can bypass middleware" (same limited impact).
- `pdfjs-dist` 5.7: **arbitrary JavaScript on opening a malicious PDF** (fix 6.5.438). Used in the browser when an
  admin or circle lead scans a PDF into the Blueprint (`m04-blueprint/lib/pdf-text.ts`, `pdf-images.ts`). A crafted
  PDF handed to an admin runs script in the portal's origin with the admin's session. Severity high, confidence
  medium (depends on whether `isEvalSupported` is disabled: pass A checks).
- `wrangler`/`miniflare`/`undici`/`esbuild`: dev and deploy tooling only, not in the Worker bundle (low).
- Everything else (brace-expansion, js-yaml, glob, typescript-eslint, browserslist, …) is build-time tooling: noise
  for runtime security, worth a routine `npm audit fix`.

**False positives**: gitleaks' 5 anon JWTs (public by design). `proxy-addr`/`body-parser`/`qs` criticals come from
dev servers (miniflare/wrangler), not the Worker.

**Noise worth a cleanup pass (pass D)**: knip's unused files (`src/core/types/database.ts`,
`src/core/components/ThemeToggle.tsx`, `scripts/build-towns.mjs`; `open-next.config.ts` is a false positive, it's
read by the OpenNext CLI), `cloudflare` listed as unlisted (it's the `cloudflare:sockets` built-in: false positive),
79 unused exports.
