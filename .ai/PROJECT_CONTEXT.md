# Project Context

## Overview
Full-stack personal software engineering portfolio for **Vishal Jatav** (MCA candidate at MANIT Bhopal), structured as a decoupled monorepo with a React + Vite SPA frontend (`frontend/`) and a Node.js + Express + MongoDB REST API backend (`backend/`).

## Technology Stack & Verified Versions
- **Runtime / Tooling (local):** Node.js `v24.22.3`, npm `11.10.0`
- **Frontend (`frontend/package.json`, installed):**
  - `react`: `19.1.1`, `react-dom`: `19.1.1`, `react-router-dom`: `7.18.7`
  - `vite`: `7.1.2`, `@vitejs/plugin-react`: `5.0.0`
  - `react-icons`: `5.5.0`
  - `eslint`: `9.33.0`, `@eslint/js`: `9.33.0`, `eslint-plugin-react-hooks`: `5.2.0`, `eslint-plugin-react-refresh`: `0.4.20`, `globals`: `16.3.0`
  - `@types/react`: `19.1.10`, `@types/react-dom`: `19.1.7` (editor type hints only; source files are `.js`/`.jsx`)
- **Backend (`backend/package.json`, installed & locked via `backend/package-lock.json`):**
  - `express`: `^4.19.2`, `mongoose`: `^8.3.1`, `cors`: `^2.8.5`, `helmet`: `^7.1.0`, `express-rate-limit`: `^7.2.0`, `dotenv`: `^16.4.5`, `nodemailer`: `^6.9.13`
  - Dev: `eslint`, `@eslint/js`, `globals` (`backend/eslint.config.js`)
- **Database:** MongoDB (via Mongoose ODM) with in-memory fallback for `GET /api/projects` (`backend/src/constants/projects.js`)
- **Deployment:** Vercel (`frontend/vercel.json`) configured for `frontend/` with SPA rewrites and security/cache headers; Render Blueprint (`render.yaml`) and Docker (`backend/Dockerfile`) configured for `backend/`; CI pipeline in `.github/workflows/ci.yml`. Local runtime env uses a single root `.env` (loaded by Vite via `envDir: '..'` and by `backend/src/config/env.js`).

## Architecture Summary
- **Frontend:** Multi-page React Router SPA (`BrowserRouter` + shared `Layout` with `Header`, `Footer`, `ErrorBoundary`, `ScrollToTopButton`, and `usePageMeta` SEO sync) serving `/`, `/about`, `/education`, `/skills`, `/projects`, `/achievements`, `/contact`, and `*` (`NotFoundPage`). Uses CSS custom properties (`frontend/src/styles/variables.css`) and native `fetch` in `frontend/src/services/api.js`.
- **Backend:** Layered Express REST API (`server.js` -> `app.js` -> `routes/` -> `controllers/` -> `services/` -> `models/`), with `validators/`, `middleware/` (`rateLimiter.js`, `errorMiddleware.js`), `config/` (`env.js`, `db.js`), and `utils/` (`AppError.js`, `logger.js`).

## Actual Folder Structure
```text
Portfolio/
├── .ai/                          # Persistent AI project memory
├── backend/
│   ├── scripts/
│   │   └── seedProjects.js
│   ├── src/
│   │   ├── config/               # db.js, env.js
│   │   ├── constants/            # projects.js
│   │   ├── controllers/          # contactController.js, healthController.js, projectController.js
│   │   ├── middleware/           # errorMiddleware.js, rateLimiter.js
│   │   ├── models/               # Contact.js, Project.js
│   │   ├── routes/               # api.js, contactRoutes.js, healthRoutes.js, projectRoutes.js
│   │   ├── services/             # contactService.js, emailService.js, projectService.js
│   │   ├── utils/                # AppError.js, logger.js
│   │   ├── validators/           # contactValidator.js
│   │   ├── app.js
│   │   └── server.js
│   └── package.json
├── frontend/
│   ├── public/                   # Resume.pdf, favicon.svg, projects/
│   ├── src/
│   │   ├── assets/               # images/
│   │   ├── components/           # common/Button.*, common/ErrorBoundary.*, layout/Header.*, layout/Footer.*
│   │   ├── constants/            # index.js
│   │   ├── data/                 # achievementsData.js, educationData.js, projectsData.js, skillsData.js, socialLinks.js
│   │   ├── hooks/                # useInView.js
│   │   ├── pages/                # HomePage.jsx
│   │   ├── sections/             # Hero, About, Education, Skills, Projects, Achievements, Contact, ScrollToTopButton
│   │   ├── services/             # api.js, contactService.js, projectService.js
│   │   ├── styles/               # index.css, variables.css
│   │   ├── utils/                # helpers.js
│   │   ├── App.css
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── eslint.config.js
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   ├── vercel.json
│   └── vite.config.js
├── .env.example
├── .gitignore
├── LICENSE
├── package.json
├── README.md
└── render.yaml
```

## Coding Conventions
- **Module System:** ES Modules (`"type": "module"`) in both `frontend` and `backend`.
- **Frontend Components:** Functional React components using named exports paired with default exports (e.g., `export function Header()` + `export default Header`). Co-located CSS files imported directly by each component/section.
- **Styling:** Dark theme driven by CSS variables in `frontend/src/styles/variables.css`.
- **Backend Layers:** Route definitions delegate to async controllers (`try/catch` forwarding to `next(error)`), which invoke validators/services and return `{ success, ... }` JSON envelopes. Operational errors use `AppError`.
- **Linting:** ESLint 9 flat config in `frontend/eslint.config.js` and `backend/eslint.config.js`.

## Development & Build Commands
From repository root (`package.json`):
- `npm run dev` — Start frontend Vite dev server (`npm --prefix frontend run dev`)
- `npm run dev:backend` — Start backend Express dev server with `--watch` (`npm --prefix backend run dev`)
- `npm run build` — Production frontend build (`npm --prefix frontend run build`)
- `npm run start:backend` — Start backend in production mode (`npm --prefix backend start`)
- `npm run seed:backend` — Seed MongoDB projects (`npm --prefix backend run seed`)
- `npm run lint` — Run ESLint across both frontend and backend (`lint:frontend` / `lint:backend`)
- `npm test` — Run all automated tests (`test:backend` via `node --test`, `test:frontend` via `vitest run`)

## Deployment Notes
- Frontend deploys to Vercel via `vercel.json` (`cd frontend && npm run build`, output `frontend/dist`).
- Environment templates live in `.env.example` and `frontend/.env.example`. Never commit or document real `.env` values or credentials.
