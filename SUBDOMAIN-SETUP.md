# MyCoNet — Subdomain Setup SOP

How to give a community project its own subdomain on the shared `myconet.app` platform, with full per-community isolation. One apex, one subdomain per community, each community siloed in its own accounts.

> Status: **proposed** (2026-11-11). Core-level doc — applies to every community. Pairs with [`INSTANCES.md`](./INSTANCES.md) (the multi-instance model) and [`instance.example/README.md`](./instance.example/README.md) (the per-community setup checklist).
>
> Audience: whoever stands up a new community (Sonia / Max) **and** the agent that automates it. Read "The model" and "Guardrails" before touching anything.

---

## 1. The model (read this first)

Each community project gets **`<community>.myconet.app`** (e.g. `protopia.myconet.app`), and that subdomain lives **in the community's own Cloudflare account** — not the core account. We achieve this with **subdomain delegation**: the subdomain is its own Cloudflare *zone*, delegated from the apex with two NS records.

```
 myconet.app ── registered + DNS in the CORE Cloudflare account (regentribe@gmail.com)
   │   Apex zone. Holds ONLY: NS delegations + the macro platform's own records.
   │   Core cannot see inside or edit any community's records.
   │
   ├── NS: protopia.myconet.app → Protopia's Cloudflare nameservers
   │        ▼
   │   protopia.myconet.app ── OWN full zone, in PROTOPIA's Cloudflare account
   │        ├─ Worker custom domain → Protopia's Worker   (same account ✓)
   │        ├─ Supabase project (Protopia) — Site URL = https://protopia.myconet.app
   │        └─ Resend (Protopia) — sends from send.protopia.myconet.app
   │
   └── NS: rtrn.myconet.app → RTRN's Cloudflare nameservers
            ▼
        rtrn.myconet.app ── OWN full zone, in RTRN's Cloudflare account … (same pattern)
```

### Two words that are easy to confuse

- **Account** = a Cloudflare login / billing identity (an email). **All usage limits are counted per account** — 100,000 Worker requests/day, the workers-per-account cap, billing. This is where real isolation lives.
- **Zone** = one domain or subdomain's DNS config. A zone lives *inside* an account. Zones in the same account **share** that account's limits and API-token blast radius.

**The isolation comes from the separate account, not the separate zone.** A delegated zone is just the plumbing that attaches a subdomain to a *different* account. Putting several subdomain zones inside one account buys almost nothing — same shared limits, same token reach.

### What is and isn't shared

