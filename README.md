# DentiqFlow

A MERN-stack rebuild of the Ivora Dental home page, in the DentiqFlow brand (deep-teal variant of the same design system).

## Stack

- **Client:** React 19 + Vite + TypeScript, React Router, GSAP + ScrollTrigger, Lenis, Three.js via React Three Fiber, CSS Modules with design tokens
- **Server:** Node + Express + TypeScript, Mongoose, Zod, Helmet, CORS, express-rate-limit
- **Database:** MongoDB (local)

## Getting started

Prerequisites: Node 20+, MongoDB running locally on `mongodb://127.0.0.1:27017`.

```bash
npm install
npm run dev        # client http://localhost:5173 + API http://localhost:5000
```

Useful scripts:

| Command | What it does |
| --- | --- |
| `npm run dev` | Runs API (`server` workspace) and Vite client together |
| `npm run dev:client` | Client only |
| `npm run dev:server` | API only |
| `npm run build` | Type-check + production build for client and server |
| `npm run seed` | Seed MongoDB content collections (added with Phase 4+) |

Server env lives in `server/.env` (see `server/.env.example`).

## Build progress

| # | Home page element | Status |
| --- | --- | --- |
| 0 | Foundation: tokens, fonts, smooth scroll, UI primitives, API health | Done |
| 1 | Navigation bar (sticky, logo, full-screen expanding menu, focus trap) | Done |
| 2 | Hero (sticky scroll-scrub, 3D tooth + plaque, kinetic word, pill, trust row) | Done |
| 3 | Intro / About strip (pinned stage, scrub-lit statement, glass-caption photo, team row, promise pills) | Done |
| 4 | Treatments (four cards, consultation, horizontal scrolling) | Done |
| 5 | Technology (scan, digital plan, crown fitting) | Done |
| 6 | Results (before/after slider) | Next |
| 7 | Patient stories | Planned |
| 8 | FAQ | Planned |
| 9 | Booking (form + API + MongoDB) | Planned |
| 10 | Footer | Planned |
| 11 | Polish, SEO, accessibility, performance | Planned |

## Design tokens

All colours, radii, spacing and breakpoints live in `client/src/styles/tokens.css`.

- Accent: `#0B7A75` (deep teal) / `#075E5A` (gradient end) / `#E3F2F0` (tint)
- Ink `#0A1020`, grey `#566174`, page background `#EDF1F6`
- Fonts: Switzer (self-hosted) + Geist Mono (self-hosted)
- Breakpoints follow the reference: desktop `>= 1200`, tablet `810–1199`, phone `<= 809`

## Structure

```
client/
  public/fonts/            self-hosted Switzer + Geist Mono
  public/images/           local studio, avatar and treatment photos
  src/
    components/ui/         Button, Eyebrow, Icons
    components/layout/     Navbar (bar + expanding menu)
    sections/Hero/         Hero, ToothCanvas (R3F + WebGL fallback), ToothScene
    sections/About/        About (pinned intro strip + scroll-lit statement)
    sections/Treatments/   Scrollable treatment cards and consultation prompt
    sections/Technology/   Three-step treatment process
    content/home.ts        typed content for the home page
    hooks/                 useReducedMotion, useFitText
    lib/                   gsap, lenis smooth-scroll helpers
    pages/                 HomePage, StubPage (placeholder routes)
    styles/                fonts.css, tokens.css, global.css
server/
  src/index.ts             Express bootstrap + MongoDB connection
  src/routes/health.ts     GET /api/health
```

Treatment photos: [implants](https://www.pexels.com/photo/6627578/) and
[veneers](https://www.pexels.com/photo/3762453/) from Pexels;
[aligners](https://images.unsplash.com/photo-1609840114035-3c981b782dfe) and
[family care](https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9) from Unsplash.

Technology photos: [scan](https://www.pexels.com/photo/6528862/) and
[craft](https://www.pexels.com/photo/6627592/) from Pexels;
[planning](https://images.unsplash.com/photo-1606811841689-23dfddce3e95) from Unsplash.
