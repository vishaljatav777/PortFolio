/**
 * Default Project Data for Backend Services & Fallback
 *
 * Keep aligned with `frontend/src/data/projectsData.js` and `public/projects/*.webp`
 * when updating default portfolio builds.
 */

export const INITIAL_PROJECTS = [
  {
    id: 'calculator',
    title: 'Simple Calculator',
    description: 'A functional web-based calculator built with HTML, CSS, and JavaScript, supporting basic arithmetic operations with a clean and intuitive UI.',
    tags: ['HTML', 'CSS', 'JavaScript'],
    image: '/projects/calculator.webp',
    liveLink: 'https://vishaljatav777.github.io/Calculator/',
    codeLink: 'https://github.com/vishaljatav777/Calculator',
    featured: true,
    order: 1,
  },
  {
    id: 'portfolio-website',
    title: 'Portfolio Website',
    description: 'A personal full-stack portfolio website built with React, Vite, Node.js, and Express. Designed to be clean, modern, and fully responsive.',
    tags: ['React', 'CSS3', 'JavaScript', 'Vite', 'Express'],
    image: '/projects/portfolio.webp',
    liveLink: 'https://port-folio-psi-coral.vercel.app/',
    codeLink: 'https://github.com/vishaljatav777/PortFolio.git',
    featured: true,
    order: 2,
  },
  {
    id: 'weather-app',
    title: 'React Weather App',
    description: 'A dynamic weather application built with React.js, integrating a weather API to display real-time temperature and conditions with responsive design.',
    tags: ['React.js', 'API', 'JavaScript'],
    image: '/projects/weather.webp',
    liveLink: '',
    codeLink: 'https://github.com/vishaljatav777/Weather-App.git',
    featured: true,
    order: 3,
  },
  {
    id: 'board-sharing',
    title: 'Realtime Board Sharing',
    description: 'A collaborative board-sharing platform built with the MERN stack and Socket.IO, enabling real-time canvas interactions and multi-user collaboration.',
    tags: ['MongoDB', 'Express.js', 'React.js', 'Node.js', 'Socket.IO'],
    image: '',
    liveLink: '',
    codeLink: '',
    featured: false,
    order: 4,
  },
  {
    id: 'elearning',
    title: 'E-learning Platform',
    description: 'A full-stack e-learning platform developed with React.js and MySQL, featuring course management, user authentication, and backend APIs.',
    tags: ['React.js', 'MySQL', 'Node.js', 'Express.js'],
    image: '/projects/elearning.webp',
    liveLink: '',
    codeLink: '',
    featured: true,
    order: 5,
  },
  {
    id: 'task-management',
    title: 'Task Management App',
    description: 'A simple and intuitive task management application that allows users to create, update, and delete tasks. Built with vanilla JavaScript.',
    tags: ['HTML5', 'CSS3', 'JavaScript'],
    image: '',
    liveLink: '',
    codeLink: '',
    featured: false,
    order: 6,
  },
];

