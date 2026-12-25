# Sandeep Kadam: portfolio

Personal site for **Sandeep Brahmadev Kadam**, an IoT, embedded systems and applied AI engineer based in Kerala, India. It presents consulting work as short, number-led case studies, with exploded 3D renders of the hardware.

Live at [sandeepbkadam.com](https://sandeepbkadam.com) (once launched).

## What's in it

- **Eight case studies**: a branch intrusion-detection platform (plus separate pages for its alarm panel and keypad), a dual-authorization smart lock, a muscle-stimulator therapy app, building-operations monitoring, an IPL cricket analyst and operations AI assistants.
- **Contact form** that works on free hosting: Cloudflare Turnstile checks the visitor and Resend delivers the message.
- **Search and agent files**: schema.org structured data, a sitemap, and generated `/llms.txt` and `/llms-full.txt`.
- **A hidden AI assistant** ("Ask about Sandeep"), switched off until its backend is ready.

## Stack

Next.js 16 (App Router, static export) · React 19 · TypeScript · Tailwind CSS 4 · one small Cloudflare Worker · Docker for local preview.

## Quick start

```bash
npm install
npm run dev          # http://localhost:3000
```

Or with Docker (live reload, port 3001):

```bash
docker compose up --build    # http://localhost:3001
docker compose down
```

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run typecheck` | TypeScript check |
| `npm run check:content` | Content and privacy checks (counts, leaks, retrieval samples, résumés) |
| `npm run check:assistant` | Assistant stream checks |
| `npm run build:static` | Static export to `out/` (what gets deployed) |
| `npm run deploy` | Build, then `wrangler deploy` |

Before pushing, run `typecheck`, `check:content` and `build:static`. Stop the Docker dev container before `build:static`, because the build briefly moves `app/api` aside. To run it in Docker:

```bash
docker compose run --rm --no-deps portfolio npm run build:static
```

## How it's organised

```
app/            Pages, metadata routes (robots, sitemap, llms.txt, OG images)
components/     Site components; components/case/ holds the case-study layouts
content/        All text content as JSON (projects, experience, writing, site)
lib/            Content types, schema.org builders, llms.txt generator, contact handler
worker/         Cloudflare Worker: /api/contact only; everything else is static files
public/         Images, résumé PDFs, _headers
scripts/        Build and check scripts
```

## Editing content

Everything on the site comes from `content/*.json`.

- `projects.json` drives the case-study pages, cards, `llms-full.txt` and the structured data. Each project needs the base fields plus one story key (`story`, `lockStory`, `opsStory`, `fesStory` or `hwStory`).
- New hardware case studies can reuse the `hwStory` layout (`components/case/HwStory.tsx`).
- If you add a project, add a card diagram in `components/CardDiagram.tsx`, then run `npm run check:content`.
- Record the source of any number in `FACTS.md`, and only publish figures that appear there.
- Résumés in `public/resumes/` are website copies with personal contact details redacted. Don't replace them with originals.

**Privacy rules for public content:** no client or vendor names, no site-level security detail (zone maps, timings, codes, wiring), no personal phone number or personal email. `check:content` enforces the last two and reads any names to block from a git-ignored `.private-terms` file (one per line).

## Configuration

Copy `.env.example` to `.env.local`. `NEXT_PUBLIC_*` values are read **at build time**; the others are Worker secrets.

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Public address (defaults to `https://sandeepbkadam.com`) |
| `NEXT_PUBLIC_ALLOW_INDEXING` | `true` opens `robots.txt` and removes `noindex`. Leave unset until launch |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Turnstile widget key (public) |
| `TURNSTILE_SECRET_KEY`, `RESEND_API_KEY`, `CONTACT_FROM_EMAIL` | Contact form secrets |
| `NEXT_PUBLIC_ASSISTANT` | `on` shows the assistant launcher (off by default) |

For local testing, Cloudflare publishes dummy Turnstile keys, listed in `.env.example`.

## Hosting

Cloudflare Workers with static assets, built from Git on every push. Setup steps, the launch checklist, free-tier limits and alternatives are in [`HOSTING.md`](./HOSTING.md).

## Before launch

- Set `NEXT_PUBLIC_SITE_URL` and `NEXT_PUBLIC_ALLOW_INDEXING=true` as Cloudflare **build** variables, then redeploy.
- Verify the sending domain in Resend and send a real test message through the form.
- Confirm the uptime figure on the platform page and review both résumé PDFs for outdated details.
