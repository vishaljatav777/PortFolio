# Feature Map

Only verified file paths are documented here. Update this file whenever files are added, moved, or removed.

## App Shell & Global Design System
- Entry point: `frontend/src/main.jsx`
- Root router & layout: `frontend/src/App.jsx`, `frontend/src/App.css`, `frontend/src/components/layout/Layout.jsx`
- Routed pages: `frontend/src/pages/{HomePage.jsx,HomePage.css,AboutPage.jsx,EducationPage.jsx,SkillsPage.jsx,ProjectsPage.jsx,AchievementsPage.jsx,ContactPage.jsx,NotFoundPage.jsx,NotFoundPage.css}`
- HTML, SEO & meta tags: `frontend/index.html`, `frontend/src/hooks/usePageMeta.js`, `frontend/public/{robots.txt,sitemap.xml}`
- Design tokens & base CSS: `frontend/src/styles/variables.css`, `frontend/src/styles/index.css`
- App constants, route metadata & env reads: `frontend/src/constants/index.js`

## Navbar / Header
- Component & styles: `frontend/src/components/layout/Header.jsx`, `frontend/src/components/layout/Header.css`
- Navigation constants (currently duplicated in `Header.jsx`): `frontend/src/constants/index.js`

## Footer & Social Links
- Component & styles: `frontend/src/components/layout/Footer.jsx`, `frontend/src/components/layout/Footer.css`
- Data: `frontend/src/data/socialLinks.js`

## Reusable UI Primitives & Hooks
- Button component & styles: `frontend/src/components/common/Button.jsx`, `frontend/src/components/common/Button.css`
- ErrorBoundary component & styles: `frontend/src/components/common/ErrorBoundary.jsx`, `frontend/src/components/common/ErrorBoundary.css`
- Viewport observer hook: `frontend/src/hooks/useInView.js`

## Hero Section
- Section & styles: `frontend/src/sections/Hero.jsx`, `frontend/src/sections/Hero.css`
- Assets & constants: `frontend/src/assets/images/profile-picture.webp`, `frontend/public/Resume.pdf`, `frontend/src/constants/index.js`

## About Section
- Section & styles: `frontend/src/sections/About.jsx`, `frontend/src/sections/About.css`
- Assets: `frontend/src/assets/images/about-picture.webp`

## Education Section
- Section & styles: `frontend/src/sections/Education.jsx`, `frontend/src/sections/Education.css`
- Data: `frontend/src/data/educationData.js`

## Skills Section
- Section & styles: `frontend/src/sections/Skills.jsx`, `frontend/src/sections/Skills.css`
- Data: `frontend/src/data/skillsData.js`

## Projects Section & API
- Frontend section & styles: `frontend/src/sections/Projects.jsx`, `frontend/src/sections/Projects.css`
- Frontend service & HTTP client: `frontend/src/services/projectService.js`, `frontend/src/services/api.js`
- Frontend fallback data & assets: `frontend/src/data/projectsData.js`, `frontend/public/projects/calculator.webp`, `frontend/public/projects/portfolio.webp`, `frontend/public/projects/weather.webp`, `frontend/public/projects/elearning.webp`
- Backend route: `backend/src/routes/projectRoutes.js` (mounted via `backend/src/routes/api.js`)
- Backend controller: `backend/src/controllers/projectController.js`
- Backend service & fallback data: `backend/src/services/projectService.js`, `backend/src/constants/projects.js`
- MongoDB model & seed script: `backend/src/models/Project.js`, `backend/scripts/seedProjects.js`

## Achievements Section
- Section & styles: `frontend/src/sections/Achievements.jsx`, `frontend/src/sections/Achievements.css`
- Data: `frontend/src/data/achievementsData.js`

## Contact Form, Validation & Email Dispatch
- Frontend section & styles: `frontend/src/sections/Contact.jsx`, `frontend/src/sections/Contact.css`
- Frontend data & helpers: `frontend/src/data/socialLinks.js`, `frontend/src/utils/helpers.js`
- Frontend service & HTTP client: `frontend/src/services/contactService.js`, `frontend/src/services/api.js`
- Backend route & rate limiter: `backend/src/routes/contactRoutes.js`, `backend/src/middleware/rateLimiter.js`
- Backend controller & validator: `backend/src/controllers/contactController.js`, `backend/src/validators/contactValidator.js`
- Backend services & helpers: `backend/src/services/contactService.js`, `backend/src/services/emailService.js`, `backend/src/utils/sanitize.js`
- MongoDB model: `backend/src/models/Contact.js`

## Scroll-to-Top Control
- Component & styles: `frontend/src/sections/ScrollToTopButton.jsx`, `frontend/src/sections/ScrollToTopButton.css`

## Backend Server, Health & Infrastructure
- Entry point & Express app: `backend/src/server.js`, `backend/src/app.js`
- Config & DB lifecycle: `backend/src/config/env.js`, `backend/src/config/db.js`
- API router & health endpoint: `backend/src/routes/api.js`, `backend/src/routes/healthRoutes.js`, `backend/src/controllers/healthController.js`
- Error handling, request logging & utils: `backend/src/middleware/errorMiddleware.js`, `backend/src/middleware/requestLogger.js`, `backend/src/utils/AppError.js`, `backend/src/utils/logger.js`, `backend/src/utils/sanitize.js`
- Tooling & lint: `backend/package.json`, `backend/package-lock.json`, `backend/eslint.config.js`

## Tooling, Build, Tests & Deployment
- Root scripts: `package.json`
- Frontend build, lint & tests: `frontend/package.json`, `frontend/vite.config.js`, `frontend/eslint.config.js`, `frontend/src/test/{setup.js,helpers.test.js,Header.test.jsx,Projects.test.jsx,Contact.test.jsx}`
- Backend manifest & tests: `backend/package.json`, `backend/package-lock.json`, `backend/eslint.config.js`, `backend/tests/unit/sanitizeAndValidator.test.js`, `backend/tests/integration/api.test.js`
- Hosting, CI & git ignore: `frontend/vercel.json`, `render.yaml`, `backend/Dockerfile`, `backend/.dockerignore`, `.github/workflows/ci.yml`, `frontend/public/favicon.svg`, `.gitignore`, `.env.example`
