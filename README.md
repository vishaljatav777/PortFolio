# Vishal Jatav - Full-Stack Portfolio Application

[![React](https://img.shields.io/badge/React-19.1.1-61dafb?style=flat-square&logo=react)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-7.1.2-646cff?style=flat-square&logo=vite)](https://vitejs.dev/)
[![Express](https://img.shields.io/badge/Express-4.19.2-000000?style=flat-square&logo=express)](https://expressjs.com/)
[![Node.js](https://img.shields.io/badge/Node.js-20+-339933?style=flat-square&logo=node.js)](https://nodejs.org/)
[![License](https://img.shields.io/badge/License-Apache--2.0-blue?style=flat-square)](LICENSE)
[![Deployment](https://img.shields.io/badge/Vercel-Deployed-black?style=flat-square&logo=vercel)](https://port-folio-pi-six.vercel.app/)

A professional, decoupled full-stack portfolio application for **Vishal Jatav**, featuring a high-performance **React 19 + Vite** frontend and an **Express.js REST API** backend with MongoDB and Nodemailer support.

---

## 🌟 Live Application

- **Live Frontend:** [https://port-folio-pi-six.vercel.app/](https://port-folio-pi-six.vercel.app/)
- **GitHub Repository:** [https://github.com/vishaljatav777/PortFolio](https://github.com/vishaljatav777/PortFolio)

---

## 📁 Repository Architecture

```
portfolio/
├── .ai/                          # Persistent AI project context & architecture decisions
├── .github/workflows/ci.yml      # GitHub Actions CI (lint, test, build)
├── frontend/                     # 🌐 Client Application (React 19, Vite 7)
│   ├── public/                   # Static assets (Resume.pdf, favicon.svg, projects/*.webp)
│   ├── src/
│   │   ├── assets/               # Optimized WebP profile/about media
│   │   ├── components/
│   │   │   ├── common/           # Reusable UI primitives (Button, ErrorBoundary)
│   │   │   └── layout/           # Accessible chrome components (Header, Footer)
│   │   ├── hooks/                # Custom React hooks (useInView)
│   │   ├── sections/             # Page sections (Hero, About, Skills, Projects, Education, Achievements, Contact)
│   │   ├── pages/                # Top-level view compositions (HomePage)
│   │   ├── services/             # Centralized API service & HTTP client (api.js, projectService.js, contactService.js)
│   │   ├── test/                 # Vitest + React Testing Library unit/component suites
│   │   ├── constants/            # Route and application constants
│   │   ├── utils/                # Helpers and form validators
│   │   ├── styles/               # CSS Design tokens (variables.css) & base styles
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html                # Preconnect fonts, SEO, OpenGraph & JSON-LD metadata
│   ├── package.json
│   ├── vercel.json               # Vercel frontend build, SPA rewrites, CSP & cache headers
│   └── vite.config.js
│
├── backend/                      # ⚙️ Server Application (Node.js, Express REST API)
│   ├── src/
│   │   ├── config/               # MongoDB lifecycle (db.js) & environment (env.js)
│   │   ├── constants/            # Project data & system constants
│   │   ├── controllers/          # HTTP request handlers (health, projects, contact)
│   │   ├── routes/               # API route definitions
│   │   ├── middleware/           # Security (Helmet, CORS), rate limiting, logging, error handler
│   │   ├── models/               # Indexed Mongoose schemas (Project, Contact)
│   │   ├── services/             # Business logic (pooled email notification, data access)
│   │   ├── validators/           # Contact input & honeypot validation
│   │   ├── utils/                # AppError, logger, HTML/control-char sanitizer
│   │   ├── app.js                # Express application setup
│   │   └── server.js             # HTTP server & graceful DB shutdown
│   ├── scripts/
│   │   └── seedProjects.js       # Non-destructive upsert database seeder
│   ├── tests/                    # Node built-in test runner + Supertest suites
│   ├── Dockerfile                # Production container image
│   ├── eslint.config.js
│   └── package.json
│
├── .env.example                  # Consolidated environment variable template
├── .gitignore                    # Comprehensive Git ignore rules
├── package.json                  # Root monorepo runner scripts
├── render.yaml                   # Render backend service Blueprint
├── LICENSE                       # Apache License 2.0
└── README.md                     # Project documentation
```

---

## 🚀 REST API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Returns server health status and database state |
| `GET` | `/api/projects` | Retrieves all portfolio projects (MongoDB or fallback data) |
| `GET` | `/api/projects/:id` | Retrieves a single project by slug `id` or MongoDB `_id` |
| `POST` | `/api/contact` | Validates/sanitizes message, saves to MongoDB and/or sends SMTP email (`201` on success, `503` if both unavailable) |

**`POST /api/contact` Request Body:**
```json
{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "message": "Hi Vishal, I would like to discuss a software engineering opportunity."
}
```

---

## ⚙️ Environment Configuration

Copy `.env.example` to create your local `.env`:

```bash
cp .env.example .env
```

```env
# Frontend (Client-side)
VITE_API_URL=http://localhost:5000/api
VITE_RESUME_URL=/Resume.pdf

# Backend (Server-side)
PORT=5000
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173,https://port-folio-pi-six.vercel.app
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# Optional Database & SMTP
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.example.mongodb.net/portfolio
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_specific_password
CONTACT_EMAIL_TO=vishal.jatav.it@gmail.com
```

---

## 🛠️ Local Development

### 1. Install Dependencies
```bash
npm --prefix frontend install
npm --prefix backend install
```

### 2. Start Applications
```bash
# Start frontend (Vite dev server)
npm run dev

# Start backend (Express dev server with --watch)
npm run dev:backend
```

### 3. Quality Checks & Production Build
```bash
# Run ESLint across frontend & backend
npm run lint

# Run backend (node:test + supertest) and frontend (Vitest) suites
npm test

# Build optimized frontend bundle
npm run build
```

---

## 🚀 Production Deployment

- **Frontend (Vercel):** Configured via [`frontend/vercel.json`](frontend/vercel.json) with SPA rewrites, security headers (CSP, HSTS, `X-Frame-Options`, `X-Content-Type-Options`), and asset caching (with Vercel **Root Directory** set to `frontend`). Set `VITE_API_URL` in Vercel Project Settings to your deployed backend URL.
- **Backend (Render / Docker):** Configured via [`render.yaml`](render.yaml) and [`backend/Dockerfile`](backend/Dockerfile). Set `MONGODB_URI`, `CORS_ORIGIN` (e.g. `https://port-folio-pi-six.vercel.app`), and optional `SMTP_*` variables on the backend host.

---

## 📄 License

This project is licensed under the [Apache License 2.0](LICENSE).
