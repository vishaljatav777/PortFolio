# AI Changelog

## 2026-12-03 — Multi-Page React Router Upgrade (Phases 1–5)
- **Task:** Converted the single-page portfolio into a 7-route multi-page React Router application (`/`, `/about`, `/education`, `/skills`, `/projects`, `/achievements`, `/contact`, plus custom `404`), separated `HomePage` into Hero + Engineering Focus + 3-project preview + CTA, added filter/loading/empty/retry states on `Projects`, accessible route transitions & focus restoration in `Layout`, and per-route SEO/canonical metadata (`usePageMeta`, `robots.txt`, `sitemap.xml`).
- **Files Created/Modified:** `frontend/package.json`, `frontend/package-lock.json`, `frontend/index.html`, `frontend/vercel.json`, `frontend/public/{robots.txt,sitemap.xml}`, `frontend/src/{App.jsx,App.css,constants/index.js}`, `frontend/src/components/{common/Button.jsx,layout/Header.jsx,layout/Layout.jsx}`, `frontend/src/hooks/usePageMeta.js`, `frontend/src/pages/*`, `frontend/src/sections/{About.jsx,Education.jsx,Skills.jsx,Projects.jsx,Projects.css,Achievements.jsx,Contact.jsx,Hero.jsx}`, `frontend/src/data/projectsData.js`, `frontend/src/test/{Header.test.jsx,Projects.test.jsx,AppRoutes.test.jsx}`, `.ai/*`.
- **Checks Executed:** `frontend/vercel.json` valid JSON; `npm run lint` (`frontend` + `backend` passed); `npm test` (backend `11` passed / `1` skipped because SMTP env is configured, frontend `13/13` passed across `5` files); `npm run build` (`vite build` succeeded in `4.18s`, `100` modules, `index-CDy05DiA.js` `271.40 kB`).
- **Remaining Issues:** Changes are uncommitted locally; user must approve commit/push and Vercel deploy to verify all 7 live routes on `https://port-folio-psi-coral.vercel.app/`.

## 2026-12-03 — Single Root .env, Duplicate Cleanup, & Hide API Details in Code
- **Task:** Consolidated to a single root `.env` / `.env.example`, removed duplicate `frontend/README.md`, `frontend/.gitignore`, `frontend/.env`, and `frontend/.env.example`, moved `vercel.json` to `frontend/vercel.json`, removed hardcoded API URLs/emails/route maps from source code, and normalized `VITE_API_URL` `/api` suffix handling.
- **Files Created/Modified/Removed:**
  - Removed: `frontend/.env`, `frontend/.env.example`, `frontend/README.md`, `frontend/.gitignore`
  - Moved: `vercel.json` -> `frontend/vercel.json`
  - Modified: `.gitignore`, `README.md`, `frontend/vite.config.js`, `frontend/src/constants/index.js`, `frontend/src/services/{api.js,projectService.js}`, `frontend/src/sections/Contact.css`, `frontend/src/test/helpers.test.js`, `backend/src/config/env.js`, `backend/src/app.js`, `backend/src/controllers/healthController.js`, `backend/src/services/emailService.js`, `backend/tests/integration/api.test.js`, `.ai/*`
- **Reason for Change:** User requested a single `.env` outside `frontend/` and `backend/`, zero API metadata/hardcoded endpoints in code, and removal of duplicate files.
- **Important Decisions:** Parsed only `VITE_*` keys from root `.env` in `frontend/vite.config.js` (`readRootViteEnv`) instead of `envDir: '..'` / `loadEnv` so backend `NODE_ENV=development` never forces React into dev-mode builds.
- **Checks Executed:** `npm run lint` (`frontend` + `backend` passed), `npm test` (backend `11` passed / `1` skipped because SMTP is configured in `.env`, frontend `8/8` passed across `4` files), and `npm run build` (`vite build` succeeded in `5.51s`, `index-usbnbIou.js` `224.61 kB`, `hasDevWarning: false`).
- **Remaining Issues:** Changes are uncommitted locally; user should push when ready and ensure Render has `NODE_ENV=production`, `CORS_ORIGIN`, and `MONGODB_URI`.

