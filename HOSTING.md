# Hosting plan: free, on Cloudflare, deployed from Git

## What runs where

| Part | How it is served | Cost |
| --- | --- | --- |
| Every page, image, résumé PDF, 3D model | Static files built by `npm run build:static` into `out/` | Free, unlimited requests |
| `POST /api/contact` | One small Cloudflare Worker (`worker/index.ts`) | Free tier: 100,000 requests/day |
| Contact email delivery | Resend API, called from the Worker | Free tier: 3,000 emails/month, 100/day |
| Spam check | Cloudflare Turnstile | Free |
| AI assistant | Deferred. Hidden until `NEXT_PUBLIC_ASSISTANT=on` | n/a |

The site has almost no server work. Pages are pre-built; the only code that runs on a request is the contact handler
(validate, verify a Turnstile token, one call to Resend), which is a few milliseconds of CPU.

`wrangler.jsonc` sets `run_worker_first: ["/api/*"]`, so only `/api/*` ever starts the Worker. Everything else is
served as a static asset.

## One-time setup

1. **GitHub.** Push this folder to a private or public repo. `.env*` files are already git-ignored.
2. **Turnstile.** Cloudflare dashboard → Turnstile → add a widget for your domain (and `*.workers.dev` for previews).
   Keep the **site key** (public) and **secret key** (private).
3. **Resend.** Create an account, add and verify `techembers.com` (it gives you DNS records to add), create an API key.
   Choose a sender such as `Portfolio <site@techembers.com>`. Until the domain is verified, Resend only sends from its
   test sender, so verify the domain before launch.
4. **Cloudflare Workers.** Dashboard → Workers & Pages → Create → Import a repository → pick the GitHub repo.
   - Build command: `npm ci && npm run build:static`
   - Deploy command: `npx wrangler deploy`
   - Build variables (read while building): `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `NEXT_PUBLIC_SITE_URL`,
     `NEXT_PUBLIC_ALLOW_INDEXING` (leave unset or `false` until launch).
   - Secrets (Settings → Variables and Secrets, type *Secret*): `TURNSTILE_SECRET_KEY`, `RESEND_API_KEY`,
     `CONTACT_FROM_EMAIL`.
5. **Domain.** Worker → Settings → Domains & Routes → add your domain. Cloudflare must manage the DNS for it.
   Until then the site is live at `sandeep-portfolio.<your-subdomain>.workers.dev`.

After this, every push to the main branch builds and deploys; other branches get preview URLs.

## Launch checklist

- Set `NEXT_PUBLIC_SITE_URL` to the real domain and `NEXT_PUBLIC_ALLOW_INDEXING=true`, then redeploy.
- Send a real test message through the form and check it lands in the inbox and the spam folder.
- Confirm the "99% uptime" wording in the building-operations case study is a number you can stand behind.
- Review the two résumé PDFs for outdated details.

## Verify the static build locally (Docker)

Stop the dev container first, because the build briefly moves `app/api` aside.

    docker compose run --rm --no-deps portfolio npm run build:static

A successful run leaves the site in `out/` and prints every
route as static. Preview it with `npx wrangler dev` after `npm install -D wrangler`, or `npx serve out`.

## Free-tier limits that matter

- Workers Free: 100,000 requests/day, 10 ms CPU per request. Static asset requests do not count.
- Worker size: 3 MB after compression. The contact Worker is a few KB.
- Static assets: 20,000 files per version, 25 MiB per file. This site is far below both.
- Builds: 3,000 build minutes/month on Workers Builds.
- Resend: 3,000 emails/month and 100/day. At the limit, sending pauses; the form shows an error and the page still offers the email link.

## Alternatives

- **Cloudflare Pages** also hosts the same `out/` folder, with `functions/api/contact.ts` instead of the Worker. Cloudflare
  now steers new projects to Workers, so this plan uses Workers.
- **No email provider.** A Worker can send through Cloudflare Email Routing's `send_email` binding to a verified address,
  which avoids Resend. It needs Email Routing enabled on the domain.
- **Full server-rendered Next.js on Workers** (OpenNext) is not needed here and risks the 3 MB Free-plan Worker size limit.

## Later: the assistant

Add a second route in `worker/index.ts` (`/api/assistant`) that calls Gemini and rate-limits with Workers KV
(free: 100k reads and 1k writes a day). Then set `NEXT_PUBLIC_ASSISTANT=on` and rebuild.

## Search and agent files

- `/llms.txt` (index) and `/llms-full.txt` (every case study in plain text) are generated at build time from the same JSON as the pages (`lib/llms.ts`). No manual editing: change the content and rebuild.
- Structured data (schema.org JSON-LD) comes from `lib/schema.ts`: a site-wide graph (WebSite, Person, TechEmbers as ProfessionalService), an Article and breadcrumbs on each case study, and Service entries on the services page.  TechEmbers links to https://techembers.com.
- Check after launch: https://search.google.com/test/rich-results on a case study, and fetch `/llms.txt` on the live domain.
- `robots.txt` is closed until `NEXT_PUBLIC_ALLOW_INDEXING=true`. Once open, search and AI crawlers (GPTBot, OAI-SearchBot, ClaudeBot, PerplexityBot, Google-Extended and others) are allowed everywhere except `/api/`. The site address defaults to https://sandeepbkadam.com if `NEXT_PUBLIC_SITE_URL` is not set.
- In Cloudflare, check Security, Bots (AI crawlers, managed robots.txt) after you deploy, because it can override these rules.