| Thing | Shared across communities? | Why |
|---|---|---|
| The apex domain `myconet.app` | **Shared** (core owns it) | Only one entity can register an apex |
| Each `<community>.myconet.app` zone | **Siloed** (community's account) | Delegated via NS |
| Worker + request budget (100k/day) | **Siloed** | Per-account limit; each community = own account |
| Cloudflare API token | **Siloed** | A community's token can't touch another's account |
| Supabase project (member data, auth) | **Siloed** | One project per community — the strongest silo |
| Resend sending reputation | **Siloed** | Per-community sending subdomain |
| Billing | **Siloed** | Per community account |

The only residual power core holds is the **NS pointer** in the apex: core could re-point or remove a delegation (it owns the apex), but it cannot read a community's traffic, secrets, or member data.

---

## 2. Naming conventions

| Item | Pattern | Example (Protopia) |
|---|---|---|
| Portal subdomain | `<id>.myconet.app` | `protopia.myconet.app` |
| Worker name | `myconet-<id>` | `myconet-protopia` |
| Email sending subdomain | `send.<id>.myconet.app` | `send.protopia.myconet.app` |
| From address | `noreply@send.<id>.myconet.app` | `noreply@send.protopia.myconet.app` |

`<id>` is the community's `id` from `instance/config.jsonc` (lowercase letters, numbers, dashes). Keep all four consistent per community.

---

## 3. One-time core setup (do once, ever)

Owner: core account holder (regentribe@gmail.com).

1. **Register `myconet.app` in the CORE Cloudflare account.**
   - ⚠️ Buy it under the **core** login, not a community login. Cloudflare Registrar locks a domain to that account's nameservers — you cannot move the apex DNS elsewhere later without transferring the domain out. The apex must live where core controls it.
   - After purchase, `myconet.app` is a full Cloudflare zone in the core account automatically.
2. **(Optional) Macro platform email.** If the core/marketing site sends mail, verify `send.myconet.app` in the **core** Resend account (regentribe@gmail.com) and add its DNS records to the apex zone. This is independent of every community.
3. Leave the apex zone otherwise empty except for whatever the marketing/landing site needs. Community subdomains are added by delegation (Part 4), not by records here.

---

## 4. Per-community setup (repeat for each new community)

Prerequisites: the community already has (per [`INSTANCES.md`](./INSTANCES.md)) its **own** Cloudflare account, **own** Supabase project, **own** Resend account, and a community repo with `instance/config.jsonc`. `<id>` and `<community-account>` below refer to that community.

### A. Create the subdomain as a zone in the community's Cloudflare account

1. Log into the **community's** Cloudflare account.
2. Add a site: `<id>.myconet.app` (e.g. `protopia.myconet.app`). Choose the **Free** plan. This creates it as a full zone.
3. Cloudflare assigns this zone **two nameservers** (DNS Records page). They differ from the apex's nameservers. **Copy them** — call them `NS1` and `NS2`.

### B. Delegate from the apex (core account)

1. Log into the **core** Cloudflare account → `myconet.app` zone → DNS → Records.
2. Add **two NS records**:
   - Name `<id>` · Type `NS` · Target `NS1`
   - Name `<id>` · Type `NS` · Target `NS2`
3. Remove any stray A/AAAA/CNAME records for `<id>` in the apex (there should be none). Leave only the two NS records.
4. Delegation goes active within a few minutes. Verify: `dig NS <id>.myconet.app +short` returns `NS1`/`NS2`. From here, the community's account is authoritative for `<id>.myconet.app`.

### C. Bind the Worker custom domain (community account)

Do this **after** the zone is active (step B verified), and in the **community's** account where the Worker lives.

1. In `instance/config.jsonc`, set:
   ```jsonc
   "appUrl": "https://<id>.myconet.app",
   "cloudflare": {
     "workerName": "myconet-<id>",
     "accountId": "<community-account-id>",
     "customDomain": "<id>.myconet.app"   // NEW — see §5
   }
   ```
2. Deploy with the community's own wrangler auth (per `instance/README.md`, e.g. `XDG_CONFIG_HOME=~/.config-<id> cd web && npm run deploy:cf`). The generated `wrangler.jsonc` binds `<id>.myconet.app` as a Worker **Custom Domain** (requires the zone to be in the same account as the Worker — it is, because of step A). Cloudflare provisions the TLS cert automatically.
3. Verify: `https://<id>.myconet.app` serves the portal with a valid certificate.

### D. Supabase (community project)

1. Supabase dashboard (community project) → **Authentication → URL Configuration**:
   - **Site URL** = `https://<id>.myconet.app`
   - Add `https://<id>.myconet.app/**` to the redirect allow-list.
   - Remove the old `*.workers.dev` URL once the custom domain works.
2. If the community uses OAuth providers, update each provider's allowed callback to the new domain.
3. No custom Supabase domain needed — auth runs fine on the default `<ref>.supabase.co` while the portal sits on the subdomain.

### E. Resend (community account)

1. Resend dashboard (community account) → **Domains → Add Domain** → `send.<id>.myconet.app`.
2. Resend shows DKIM / SPF / return-path records. Add them to the **community's own** `<id>.myconet.app` zone (step A account) — **not** the apex. Because the subdomain is delegated, this is fully self-service; core is not involved.
3. Wait for Resend to show the domain **Verified**.
4. Point the community's Supabase SMTP at it: Supabase → Authentication → SMTP Settings → host `smtp.resend.com`, port `465`, user `resend`, password = the community's Resend API key, **from** `noreply@send.<id>.myconet.app`.
   - ⚠️ Verify a **subdomain** (`send.<id>...`), never the bare `<id>.myconet.app` apex — protects the domain's reputation and avoids clashing with other records.

### F. Record it

1. Update `instance/config.jsonc` (done in C) and `instance/README.md` (new URL, custom domain).
2. Add a line to `instance/log.md`.
3. Commit on a branch in the community repo and open a PR (never push to `main`).

---

## 5. Repo change this requires (one-time, in core)

The instance generator (`web/scripts/instance.mjs`) does **not** yet emit a custom-domain route — it only sets `workers_dev: true`. To support `cloudflare.customDomain`, add a `routes` block to `wranglerConfig()`:

```js
function wranglerConfig(cfg) {
  return {
    // …existing fields…
    name: cfg.cloudflare.workerName,
    ...(cfg.cloudflare.accountId ? { account_id: cfg.cloudflare.accountId } : {}),
    workers_dev: true,
    // NEW: bind the custom domain when instance/config.jsonc sets it
    ...(cfg.cloudflare.customDomain
      ? { routes: [{ pattern: cfg.cloudflare.customDomain, custom_domain: true }] }
      : {}),
    // …rest…
  }
}
```

Resulting `wrangler.jsonc` fragment:
```jsonc
"routes": [
  { "pattern": "protopia.myconet.app", "custom_domain": true }
]
```

This is a **core** change (`web/`), so it is made in the core repo and pulled down — it is not an `instance/`-only edit. Until it ships, a custom domain can be bound by hand in the community's Cloudflare dashboard (Workers & Pages → the Worker → Settings → Domains & Routes → Add Custom Domain → `<id>.myconet.app`).

---

## 6. Verification checklist (per community)

- [ ] `dig NS <id>.myconet.app +short` → the community zone's two nameservers
- [ ] `<id>.myconet.app` zone shows **Active** in the community's Cloudflare account
- [ ] `https://<id>.myconet.app` serves the portal with a valid TLS cert
- [ ] Login/magic-link redirects land back on `<id>.myconet.app` (Supabase Site URL correct)
- [ ] Resend shows `send.<id>.myconet.app` **Verified**
- [ ] A test magic-link email arrives from `noreply@send.<id>.myconet.app`
- [ ] `instance/config.jsonc`, `instance/README.md`, `instance/log.md` updated

---

## 7. Guardrails — common mistakes (agent: treat as hard rules)

- **Buy the apex in the CORE account.** Never register `myconet.app` under a community login. Cloudflare Registrar locks it to that account.
- **You never register a subdomain.** `<id>.myconet.app` costs nothing and involves no registrar — it is created by DNS (a delegated zone), not purchased.
- **The separate account is the isolation, not the zone.** If everything is in one Cloudflare account, the 100k-requests/day budget and the API-token reach are **shared**. Keep each community in its own account.
- **Create the community's zone BEFORE binding the Worker custom domain.** A Worker Custom Domain requires the hostname's zone to be active in the same account as the Worker. Order: delegate (A→B) → then bind (C).
- **Resend records go in the community's zone, not the apex.** Verify `send.<id>.myconet.app`, add its DKIM/SPF there. Never add a community's email records to the core apex zone.
- **Verify a subdomain in Resend, never the bare apex.** `send.<id>.myconet.app`, not `<id>.myconet.app`.
- **Deploy with the community's own wrangler auth/token** (its own `XDG_CONFIG_HOME` / API token). A community token must not be able to touch another community's account.
- **`customDomain` support is a core change** (`web/scripts/instance.mjs`). Make it in core, not as an `instance/`-only edit, or the Core drift check fails the PR.

---

## 8. Why this design (decision record)

Three ways to put communities on `*.myconet.app` were considered:

| Option | What | Verdict |
|---|---|---|
| **A. Subdomain delegation (chosen)** | Apex in core; each subdomain is its own zone in the community's own account | **Chosen.** Full per-account isolation (budgets, tokens, billing), matches the one-account-per-community model already in `INSTANCES.md`, self-service email/DNS per community. Cost: a 2-NS-record delegation per community. |
| B. Single Cloudflare account | Apex + all subdomains + all Workers in one login | Simpler ops, but all communities share one 100k/day budget, one worker-count cap, and one API-token blast radius. Rejected — contradicts the isolation model; no member-data benefit either way (that's Supabase). |
| C. Cloudflare for SaaS / Workers for Platforms | Core runs a dispatch worker; tenants reached as custom hostnames | Built for *customer-owned* domains and large tenant counts. Overkill at this scale. Revisit only past ~50–100 communities, or if a community wants to bring its own apex domain. |

Member-data isolation is identical in all three (it comes from Supabase-project-per-community). The Cloudflare choice only affects request-budget sharing, billing granularity, and web-layer/token blast radius — and A isolates all three.

### Costs & limits to expect

- A Next.js (OpenNext) portal's SSR routinely exceeds the Free plan's **10 ms CPU/request**, so each community will likely want **Workers Paid ($5/mo)** regardless of subdomain count — per community account, ~$5/community/month.
- Free Workers = **100,000 requests/day per account**; with Option A each community gets its own budget, so one busy community never starves another.
- Apex DNS record limit (1,000/zone) is irrelevant here — the apex holds ~2 NS records per community.

### When to revisit

- **~50–100 communities:** managing that many separate Cloudflare logins becomes an ops burden → evaluate **Cloudflare for Platforms / Workers for Platforms** (one account, dispatch worker, built-in tenant isolation).
- **A community wants its own apex domain** (`portal.theircommunity.org`) → that is Cloudflare for SaaS (custom hostnames), a different flow from subdomain delegation.

---

## 9. Cross-references

- [`INSTANCES.md`](./INSTANCES.md) — the one-core-many-communities model, separate accounts, CI deploys.
- [`instance.example/README.md`](./instance.example/README.md) — the per-community setup checklist this SOP plugs into.
- [`CLAUDE.md`](./CLAUDE.md) — deploy commands, "things NOT to do".
- Cloudflare: [subdomain delegation (parent on full)](https://developers.cloudflare.com/dns/zone-setups/subdomain-setup/setup/parent-on-full), [Worker custom domains](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/), [Workers limits](https://developers.cloudflare.com/workers/platform/limits/), [Registrar FAQ](https://developers.cloudflare.com/registrar/faq/).
- Resend: [add more domains](https://resend.com/docs/knowledge-base/how-to-add-more-domains). Supabase: [redirect URLs](https://supabase.com/docs/guides/auth/redirect-urls).