## 2026-12-02 — Fix Vercel Build Configuration (`vercel.json`)
- **Task:** Fixed Vercel `BUILD_UTILS_SPAWN_1` (`cd: frontend: No such file or directory`) when deploying with Vercel `Root Directory: frontend`, and added SPA fallback `rewrites`.
- **Files Modified:** `vercel.json`, `.ai/CHANGELOG_AI.md`.
- **Reason for Change:** Vercel runs inside `frontend/` when `Root Directory` is `frontend`, so `buildCommand` must be `npm run build` and `outputDirectory` must be `dist`.
- **Checks Executed:** `vercel.json` JSON validation, `npm --prefix frontend run lint` (passed), `npm --prefix frontend run test` (`7/7` passed across `4` test files), and `npm --prefix frontend run build` (`vite build` succeeded in `2.08s`).
- **Remaining Issues:** Changes are uncommitted locally; user must commit/push to `origin/main` and set `VITE_API_URL=https://portfolio-ordk.onrender.com/api` in Vercel.

## 2026-12-02 — Consolidate Documentation to Single Root README.md
- **Task:** Removed duplicate `frontend/README.md` and `backend/README.md`, consolidating API schema details into root `README.md`.
- **Files Modified/Removed:** Removed `frontend/README.md` and `backend/README.md`; updated `README.md`, `.ai/PROJECT_CONTEXT.md`, `.ai/CHANGELOG_AI.md`.
- **Reason for Change:** User requested a single `README.md` at repository root.
- **Checks Executed:** Verified zero remaining references to removed README files and checked `git status -sb`.
- **Remaining Issues:** None.

## 2026-12-02 — Phase 10 Deployment & Documentation
- **Task:** Added backend production deployment manifests (`backend/Dockerfile`, `backend/.dockerignore`, `render.yaml`), GitHub Actions CI workflow (`.github/workflows/ci.yml`), Node `engines` constraints (`>=20.0.0`), and updated root/frontend/backend documentation.
- **Files Created/Modified:**
  - Created: `backend/Dockerfile`, `backend/.dockerignore`, `render.yaml`, `.github/workflows/ci.yml`
  - Modified: `package.json`, `backend/package.json`, `frontend/package.json`, `README.md`, `frontend/README.md`, `backend/README.md`, `.ai/*`
- **Reason for Change:** Make full-stack deployment reproducible across Vercel + Render/Docker with automated CI checks and up-to-date docs.
- **Checks Executed:** `npm run lint` (`frontend` + `backend` passed), `npm test` (backend `12/12` passed, frontend `7/7` passed), `npm run build` (`vite build` succeeded in `6.71s`, `77` modules).
- **Remaining Issues:** Changes remain uncommitted locally awaiting user git commit/push approval; live DB `npm run seed:backend` remains optional per user preference.

## 2026-12-02 — Phase 9 Testing & Quality Assurance
- **Task:** Added backend unit + Supertest API integration tests (`node:test`) and frontend unit + component tests (`vitest` + `@testing-library/react` + `jsdom`), wired to root `npm test`.
- **Files Created/Modified:**
  - Created: `backend/tests/unit/sanitizeAndValidator.test.js`, `backend/tests/integration/api.test.js`, `frontend/src/test/{setup.js,helpers.test.js,Header.test.jsx,Projects.test.jsx,Contact.test.jsx}`
  - Modified: `package.json`, `backend/package.json`, `frontend/package.json`, `frontend/vite.config.js`
- **Reason for Change:** Establish automated regression coverage for API endpoints, sanitization/validation, durable contact semantics, navigation accessibility, project rendering, and contact form flows.
- **Checks Executed:** `npm test` (backend: `12/12` passed across `3` suites; frontend: `7/7` passed across `4` test files), `npm run lint` (`frontend` + `backend` passed), `npm run build` (`vite build` succeeded in `4.35s`).
- **Remaining Issues:** Phase 10 (deployment manifests & documentation sync) pending.

