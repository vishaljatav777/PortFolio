/**
 * Canonical default portfolio content sourced strictly from existing verified
 * public repository data. Used for fallback when MongoDB is unavailable and
 * non-destructive initial CMS seeding.
 */

export const INITIAL_PROFILE = {
  key: 'primary',
  fullName: 'Vishal Jatav',
  professionalTitle: 'Full-Stack Web Developer',
  heroGreeting: 'Welcome to my portfolio',
  shortIntroduction:
    'Specialized in building exceptional and accessible digital experiences, with a focus on developing responsive full-stack web applications.',
  aboutHeadline: 'Who I Am',
  aboutDescription:
    'Hello! I am a passionate Full-Stack Web Developer with a strong foundation in computer science and hands-on experience in building responsive, accessible, and scalable web applications. Proficient in Java, JavaScript, React, Node.js, MySQL, and MongoDB, I enjoy creating efficient solutions that enhance user experiences.\n\nCurrently pursuing my MCA at MANIT Bhopal, I am eager to apply my skills in real-world projects, collaborate with cross-functional teams, and continuously master emerging technologies. My goal is to contribute to innovative engineering solutions while growing as a professional software engineer.',
  philosophyQuote:
    'Focused on clean architecture, maintainable code, and responsive, accessible web interfaces.',
  locationBadge: 'MANIT Bhopal • MCA',
  profileImage: '',
  aboutImage: '',
  email: 'vishal.jatav.it@gmail.com',
  phone: '',
  location: 'Bhopal, Madhya Pradesh, India',
  socialLinks: [
    {
      name: 'GitHub',
      url: 'https://github.com/vishaljatav777',
      iconKey: 'github',
    },
    {
      name: 'LinkedIn',
      url: 'https://linkedin.com/in/vishal-jatav-722147283',
      iconKey: 'linkedin',
    },
    {
      name: 'Twitter',
      url: 'https://x.com/VishalJatav77',
      iconKey: 'twitter',
    },
  ],
  highlights: [
    {
      code: '01',
      title: 'Frontend Craft',
      description: 'Modular React interfaces, responsive layouts, and WCAG-conscious accessibility.',
    },
    {
      code: '02',
      title: 'Backend & APIs',
      description: 'RESTful Express services with strict validation, rate limiting, and error handling.',
    },
    {
      code: '03',
      title: 'Databases',
      description: 'Schema design, indexing, and query optimization in MongoDB and MySQL.',
    },
  ],
  whatIBuild: [
    {
      code: '01',
      title: 'Full-Stack Web Applications',
      description: 'End-to-end React and Node.js applications with structured Express APIs and MongoDB/MySQL persistence.',
    },
    {
      code: '02',
      title: 'Interactive Frontend Experiences',
      description: 'Accessible, responsive interfaces pairing clean component architecture with GPU-composited motion.',
    },
    {
      code: '03',
      title: 'Secure API & CMS Backends',
      description: 'Validation-first REST endpoints with session security, rate limiting, and structured error handling.',
    },
  ],
  journeyText: '',
  drivesMeText: '',
  developmentApproachText: '',
  beyondCodingText: '',
  futureDirectionText: '',
  collaborationIntro:
    'Open to software engineering roles, internships, and full-stack web application collaborations.',
  availabilityNote: 'Open to Software Engineering Roles & Internships',
  responseTime: 'Typically responds within 24–48 hours',
  interests: [
    {
      code: '01',
      title: 'Full-Stack Architecture',
      detail: 'Modular React SPAs backed by validation-first Express & Node.js services.',
    },
    {
      code: '02',
      title: 'Database Engineering',
      detail: 'Indexing strategies, relational modeling in MySQL, and document aggregation in MongoDB.',
    },
    {
      code: '03',
      title: 'Interactive Web Craft',
      detail: 'Real-time 3D browser rendering, fluid GPU motion systems, and accessibility compliance.',
    },
    {
      code: '04',
      title: 'Production Reliability',
      detail: 'Graceful degradation, automated testing pipelines, and disciplined security posture.',
    },
  ],
  status: 'published',
};

export const INITIAL_SKILLS = [
  { name: 'C', category: 'Languages', iconKey: 'c', className: 'c', order: 1 },
  { name: 'Java', category: 'Languages', iconKey: 'java', className: 'java', order: 2 },
  { name: 'JavaScript', category: 'Languages', iconKey: 'js', className: 'js', order: 3 },
  { name: 'TypeScript', category: 'Languages', iconKey: 'typescript', className: 'typescript', order: 4 },
  { name: 'HTML5', category: 'Web Technologies', iconKey: 'html', className: 'html', order: 5 },
  { name: 'CSS3', category: 'Web Technologies', iconKey: 'css', className: 'css', order: 6 },
  { name: 'Tailwind CSS', category: 'Web Technologies', iconKey: 'tailwind', className: 'tailwind', order: 7 },
  { name: 'React.js', category: 'Frameworks & Libraries', iconKey: 'react', className: 'react', order: 8 },
  { name: 'Node.js', category: 'Frameworks & Libraries', iconKey: 'node', className: 'node', order: 9 },
  { name: 'Express.js', category: 'Frameworks & Libraries', iconKey: 'express', className: 'express', order: 10 },
  { name: 'MongoDB', category: 'Databases', iconKey: 'mongo', className: 'mongo', order: 11 },
  { name: 'MySQL', category: 'Databases', iconKey: 'mysql', className: 'mysql', order: 12 },
  { name: 'Git', category: 'Tools & Platforms', iconKey: 'git', className: 'git', order: 13 },
  { name: 'GitHub', category: 'Tools & Platforms', iconKey: 'github', className: 'github', order: 14 },
  { name: 'Docker', category: 'Tools & Platforms', iconKey: 'docker', className: 'docker', order: 15 },
  { name: 'REST API', category: 'Tools & Platforms', iconKey: 'restapi', className: 'restapi', order: 16 },
  { name: 'Data Structures', category: 'Core Concepts', iconKey: 'ds', className: 'ds', order: 17 },
  { name: 'OOP', category: 'Core Concepts', iconKey: 'oop', className: 'oop', order: 18 },
].map((skill) => ({ ...skill, imageUrl: '', proficiency: '', status: 'published', isVisible: true }));

