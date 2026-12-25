# Sandeep Kadam portfolio

Next.js App Router, TypeScript and Tailwind portfolio project. Start with `npm install` and `npm run dev`; visit `http://localhost:3000`. Run `npm run check:content`, `npm run typecheck`, and `npm run build` before sharing a preview.

## Local Docker preview

With Docker Desktop running, start the live-reloading development container with `docker compose up --build` and open `http://localhost:3001`. The project folder is mounted into the container, so code changes appear immediately. Stop it with `docker compose down`. Keep `.env` in the project folder for local use; `.dockerignore` prevents it from being copied into the image.

## Content

Edit the JSON files in `content/`. `projects.json` drives all four case studies and architecture flows. `experience.json`, `more-work.json`, `writing.json` and `publications.json` drive their pages. Keep `FACTS.md` aligned with the supplied prompt and resumes. Only add numerical claims when the source is recorded there. Put real writing in `writing.json`; the section already hides itself when the list is empty.

The resume PDFs in `public/resumes/` are website copies with the personal phone number and Gmail address redacted. Update these copies only after checking the privacy exclusions. The original resumes were not edited.

## Environment

Copy `.env.example` to `.env.local` for local integration setup. The public contact form requires a Cloudflare Turnstile site key, its server secret, a Resend API key, and a verified sender address. Without these settings, the mailto fallback stays available and the server rejects form delivery.

The assistant uses the Gemini Interactions API and requires the server-only `GEMINI_API_KEY`; `GEMINI_MODEL` defaults to `gemini-3.8-flash`. Responses stream with server-side storage disabled and are limited to 350 output tokens. In production, configure Upstash Redis REST credentials (`KV_REST_API_URL` and `KV_REST_API_TOKEN`) so per-visitor and daily global request limits work across serverless instances. `ASSISTANT_DAILY_REQUEST_LIMIT` sets the daily global request ceiling; source context is capped. These limits bound usage by requests and tokens, not an exact currency amount. The local preview uses an in-memory limit. No visitor question or raw IP is stored by this app; the visitor address is hashed only for the rate-limit key. Provider terms still govern requests sent to Google, Cloudflare and Resend.

Set `NEXT_PUBLIC_SITE_URL` to the preview URL before preview deployment. Indexing is disabled unless `NEXT_PUBLIC_ALLOW_INDEXING=true`. No deployment settings point at the existing live domain. Hosting is on Cloudflare (static files plus one small Worker for the contact form); see `HOSTING.md` for the full free-tier plan. The assistant launcher stays hidden until `NEXT_PUBLIC_ASSISTANT=on`.

## Before publication

The source prompt asks Sandeep to confirm the 99% uptime wording, that the talks were delivered, and publication titles before publication. These pages use the sourced counts and do not list publication titles. The privacy exclusions also omit personal contact details from the published resumes.