## 2026-12-02 — Phase 8 Security & Performance
- **Task:** Optimized all raster images to WebP (-92.6% payload) with explicit dimensions & `loading="lazy"`/`decoding="async"`, moved Google Fonts from render-blocking CSS `@import` to HTML `<link rel="preconnect">`, added custom SVG favicon + OpenGraph/Twitter/canonical/JSON-LD SEO metadata, configured Vite vendor/icon chunk splitting, and added HTTP security + cache headers in `vercel.json`.
- **Files Created/Modified:**
  - Created: `frontend/public/favicon.svg`, `frontend/src/assets/images/*.webp`, `frontend/public/projects/*.webp`
  - Removed: superseded `.png`/`.jpg` duplicates and `frontend/public/vite.svg`
  - Modified: `frontend/index.html`, `frontend/src/styles/index.css`, `frontend/vite.config.js`, `frontend/src/sections/{Hero.jsx,About.jsx,Projects.jsx}`, `frontend/src/data/projectsData.js`, `backend/src/constants/projects.js`, `vercel.json`
- **Reason for Change:** Cut image transfer size, prevent CLS/render blocking, improve SEO/sharing previews, and harden production static hosting headers.
- **Checks Executed:** `npm run lint` (`frontend` + `backend` passed) and `npm run build` (`vite build` succeeded in 3.54s, 77 modules; images converted from 979.5 KB to 72.9 KB total WebP).
- **Remaining Issues:** Phase 9 (automated test suites) and Phase 10 (deployment & documentation) pending.

## 2026-12-02 — Phase 7 UI/UX & Responsiveness
- **Task:** Fixed WCAG AA contrast tokens (`--text-muted`, `--text-on-accent`), added global `:focus-visible` & skip-to-content link, made mobile drawer accessible (`aria-expanded`, `Escape`/outside click, hidden visibility when closed) with active section highlighting, added `prefers-reduced-motion`, passive scroll listener on `ScrollToTopButton`, responsive 16:10 project card media & status note, and cleaned `achievementsData.js` copy.
- **Files Modified:** `frontend/src/App.jsx`, `frontend/src/styles/{variables.css,index.css}`, `frontend/src/components/common/Button.css`, `frontend/src/components/layout/{Header.jsx,Header.css,Footer.css}`, `frontend/src/sections/{Education.css,Projects.jsx,Projects.css,ScrollToTopButton.jsx,ScrollToTopButton.css}`, `frontend/src/data/achievementsData.js`.
- **Reason for Change:** Resolve accessibility contrast/keyboard gaps and polish visual consistency across desktop and mobile.
- **Checks Executed:** `npm run lint` (`frontend` + `backend` passed) and `npm run build` (`vite build` succeeded in 3.70s, 77 modules).
- **Remaining Issues:** Phases 8–10 pending.

## 2026-12-02 — Phase 6 MongoDB Improvements
- **Task:** Upgraded Mongoose connection lifecycle & graceful shutdown, fixed `getProjectById` `CastError` with `.lean()` read queries, added additive indexes & bounds to `Project` and `Contact` (plus `emailSent`/`emailError`), and deduplicated `seedProjects.js`.
- **Files Modified:** `backend/src/config/db.js`, `backend/src/server.js`, `backend/src/models/{Project.js,Contact.js}`, `backend/src/services/{projectService.js,contactService.js}`, `backend/scripts/seedProjects.js`.
- **Reason for Change:** Ensure accurate DB health status, safe graceful shutdown, fast indexed `.lean()` queries, slug lookup reliability, and single-model seeding without touching live database data.
- **Checks Executed:** `npm run lint` (passed), Node ESM schema/index/service check (`Project` 3 indexes, `Contact` 1 index, `isDbConnected` `false`, `getProjectById('calculator')` resolved).
- **Remaining Issues:** Live DB `seedProjects.js` execution gated on user approval; Phases 7–10 pending.

## 2026-12-02 — Phase 5 Backend Improvements
- **Task:** Installed/locked backend dependencies, added backend ESLint, eliminated silent contact message loss (`201` vs `503`), sanitized/HTML-escaped emails with pooled Nodemailer, hardened validator/CORS/error handling, synced project image paths, and added HTTP access logging.
- **Files Created/Modified:**
  - Created: `backend/package-lock.json`, `backend/eslint.config.js`, `backend/src/middleware/requestLogger.js`, `backend/src/utils/sanitize.js`
  - Modified: `package.json`, `backend/package.json`, `backend/src/app.js`, `backend/src/config/env.js`, `backend/src/constants/projects.js`, `backend/src/controllers/contactController.js`, `backend/src/middleware/errorMiddleware.js`, `backend/src/services/{contactService.js,emailService.js}`, `backend/src/validators/contactValidator.js`
