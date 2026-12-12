# Vishal Jatav — Full-Stack Software Engineering Portfolio

[![React](https://img.shields.io/badge/React-19.1.1-61dafb?style=flat-square&logo=react)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-7.1.2-646cff?style=flat-square&logo=vite)](https://vitejs.dev/)
[![Express](https://img.shields.io/badge/Express-4.19.2-000000?style=flat-square&logo=express)](https://expressjs.com/)
[![Node.js](https://img.shields.io/badge/Node.js-20+-339933?style=flat-square&logo=node.js)](https://nodejs.org/)
[![License](https://img.shields.io/badge/License-Apache--2.0-blue?style=flat-square)](LICENSE)
[![Live Site](https://img.shields.io/badge/Vercel-Live-black?style=flat-square&logo=vercel)](https://port-folio-psi-coral.vercel.app/)

A full-stack software engineering portfolio and content management system built for **Vishal Jatav** (MCA candidate at MANIT Bhopal). The application pairs a decoupled **React 19 + Vite** single-page frontend on Vercel with a layered **Node.js + Express + MongoDB Atlas** REST API hosted on Render.

---

## Live Deployment

- **Portfolio:** [https://port-folio-psi-coral.vercel.app/](https://port-folio-psi-coral.vercel.app/)
- **Source Repository:** [https://github.com/vishaljatav777/PortFolio](https://github.com/vishaljatav777/PortFolio)

---

## Technology Stack

- **Frontend:** React `19.1.1`, React Router `7.18.7`, Vite `7.1.2`, Three.js (`0.187.0` + Draco geometry decompression), OGL, Motion, React Icons, modular CSS custom properties (dark and light themes), Vercel Analytics & Speed Insights.
- **Backend:** Node.js `>=20`, Express `4.19.2`, Mongoose `9.13.4`, Nodemailer `10.6.6`, Helmet `7.1.0`, CORS, `express-rate-limit`, `dotenv`.
- **Database:** MongoDB Atlas (with automatic read fallback to static defaults when the database is unavailable).
- **Quality & CI:** ESLint 9/10 flat configs, `node --test` + Supertest (backend), Vitest + Testing Library + jsdom (frontend), GitHub Actions CI ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)).

---

## Features

- **Multi-Page Portfolio SPA:** Dedicated routes (`/`, `/about`, `/education`, `/skills`, `/projects`, `/achievements`, `/contact`, `/resume`, and custom `404` / HTTP error views) with per-route SEO metadata, canonical tags, `robots.txt`, and `sitemap.xml`.
- **Interactive Hero Visuals:** Optional hardware-adaptive Three.js WebGL car showcase (`DriftCarExperience`) with Draco decoding, progressive quality tiers, reduced-motion handling, and a non-blocking initial preloader.
- **Dynamic CMS Integration & Fallback:** Public routes load published portfolio data via `GET /api/portfolio` (with 60-second in-memory backend caching and graceful offline fallback).
- **Projects Showcase & Media Modal:** Category filter (`All` / `Featured`), client-side search, multi-image galleries, and modal video previews (YouTube/Vimeo/MP4) with protocol validation.
- **Resume Viewer:** Embedded Google Drive preview with timeout/offline detection, external view link, and PDF download support.
- **Contact Form:** Client + server bounds validation, honeypot spam trap, pooled SMTP notifications, and durable `201`/`503` delivery semantics with `mailto:` fallback on failure.
- **Visitor Analytics & Ratings:** Privacy-preserving total/unique/active visitor counters via keyed HMAC hashes and interactive 1–5 star rating aggregation excluding moderation-rejected entries.
- **Private Admin Dashboard (`/admin`):** Authenticated CMS management for profile, projects, skills, education, experience, achievements, resume configuration, contact inbox, rating moderation, password rotation, and session revocation.

---

## Repository Architecture

```text
Portfolio/
├── .github/workflows/ci.yml      # Lint, test, and production build CI workflow
├── frontend/                     # React 19 + Vite SPA (deployed on Vercel)
│   ├── public/                   # Static assets (draco/, models/, projects/*.webp, Resume.pdf, SEO files)
│   ├── src/
│   │   ├── assets/               # Optimized WebP portrait assets
│   │   ├── components/           # Admin console, error pages, modals, layout chrome, animations, hero canvas
│   │   ├── constants/            # API base URL helper, route metadata, navigation links
│   │   ├── context/              # ThemeContext, PortfolioContentContext, AuthContext
│   │   ├── data/                 # Offline fallback portfolio content modules
│   │   ├── hooks/                # Custom hooks (useAdminAuth, usePortfolioContent, usePageMeta, useTheme, etc.)
│   │   ├── motion/               # Centralized animation timing and spring presets
│   │   ├── pages/                # Route-level page views & Admin console pages
│   │   ├── sections/             # Portfolio page sections (Hero, About, Education, Skills, Projects, Achievements, Contact)
│   │   ├── services/             # Centralized fetch clients (api.js, adminService.js, portfolioService.js, etc.)
│   │   ├── styles/               # Design tokens (variables.css) and global base rules
│   │   ├── test/                 # Vitest + Testing Library unit and integration suites
│   │   └── utils/                # Validators, HTTP error sanitizer, media helpers, icon registry, Drive URL resolver
│   ├── index.html
│   ├── vercel.json               # First-party /api/* proxy rewrite, SPA fallback, CSP & security headers
│   └── vite.config.js            # Vite config, /api dev proxy, chunk splitting, Vitest setup
├── backend/                      # Express REST API (deployed on Render / Docker)
│   ├── scripts/
│   │   ├── provisionAdmin.js     # Interactive or one-time CLI admin provisioning & password reset
│   │   ├── seedPortfolioContent.js # Non-destructive idempotent CMS seeder (canonical)
│   │   └── seedProjects.js       # Legacy project-only upsert script
│   ├── src/
│   │   ├── config/               # Environment normalization (env.js) & Mongoose lifecycle (db.js)
│   │   ├── constants/            # Canonical backend fallback records (portfolioDefaults.js, projects.js)
│   │   ├── controllers/          # HTTP request/response handlers
│   │   ├── middleware/           # Auth/CSRF/Origin guards, rate limiters, access logger, error normalization
│   │   ├── models/               # Mongoose schemas and TTL indexes
│   │   ├── routes/               # Express routers mounted under /api
│   │   ├── services/             # Business logic, caching, scrypt auth, SMTP email, analytics, ratings
│   │   ├── utils/                # AppError, scrypt password hashing, strict ObjectId, CORS origin, sanitizers
│   │   ├── validators/           # Request validation & XSS/protocol filtering
│   │   ├── app.js                # Express app configuration & middleware pipeline
│   │   └── server.js             # Server bootstrap & SIGTERM/SIGINT graceful shutdown
│   ├── tests/                    # Node test runner unit & Supertest integration suites
│   ├── Dockerfile
│   └── eslint.config.js
├── .editorconfig                 # Consistent UTF-8 and LF formatting rules
├── .env.example                  # Documented environment variable placeholders
├── .gitignore                    # Secret, dependency, build, and artifact exclusions
├── LICENSE                       # Apache License 2.0
├── package.json                  # Monorepo workspace scripts
├── README.md
└── render.yaml                   # Render web service Blueprint
```

---

## Database Architecture

The MongoDB layer defines 16 Mongoose models under `backend/src/models/`:

- **CMS Content:** `PortfolioProfile`, `Project`, `Skill`, `Education`, `Experience`, `Achievement`, `ResumeConfig`. Draft/hidden records (`status === 'draft'` or `isVisible === false`) are excluded from public endpoints.
- **Public Interactions:** `Contact` (stores keyed `ipHash` with `select: false` rather than raw IP addresses), `WebsiteRating` (`pending` / `approved` / `rejected` moderation status, `raterHash`, `ipHash` with `select: false`).
- **Privacy Analytics:** `VisitorStat`, `VisitorSession` (180-second TTL index), `VisitorIdentity` — keyed HMAC-SHA256 digests derived from `ANALYTICS_SALT`.
- **Admin Security:** `AdminUser` (`scrypt` password hashes + `tokenVersion`), `AdminSession` (HMAC session & CSRF hashes + `expiresAt` TTL index + hashed IP digest), `AdminLoginThrottle` (per-`(email, ip)` lockout bucket with TTL index), and `AdminAuditLog` (90-day TTL retention index).

---

## REST API Reference

All endpoints are served under `/api` (proxied seamlessly from `https://port-folio-psi-coral.vercel.app/api/*` via [`frontend/vercel.json`](frontend/vercel.json)):

### Public Endpoints

| Method | Endpoint | Purpose |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Service health check and database connection status (`200`) |
| `GET` | `/api/portfolio` | Published CMS snapshot (profile, projects, skills, education, experience, achievements, resume) |
| `GET` | `/api/projects` | Published/visible projects list (`?featured=true` supported) |
| `GET` | `/api/projects/:id` | Single visible project by slug `id` or 24-hex ObjectId |
| `POST` | `/api/contact` | Validates/sanitizes inquiry, enforces honeypot, saves and dispatches SMTP email |
| `GET` | `/api/analytics/visitors` | Approximate total, unique, and active visitor telemetry |
| `POST` | `/api/analytics/visit` | Registers an anonymous browser visit session |
| `POST` | `/api/analytics/heartbeat` | Updates active session TTL without double-counting visits |
| `GET` | `/api/ratings` | Public rating average, total count, and distribution (excluding `rejected` ratings) |
| `POST` | `/api/ratings` | Records 1–5 star rating with signed `HttpOnly` receipt cookie and per-network quota |

### Protected Admin Endpoints (`/api/admin/*`)

| Method | Endpoint | Purpose |
| :--- | :--- | :--- |
| `POST` | `/api/admin/auth/login` | Authenticates admin credentials, sets `HttpOnly` session cookie, returns `csrfToken` |
| `GET` | `/api/admin/auth/me` | Verifies active cookie session and returns admin metadata + CSRF token |
| `POST` | `/api/admin/auth/logout` | Revokes active `AdminSession` and clears session cookie |
| `POST` | `/api/admin/auth/change-password` | Verifies current password, updates hash, increments `tokenVersion`, rotates session |
| `POST` | `/api/admin/auth/revoke-all` | Increments `tokenVersion` and revokes all active sessions globally |
| `GET` | `/api/admin/overview` | Content counts, unread/pending inbox badges, and recent audit logs |
| `GET` / `PUT` | `/api/admin/profile` & `/api/admin/resume` | Manage primary profile and resume URL configuration |
| `GET` / `POST` / `PUT` / `PATCH` / `DELETE` | `/api/admin/projects`, `/skills`, `/education`, `/experience`, `/achievements` | Full CMS CRUD with server-side validation and cache invalidation |
| `GET` / `PATCH` / `DELETE` | `/api/admin/contacts`, `/api/admin/ratings` | Inquiry status management and rating moderation (`approved` / `rejected`) |

---

## Authentication & Security Model

- **First-Party Session Cookies:** Vercel's `/api/*` rewrite proxies requests first-party to Render, enabling host-only `HttpOnly`, `Secure` (in strict production), `SameSite=Lax`, `Path=/api/admin` cookies compatible across desktop Chrome, Android Chrome, and iOS Safari ITP.
- **Session Verification:** `AuthContext` validates login persistence via `GET /api/admin/auth/me` rather than trusting the login JSON response alone, separating `401` session rejections from network failures.
- **CSRF & Origin Enforcement:** State-changing admin endpoints validate both `X-CSRF-Token` (constant-time SHA-256 comparison bound to the session) and allowlisted `Origin`/`Referer` headers (`requireAdminOrigin`).
- **Brute-Force Protection Without Lockout DoS:** Failed admin logins are throttled in `AdminLoginThrottle` per keyed `HMAC(email + ip)` bucket (`5` failures -> `15m` lock -> `429`), preventing attackers from locking out the administrator's legitimate network, paired with `express-rate-limit` per IP.
- **Strict Input & Error Handling:** Enforces 24-hex ObjectId checks (`isStrictObjectId`), rejects empty `PATCH` payloads, blocks unsafe URL protocols (`javascript:`, `data:`), normalizes `CastError`/`ValidationError` safely, and hides stack traces in production.
- **Secret Hygiene:** No public admin signup route exists; initial credentials are provisioned via interactive CLI (`provisionAdmin.js`), and production environments fail closed (`503`) if `ADMIN_SESSION_SECRET` (`>=32` chars) or `ANALYTICS_SALT` (`>=24` chars, non-default) are missing.

---

## Environment Configuration

Copy [`.env.example`](.env.example) to `.env` for local development (`.env` is gitignored and never committed):

| Variable | Side | Purpose |
| :--- | :--- | :--- |
| `VITE_API_URL` | Frontend | API base URL (`http://localhost:5000/api` locally; `/api` on Vercel production proxy) |
| `VITE_RESUME_URL` | Frontend | Fallback Google Drive URL or PDF path for resume display |
| `PORT` | Backend | Express listen port (default `5000`) |
| `NODE_ENV` | Backend | Runtime environment (`development` / `production`) |
| `TRUST_PROXY_HOPS` | Backend | Reverse-proxy hop count for `req.ip` (`1` local/direct, `2` behind Vercel -> Render) |
| `CORS_ORIGIN` | Backend | Comma-separated allowlisted frontend origins |
| `ADMIN_SESSION_SECRET` | Backend | >= 32-character CSPRNG secret for session/CSRF/throttle HMACs |
| `ADMIN_SESSION_TTL_MS` | Backend | Admin session lifetime in milliseconds (default `43200000` / 12h) |
| `ADMIN_COOKIE_SAME_SITE` | Backend | Cookie `SameSite` policy (`lax` recommended with Vercel `/api/*` rewrite) |
| `ANALYTICS_SALT` | Backend | Unique >= 24-character salt for visitor, rating cookie, and IP HMAC digests |
| `MONGODB_URI` | Backend | Restricted MongoDB Atlas connection string (`readWrite` scoped to portfolio DB) |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `CONTACT_EMAIL_TO` | Backend | SMTP configuration for contact notification emails |
| `RATE_LIMIT_WINDOW_MS`, `RATE_LIMIT_MAX_REQUESTS` | Backend | Global API rate-limit window and request cap |

---

## Local Development, Seeding & Testing

### 1. Install Dependencies
```bash
npm --prefix frontend install
npm --prefix backend install
```

### 2. Optional Database Seeding & Admin Provisioning
```bash
# Seed empty CMS collections safely without overwriting customized records
npm --prefix backend run seed:cms

# Provision or rotate an administrator account interactively in MongoDB
npm --prefix backend run provision:admin
```

### 3. Run Development Servers
```bash
# Terminal 1 — Backend REST API (http://localhost:5000)
npm run dev:backend

# Terminal 2 — Frontend Vite Dev Server (http://localhost:5173)
npm run dev
```

### 4. Lint, Test & Build
```bash
# Run ESLint across frontend & backend
npm run lint

# Run backend (node --test) and frontend (Vitest) test suites
npm test

# Build optimized frontend bundle to frontend/dist/
npm run build
```

---

## Deployment Architecture

- **Frontend (Vercel):** Configured via [`frontend/vercel.json`](frontend/vercel.json) (`Root Directory: frontend`). Routes `/api` and `/api/:path*` to `https://portfolio-ordk.onrender.com/api/:path*` before the SPA `/index.html` fallback, and applies strict CSP, HSTS, `X-Frame-Options`, and cache headers. Set `VITE_API_URL=/api` in Vercel Project Settings.
- **Backend (Render / Docker):** Configured via [`render.yaml`](render.yaml) (`rootDir: backend`) and [`backend/Dockerfile`](backend/Dockerfile). Configure `MONGODB_URI`, `ADMIN_SESSION_SECRET`, `ANALYTICS_SALT`, `ADMIN_COOKIE_SAME_SITE=lax`, `TRUST_PROXY_HOPS=2`, `CORS_ORIGIN`, and `SMTP_*` in Render Environment Variables.

---

## Architecture & Engineering Decisions

- **ESM JavaScript Stack Across Monorepo:** Preserves native Node.js `20+` and Vite ESM module parity across `frontend/` and `backend/`, relying on explicit validators, schemas, and automated tests rather than introducing a build-time TypeScript transpilation layer.
- **First-Party Vercel API Proxy:** Proxying `/api/*` through Vercel avoids third-party cookie rejections in Safari ITP, Chrome Incognito, and Firefox ETP without relaxing `HttpOnly`, `Secure`, `SameSite=Lax`, or `X-CSRF-Token` checks.
- **Dedicated Node Host for Express:** Running Express continuously on Render preserves pooled MongoDB connections and stateful rate limiters rather than cold-starting serverless functions per request.
- **Durable Contact Delivery (`201` vs `503`):** Contact submissions require at least MongoDB persistence or awaited SMTP delivery to succeed before returning `201`, avoiding false confirmations when both backing stores are offline.
- **Public WebP Media Alignment:** Project screenshots live in `frontend/public/projects/*.webp` so CMS records and offline fallback arrays resolve identical image paths cleanly.

---

## Third-Party Attributions & License

- **Repository License:** Licensed under the [Apache License 2.0](LICENSE).
- **3D Showcase Model ([`frontend/public/models/ATTRIBUTION.md`](frontend/public/models/ATTRIBUTION.md)):** Incorporates *"BMW M4 Competition M Package"* (`https://skfb.ly/oyM8P`) by **SRT Performance™**, licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), with runtime material calibration, studio HDRI lighting, and bounding-box scaling in `frontend/src/components/hero/carModelLoader.js`. *(BMW, M4, and M-Series are trademarks of Bayerische Motoren Werke AG; used purely as an independent portfolio visual showcase with no affiliation or endorsement.)*
- **Draco Geometry Decoder (`frontend/public/draco/`):** Bundles Google's Draco WebAssembly/JavaScript decoders licensed under [Apache License 2.0](https://github.com/google/draco/blob/master/LICENSE).
- **Core Open-Source Packages:** Built with React, React Router, Vite, Express, Mongoose, Nodemailer, Three.js, OGL, Motion, React Icons, Supertest, and Vitest under their respective permissive open-source licenses.
