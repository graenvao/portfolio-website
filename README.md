# Revo Portfolio

Fullstack portfolio website for **Muhammad Revo Akbar Alrasyid**, Bioengineering
student at Dalian University of Technology. Built with Next.js (App Router) and
TypeScript, with plain CSS. Content comes from `profile-data.json` (compiled
from CV, GitHub, and LinkedIn).

## Features

- General premium one-page portfolio: sticky identity column, selected work
  index, about and capabilities, experience, education, awards, and contact.
- **Light and dark mode**: header toggle, respects `prefers-color-scheme` on
  first visit, persists the choice in `localStorage`, no flash on load.
- **Live GitHub data**: the server fetches public repos for
  [graenvao](https://github.com/graenvao) from the GitHub API (cached 1 hour)
  and enriches the curated project cards with language, stars, and last
  updated date. If the API fails or rate-limits, the page gracefully falls
  back to the static data in `profile-data.json`.
- **Contact form**: posts to `/api/contact`, which validates input. If
  `FORMSPREE_ENDPOINT` is set, submissions are forwarded there; otherwise the
  API honestly tells visitors to email directly instead of faking a send.
- **Admin dashboard** at `/dashboard`: a simple overview of profile content,
  projects, GitHub repo stats/links, and contact-form status. Protected by an
  `ADMIN_PASSWORD` environment variable with an httpOnly cookie session
  (`/api/admin/login`, `/api/admin/logout`). If `ADMIN_PASSWORD` is not set,
  the dashboard stays locked and shows setup instructions; no admin content is
  exposed publicly.

## Run locally

```bash
npm install
cp .env.example .env.local   # then set ADMIN_PASSWORD in .env.local
npm run dev
```

Open http://localhost:3000 for the site and http://localhost:3000/dashboard
for the admin dashboard.

Production build check:

```bash
npm run build
npm start
```

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `ADMIN_PASSWORD` | To unlock `/dashboard` | Password for the admin dashboard login. Use a strong, unique password. Changing it invalidates existing sessions. |
| `FORMSPREE_ENDPOINT` | No | Formspree form endpoint (e.g. `https://formspree.io/f/your-form-id`) that receives contact-form submissions. If unset, visitors are told to email directly. |

Never commit real values; `.env.local` is gitignored. See `.env.example`.

## Deploy

Live at https://graenvao.netlify.app/ (Netlify auto-deploys from the GitHub
repo). Vercel also works:

1. Push this project to a GitHub repository.
2. Go to [vercel.com](https://vercel.com), sign in with GitHub, and click
   **Add New → Project**.
3. Import the repository. Vercel auto-detects Next.js; keep the default build
   settings (`npm run build`). No env vars are required for the public site
   to work.
4. Optional but recommended: in **Settings → Environment Variables**, add
   `ADMIN_PASSWORD` (to unlock `/dashboard`) and `FORMSPREE_ENDPOINT` (to
   receive contact-form messages), then redeploy.
5. Click **Deploy**. Your site gets a free `*.vercel.app` URL; every push to
   the main branch redeploys automatically.

The Vercel Hobby plan is free for personal projects like this portfolio.

## Project structure

```
profile-data.json          # Single source of truth for profile content
src/
  app/
    page.tsx               # Portfolio home page (server component)
    dashboard/page.tsx     # Password-protected admin overview
    api/contact/route.ts   # Contact form endpoint
    api/admin/login/route.ts
    api/admin/logout/route.ts
    layout.tsx
    globals.css
  components/
    ContactForm.tsx
    AdminLogin.tsx
    AdminLogout.tsx
  lib/
    profile.ts             # Typed access to profile-data.json
    github.ts              # Server-side GitHub API fetch with fallback
    auth.ts                # Admin password + cookie session helpers
```

## Design (2026-12-16)

The approved Particles design (GSAP + ScrollTrigger + Motion + Lenis, particle
DNA helix) is served at `/` embedded fullscreen from
`public/portfolio.html` (a rewrite to the static file 404s on Netlify), a single self-contained HTML file. `/dashboard` and
`/api/*` remain Next.js routes. `profile-data.json` stays the content source
for future auto-updates; when content changes, regenerate `public/portfolio.html`
from it so the design and data stay in sync.