- **Reason for Change:** Resolve `P0` silent contact loss and HTML/header injection risks, lock backend dependencies, align project images across client/server, and enforce backend linting.
- **Checks Executed:** `npm run lint` (both frontend and backend passed), Express in-process HTTP smoke test (`GET /` 200, `/api/health` 200, `/api/projects` 200, `/api/projects/calculator` 200, invalid `POST /api/contact` 400, honeypot 201, unconfigured DB+SMTP 503).
- **Remaining Issues:** Phase 6 MongoDB lifecycle/indexing/CastError fixes & Phases 7–10 pending.

## 2026-12-02 — Phase 4 Frontend Improvements
- **Task:** Refactored frontend architecture, unified project media, added ErrorBoundary & `useInView` hook, aligned contact validation + honeypot, and removed dead assets/dirs.
- **Files Created/Modified:**
  - Created: `frontend/src/hooks/useInView.js`, `frontend/src/components/common/ErrorBoundary.jsx`, `frontend/src/components/common/ErrorBoundary.css`
  - Moved/Renamed: `frontend/public/projects/{calculator.png,portfolio.png,weather.png,elearning.jpg}`
  - Removed: `frontend/src/assets/images/{pic.jpg,react.svg}`, `frontend/src/assets/projects/`, `frontend/src/context/`
  - Modified: `frontend/src/App.jsx`, `frontend/src/components/layout/Header.jsx`, `frontend/src/sections/{Skills.jsx,Projects.jsx,Contact.jsx,Contact.css}`, `frontend/src/services/projectService.js`, `frontend/src/data/projectsData.js`, `frontend/src/utils/helpers.js`
- **Reason for Change:** Eliminate duplicated `IntersectionObserver` and nav config, prevent silent UI crashes, ensure instant project rendering with preserved images, align client validation with backend rules, and clean technical debt.
- **Checks Executed:** `npm run lint` (passed), `npm run build` (`vite build` succeeded in 2.04s, 77 modules).
- **Remaining Issues:** Backend `constants/projects.js` image sync & Phases 5–10 pending.

## 2026-12-02 — Phase 3 Architecture & Technical Roadmap
- **Task:** Defined target architecture, MongoDB safe migration strategy, testing choices, deployment options, and Phase 4–10 roadmap.
- **Files Modified:** `.ai/ARCHITECTURE_DECISIONS.md`, `.ai/CURRENT_TASK.md`, `.ai/CHANGELOG_AI.md`.
- **Reason for Change:** Document architectural tradeoffs (`ADR-003`–`ADR-006`) and sequence implementation before modifying application code.
- **Important Decisions:** Proposed `frontend/public/projects/` for unified project media, strict contact delivery semantics (`201` vs `503`), `node:test` + `supertest` (backend) and `vitest` + Testing Library (frontend), and dedicated Node vs Vercel serverless backend options.
- **Checks Executed:** None (documentation-only phase).
- **Remaining Issues:** Phases 4–10 implementation pending approval of Phase 3 roadmap.

## 2026-12-02 — Phase 1 Audit & Phase 2 AI Project Memory Setup
- **Task:** Completed read-only full-stack audit (Phase 1) and initialized `.ai/` persistent project memory (Phase 2).
- **Files Created:**
  - `.ai/PROJECT_CONTEXT.md`
  - `.ai/FEATURE_MAP.md`
  - `.ai/CHANGELOG_AI.md`
  - `.ai/CURRENT_TASK.md`
  - `.ai/ARCHITECTURE_DECISIONS.md`
- **Reason for Change:** Establish accurate baseline project memory for token-efficient targeted reads and phase-by-phase engineering upgrades.
- **Important Decisions:** Preserved existing React 19 + Vite + Express + Mongoose stack; documented verified `P0`–`P3` findings without modifying application code yet.
- **Checks Executed:** `git status -sb`, `git log -n 10 --oneline`, `npm --prefix frontend run lint` (passed, exit code `0`).
- **Remaining Issues:** Backend `node_modules` not installed locally; `P0`–`P3` audit findings pending Phase 3 roadmap and implementation.
