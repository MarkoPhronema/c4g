# Click4Grow

Monorepo for the Click4Grow website.

- `studio/` – standalone Sanity Studio (project `zu3q2oc2`, dataset `production`)
- `web/` – Astro site that reads content from Sanity via `@sanity/astro`

## First run

```bash
npm run install:all
cd studio && npx sanity login        # once per machine
npx sanity schemas deploy            # push the schema to the Content Lake
npx sanity cors add http://localhost:4321 --credentials
cd ..
npm run dev:studio                   # http://localhost:3333
npm run dev:web                      # http://localhost:4321
```

## Everyday

- Change schema or GROQ queries → `npm run typegen` (writes `web/sanity.types.ts`)
- Queries live in `web/src/sanity/queries.ts` (TypeGen scans `.ts` files, not `.astro`)
- Env vars: `web/.env` (see `web/.env.example`) – only public `PUBLIC_SANITY_*` values
- Deploy the Studio: `cd studio && npm run deploy`

## Deploy (site → cPanel)

The site is static. `.github/workflows/deploy.yml` builds `web/` on GitHub and uploads `web/dist` over FTPS to the folder the FTP account opens in (now `public_html/new`). It runs:

- on every push to `main` that changes `web/`,
- when a page or post is published in Sanity (webhook below),
- by hand: GitHub → Actions → **Deploy site** → **Run workflow**.

A deploy takes about 1–3 minutes. Only changed files are uploaded; the action keeps its sync log in `.ftp-deploy-sync-state.json` in the site folder (blocked from the web in `.htaccess`).

### One-time setup

**1. Where the site lives**
Until launch the site is a staging copy on `https://new.clicks4grow.com`, whose document root is `public_html/new`. The old WordPress site stays in `public_html`; do not touch it. `.htaccess` sends `X-Robots-Tag: noindex` on any `new.` host, so the staging copy is not indexed.

- DNS for clicks4grow.com is at Namecheap (registrar-servers.com), so the subdomain needs an A record there: host `new` → `185.119.89.150`. Then run AutoSSL in cPanel (SSL/TLS Status) for the HTTPS certificate.
- FTP account (cPanel → FTP Accounts) with its directory set to `public_html/new`. The workflow uses `server-dir: ./`, i.e. "the folder the FTP account opens in". There is no `ftp.clicks4grow.com` record, so use the server IP `185.119.89.150` as the FTP host.

**At launch:** remove WordPress from `public_html`, point the FTP account at `public_html` and run the workflow once (with no sync log there yet, it uploads everything). Links are root-relative, so no code change is needed.

**2. GitHub repository**
Repo: https://github.com/MarkoPhronema/c4g. First move the workflow into place (remote tools cannot write `.github/`), then push:

```powershell
mkdir .github\workflows
move deploy.yml .github\workflows\
git init -b main
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/MarkoPhronema/c4g.git
git push -u origin main
```

**3. Repository secrets (Settings → Secrets and variables → Actions → New repository secret)**

| Name | Value |
| --- | --- |
| `FTP_SERVER` | `185.119.89.150` (server IP) |
| `FTP_USERNAME` | full FTP user, e.g. `deploy@clicks4grow.com` |
| `FTP_PASSWORD` | its password |

Then run the workflow once by hand (Actions → Deploy site → Run workflow) and check the site.

**4. GitHub token for Sanity**
GitHub → Settings → Developer settings → Personal access tokens → **Fine-grained tokens** → Generate:

- Repository access: **Only select repositories** → `c4g`
- Permissions → Repository → **Contents: Read and write**
- Pick an expiry date and note it: when the token expires, the webhook stops triggering deploys until you paste a new one.

**5. Sanity webhook (sanity.io/manage → project → API → Webhooks → Create webhook)**

| Field | Value |
| --- | --- |
| Name | `Deploy site` |
| URL | `https://api.github.com/repos/MarkoPhronema/c4g/dispatches` |
| Dataset | `production` |
| Trigger on | Create, Update, Delete |
| Filter | `_type in ["page", "post"]` |
| Projection | `{"event_type": "sanity-publish"}` |
| HTTP method | `POST` |
| HTTP headers | `Authorization` = `Bearer <token from step 4>`<br>`Accept` = `application/vnd.github+json` |
| Drafts / Versions | off (only publishes trigger a deploy) |

Test: publish a small change in the Studio. A new run should appear under GitHub → Actions within seconds. If it does not, open the webhook's attempts log in Sanity: `401` means a wrong token, `404` a wrong repo URL or missing Contents permission, `422` a wrong projection.

### Manual fallback

```bash
cd web
npm run build
```

Then upload the contents of `web/dist` (not the folder itself) into the site folder (now `public_html/new`).
