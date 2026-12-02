# Architecture Decisions

## ADR-001: Preserve Existing React 19 + Vite + Express + MongoDB Stack
- **Date:** 2026-12-02
- **Status:** Accepted
- **Context:** The repository already has a decoupled `frontend/` (React 19, Vite 7, modular CSS) and `backend/` (Express 4, Mongoose 8, Nodemailer).
- **Decision:** Keep the existing JavaScript ESM stack, CSS custom properties design system, and MongoDB/Mongoose persistence layer rather than introducing TypeScript rewrites, CSS-in-JS/Tailwind migrations, or additional frameworks.
- **Rationale:** Matches project objectives to upgrade rather than rebuild, minimizes churn and bundle bloat, and keeps the codebase clean and approachable.
- **Tradeoffs:** Runtime type safety must be enforced through disciplined input validation (e.g., strict validators/schemas and JSDoc where helpful) and automated tests rather than a TypeScript compiler.

## ADR-002: Controlled Phased Execution with Persistent `.ai/` Memory
- **Date:** 2026-12-02
- **Status:** Accepted
- **Context:** Full-stack upgrades span frontend, backend, MongoDB, security, performance, testing, and deployment.
- **Decision:** Execute in controlled phases (Audit -> Memory -> Roadmap -> Frontend -> Backend -> MongoDB -> UI/UX -> Security/Perf -> Testing -> Deployment/Docs), updating `.ai/` files only when meaningful architecture/file-map state changes.
- **Rationale:** Prevents regressions, keeps diffs reviewable, and minimizes token usage via targeted file lookups from `.ai/FEATURE_MAP.md`.
- **Tradeoffs:** Slightly more upfront planning before coding, offset by safer incremental changes.

## ADR-003: Single Source of Truth for Project Media & Fallback Data
- **Date:** 2026-12-02
- **Status:** Accepted (Implemented in Phases 4 & 5)
- **Context:** Currently, `frontend/src/data/projectsData.js` imports Vite-bundled images while `backend/src/constants/projects.js` omits `image`, causing images to disappear when `/api/projects` is active.
- **Decision (Proposed):** Store static project preview assets in `frontend/public/projects/` (using clean kebab-case filenames) and reference those same paths in both MongoDB/backend project documents and frontend fallback data.
- **Rationale:** Ensures `/api/projects` responses render identical project cards with working images without breaking offline/fallback behavior.
- **Tradeoffs:** Static public paths bypass Vite asset content-hashing unless explicitly versioned or cache-controlled via `vercel.json`.

## ADR-004: Durable Contact Delivery Semantics (`201` vs `503`)
- **Date:** 2026-12-02
- **Status:** Accepted (Implemented in Phases 5 & 6)
- **Context:** `backend/src/services/contactService.js` currently returns `201 Created` even when MongoDB is disconnected/failing and SMTP is unconfigured or fails asynchronously.
- **Decision (Proposed):** Require at least one durable persistence/delivery path (MongoDB write or awaited SMTP send) to succeed before returning `201`. Return `503 Service Unavailable` if neither succeeds, and record `emailSent` / `emailError` metadata on saved `Contact` documents.
- **Rationale:** Prevents silent message loss and gives visitors accurate feedback (with `mailto:` fallback on failure).
- **Tradeoffs:** Awaiting SMTP when MongoDB is unavailable increases response latency slightly, bounded by SMTP timeouts.

## ADR-005: Testing Tooling (`node:test` + `supertest` on Backend, `vitest` + Testing Library on Frontend)
- **Date:** 2026-12-02
- **Status:** Accepted (Implemented in Phase 9)
- **Context:** Neither workspace currently has automated tests.
- **Decision (Proposed):** Use Node 24's built-in `node:test` + `supertest` for Express API/unit tests (minimal dependencies) and `vitest` + `@testing-library/react` + `jsdom` for React component/service tests (native Vite integration).
- **Rationale:** Matches existing Vite and Node 24 ESM setups with minimal overhead.
- **Tradeoffs:** Two test runners (`node --test` and `vitest`), unified behind root `npm test`.

## ADR-006: Backend Deployment Topology Options
- **Date:** 2026-12-02
- **Status:** Accepted (Implemented in Phase 10)
- **Context:** `vercel.json` deploys only `frontend/`, while `backend/src/server.js` runs a stateful Express server with `express-rate-limit` and Mongoose connection pooling.
- **Decision:** Keep `backend/src/app.js` pure Express and provide production manifests for dedicated Node/container hosting (`render.yaml` and `backend/Dockerfile`) alongside Vercel frontend hosting (`vercel.json`).
- **Rationale:** Dedicated Node hosting avoids cold-start DB reconnect overhead and per-instance rate-limit resets.
- **Tradeoffs:** Requires deploying backend separately and configuring `VITE_API_URL` on Vercel and `CORS_ORIGIN` on the backend host.

