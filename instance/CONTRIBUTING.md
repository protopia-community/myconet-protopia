# Contributing to the Protopia portal

This repo is Protopia's copy of **MyCoNet**. Almost all of the code is MyCoNet core
([`regen-Tribe/myconet`](https://github.com/regen-Tribe/myconet)); only the `instance/`
folder is Protopia's own. Keeping it that way lets Protopia take every core update cleanly.

## The one rule: never push to `main`

GitHub's free plan can't lock `main` on a private repo, so this is on trust.
Work on a branch, open a pull request, and let Oz (`brucester`) review and merge it.
Merging to `main` doesn't deploy by itself; deploys are done by hand after review.

## Setup (once)

```sh
gh auth login                      # or set up git with your GitHub account
gh repo clone protopia-community/myconet-protopia
cd myconet-protopia/web
npm install
npm run instance                   # writes wrangler.jsonc and .env.production.local from instance/config.jsonc
cp .env.production.local .env.local
# in .env.local set NEXT_PUBLIC_APP_URL=http://localhost:3000
npm run dev                        # http://localhost:3000
```

Local dev talks to **Protopia's live database**: anything you create or delete while
testing is real. Use a test account, and clean up after yourself.

## Making a change

```sh
git checkout main && git pull
git checkout -b your-name/short-description
# ...edit, test with npm run dev, then:
cd web && npm run lint && npx tsc --noEmit
git add -A && git commit -m "What changed and why"
git push -u origin your-name/short-description
gh pr create --fill                # or open the PR on github.com
```

In the PR, say what you changed, how you tested it, and include a screenshot for anything visible.

## Where should the change go?

| The change is... | Put it in |
|---|---|
| Protopia-only: name, URL, settings, notes | `instance/` in this repo: a normal PR here |
| A feature, a fix, or design for every community | **MyCoNet core.** Edits outside `instance/` fail the **Core drift check** on your PR |

For a core change, build and test it here on your branch, then send it to core with
`cd web && npm run upstream` (opens a PR on `regen-Tribe/myconet`; needs write access
to core). It comes back to Protopia with the next core release. Not sure? Open the PR
here anyway and say so; we'll move it.

Database changes are core too: new files in `supabase/migrations/`, never edits to old ones.

## Never commit

- API keys, tokens, passwords, or `.env*` files (they're git-ignored, keep it that way)
- Real members' personal data, even in tests or screenshots
- Secrets live in Bitwarden, Cloudflare and Supabase; ask Oz if you need access to something.
