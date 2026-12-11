/**
 * Frontend Application Constants
 */

export function normalizeApiBaseUrl(rawUrl, isProd = import.meta.env.PROD) {
  let trimmed = String(rawUrl || '').trim().replace(/\/+$/, '');
  if (!trimmed) return isProd ? '/api' : '';
  while (trimmed.endsWith('/api/api')) {
    trimmed = trimmed.slice(0, -4);
  }
  return trimmed === '/api' || trimmed.endsWith('/api') ? trimmed : `${trimmed}/api`;
}

export const API_BASE_URL = normalizeApiBaseUrl(import.meta.env.VITE_API_URL);
export const RESUME_URL =
  import.meta.env.VITE_RESUME_URL ||
  'https://drive.google.com/file/d/1hP_acuKE5K2w-2wWdI6KXylSsUt-0pm9/view?usp=drive_link';

export const SITE_URL = 'https://port-folio-psi-coral.vercel.app';

export const NAV_LINKS = [
  { label: 'Home', path: '/' },
  { label: 'About', path: '/about' },
  { label: 'Education', path: '/education' },
  { label: 'Skills', path: '/skills' },
  { label: 'Projects', path: '/projects' },
  { label: 'Achievements', path: '/achievements' },
  { label: 'Contact', path: '/contact' },
];

export const PRIMARY_NAV_LINKS = [
  { label: 'Home', path: '/' },
  { label: 'About', path: '/about' },
  { label: 'Skills', path: '/skills' },
  { label: 'Projects', path: '/projects' },
];

export const SECONDARY_NAV_LINKS = [
  { label: 'Education', path: '/education' },
  { label: 'Achievements', path: '/achievements' },
  { label: 'Contact', path: '/contact' },
];

export const ROUTE_META = {
  '/': {
    title: 'Vishal Jatav | Full-Stack Web Developer Portfolio',
    description:
      'Portfolio of Vishal Jatav, Full-Stack Web Developer and MCA candidate at MANIT Bhopal specializing in React, Node.js, Express, and MongoDB.',
    canonicalPath: '/',
  },
  '/about': {
    title: 'About | Vishal Jatav',
    description:
      'Learn about Vishal Jatav, background in computer science, MCA studies at MANIT Bhopal, and full-stack software engineering goals.',
    canonicalPath: '/about',
  },
  '/education': {
    title: 'Education | Vishal Jatav',
    description:
      'Academic qualifications and computer science coursework of Vishal Jatav, including MCA at MANIT Bhopal.',
    canonicalPath: '/education',
  },
  '/skills': {
    title: 'Technical Skills | Vishal Jatav',
    description:
      'Programming languages, web technologies, frameworks, databases, and engineering tools used by Vishal Jatav.',
    canonicalPath: '/skills',
  },
  '/projects': {
    title: 'Projects | Vishal Jatav',
    description:
      'Full-stack and frontend software engineering projects built by Vishal Jatav with React, Node.js, Express, MongoDB, and MySQL.',
    canonicalPath: '/projects',
  },
  '/achievements': {
    title: 'Achievements | Vishal Jatav',
    description:
      'Certifications, technical competitions, and cloud milestones achieved by Vishal Jatav.',
    canonicalPath: '/achievements',
  },
  '/contact': {
    title: 'Contact | Vishal Jatav',
    description:
      'Get in touch with Vishal Jatav for software engineering roles, internships, or project collaborations.',
    canonicalPath: '/contact',
  },
  '/resume': {
    title: 'My Resume | Vishal Jatav',
    description:
      'View and download the resume of Vishal Jatav — Full-Stack Web Developer and MCA candidate at MANIT Bhopal.',
    canonicalPath: '/resume',
  },
};

export const NOT_FOUND_META = {
  title: 'Page Not Found | Vishal Jatav',
  description: 'The requested page could not be found on Vishal Jatav Portfolio.',
  robots: 'noindex, nofollow',
};