export const INITIAL_EDUCATION = [
  {
    institution: 'Maulana Azad National Institute of Technology, Bhopal',
    qualification: 'Master of Computer Application',
    fieldOfStudy: 'Computer Applications',
    startDate: '2023',
    endDate: '2026',
    dateLabel: '2023 - 2026',
    description:
      'Relevant Coursework: Data Structures & Algorithms, Web Development, Database Management Systems, Operating Systems.',
    details: [
      'Relevant Coursework: Data Structures & Algorithms, Web Development, Database Management Systems, Operating Systems.',
    ],
    order: 1,
    status: 'published',
    isVisible: true,
  },
  {
    institution: 'NSCB Govt. P.G. College, Biaora',
    qualification: 'Bachelor of Science, Computer Science',
    fieldOfStudy: 'Computer Science',
    startDate: '2019',
    endDate: '2022',
    dateLabel: '2019 - 2022',
    description: 'Foundation in Computer Science, Programming Fundamentals, and Mathematics.',
    details: [
      'Foundation in Computer Science, Programming Fundamentals, and Mathematics.',
    ],
    order: 2,
    status: 'published',
    isVisible: true,
  },
];

export const INITIAL_EXPERIENCES = [];

export const INITIAL_ACHIEVEMENTS = [
  {
    title: 'Flipkart GRiD 6.0',
    issuer: 'Flipkart',
    year: '2024',
    issueDate: '2024',
    credentialUrl: 'https://unstop.com/certificate-preview/9d352bce-07b9-4d33-89b4-1573c98f8db7',
    certificateImage: '',
    category: 'competition',
    iconKey: 'certificate',
    description:
      'Earned a certificate for participation in Flipkart GRiD 6.0, showcasing problem-solving and technical skills in real-world challenges.',
    order: 1,
    status: 'published',
    isVisible: true,
  },
  {
    title: 'Tough Tongue AI',
    issuer: 'Tough Tongue',
    year: '2025',
    issueDate: '2025',
    credentialUrl: 'https://unstop.com/certificate-preview/1fd265e8-ee35-429a-8af0-b1dd6b0727ef',
    certificateImage: '',
    category: 'competition',
    iconKey: 'certificate',
    description:
      'Participated in the Tough Tongue AI Consulting Quiz on Unstop, demonstrating structured problem-solving and technical interview readiness.',
    order: 2,
    status: 'published',
    isVisible: true,
  },
  {
    title: 'Google Cloud Arcade',
    issuer: 'Google Cloud',
    year: '2025',
    issueDate: '2025',
    credentialUrl: 'https://www.cloudskillsboost.google/public_profiles/1d6231f9-0092-4ce0-930c-16e553e6dbaa',
    certificateImage: '',
    category: 'program',
    iconKey: 'coins',
    description:
      'Earned multiple skill badges and hands-on laboratory milestones through the Google Cloud Arcade program.',
    order: 3,
    status: 'published',
    isVisible: true,
  },
];

export const INITIAL_FAQS = [
  {
    question: 'What roles and opportunities are you currently open to?',
    answer:
      'I am currently pursuing my MCA at MANIT Bhopal (2023–2026) and am open to software engineering roles, full-stack internships, and collaborative engineering projects.',
    category: 'Availability',
    order: 1,
    status: 'published',
    isVisible: true,
  },
  {
    question: 'What is your primary software engineering stack?',
    answer:
      'My core stack includes React, JavaScript/TypeScript, HTML5/CSS3, Node.js, Express.js, MongoDB, and MySQL, supported by Java, C, Git, and Docker workflows.',
    category: 'Stack',
    order: 2,
    status: 'published',
    isVisible: true,
  },
  {
    question: 'How is the best way to reach out about a project or role?',
    answer:
      'You can submit an inquiry directly through the contact form on this page or email vishal.jatav.it@gmail.com. LinkedIn and GitHub channels are also active.',
    category: 'Contact',
    order: 3,
    status: 'published',
    isVisible: true,
  },
];

export const INITIAL_RESUME_CONFIG = {
  key: 'primary',
  sourceUrl: 'https://drive.google.com/file/d/1hP_acuKE5K2w-2wWdI6KXylSsUt-0pm9/view?usp=drive_link',
  downloadUrl: 'https://drive.google.com/uc?export=download&id=1hP_acuKE5K2w-2wWdI6KXylSsUt-0pm9',
  externalUrl: 'https://drive.google.com/file/d/1hP_acuKE5K2w-2wWdI6KXylSsUt-0pm9/view?usp=sharing',
  filename: 'Vishal_Resume.pdf',
  lastUpdatedLabel: '',
  documentFormat: 'PDF (Google Drive)',
  summaryNote: 'Hosted on Google Drive with embedded inline preview and direct fallback download.',
  highlights: [
    'MCA Candidate at MANIT Bhopal (2023–2026)',
    'Full-Stack MERN & MySQL Application Engineering',
    'REST API Architecture, Security & Responsive UI',
  ],
  isVisible: true,
};
