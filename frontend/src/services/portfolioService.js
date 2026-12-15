import { apiClient } from './api';
import { RESUME_URL } from '../constants';
import { achievementsData } from '../data/achievementsData';
import { educationData } from '../data/educationData';
import { projectsData } from '../data/projectsData';
import { skillCategories } from '../data/skillsData';
import { contactInfo, socialLinks } from '../data/socialLinks';
import { resolveIconComponent } from '../utils/iconRegistry';

export const DEFAULT_PORTFOLIO_CONTENT = {
  profile: {
    fullName: 'Vishal Jatav',
    professionalTitle: 'A Creative Web Developer',
    heroGreeting: 'Welcome to my portfolio',
    shortIntroduction:
      'Specialized in building exceptional and accessible digital experiences, with a focus on developing responsive full-stack web applications.',
    aboutHeadline: 'Who I Am',
    aboutDescription: '',
    philosophyQuote:
      'Focused on clean architecture, maintainable code, and responsive, accessible web interfaces.',
    locationBadge: 'MANIT Bhopal • MCA',
    profileImage: '',
    aboutImage: '',
    email: contactInfo.email,
    phone: '',
    location: contactInfo.location,
    socialLinks: socialLinks.map((s) => ({
      name: s.name,
      url: s.url,
      iconKey: s.name.toLowerCase(),
      icon: s.icon,
    })),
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
  },
  projects: projectsData,
  skillCategories,
  education: educationData,
  experience: [],
  achievements: achievementsData.map((a, idx) => ({
    ...a,
    category: idx === 2 ? 'program' : 'competition',
  })),
  faqs: [
    {
      question: 'What roles and opportunities are you currently open to?',
      answer:
        'I am currently pursuing my MCA at MANIT Bhopal (2023–2026) and am open to software engineering roles, full-stack internships, and collaborative engineering projects.',
      category: 'Availability',
    },
    {
      question: 'What is your primary software engineering stack?',
      answer:
        'My core stack includes React, JavaScript/TypeScript, HTML5/CSS3, Node.js, Express.js, MongoDB, and MySQL, supported by Java, C, Git, and Docker workflows.',
      category: 'Stack',
    },
    {
      question: 'How is the best way to reach out about a project or role?',
      answer:
        'You can submit an inquiry directly through the contact form on this page or email vishal.jatav.it@gmail.com. LinkedIn and GitHub channels are also active.',
      category: 'Contact',
    },
  ],
  resume: {
    sourceUrl: RESUME_URL,
    downloadUrl: '',
    externalUrl: '',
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
  },
};

export function groupSkillsByCategory(flatSkills) {
  if (!Array.isArray(flatSkills) || flatSkills.length === 0) {
    return skillCategories;
  }

  const groupedMap = new Map();
  for (const item of flatSkills) {
    const categoryName = item.category || 'General';
    if (!groupedMap.has(categoryName)) {
      groupedMap.set(categoryName, []);
    }
    groupedMap.get(categoryName).push({
      ...item,
      icon: item.icon || resolveIconComponent(item.iconKey),
    });
  }

  return Array.from(groupedMap.entries()).map(([title, skills]) => ({
    title,
    skills,
  }));
}

export function normalizePortfolioContent(rawData) {
  if (!rawData || typeof rawData !== 'object') {
    return DEFAULT_PORTFOLIO_CONTENT;
  }

  const rawProfile = rawData.profile && typeof rawData.profile === 'object' ? rawData.profile : {};
  const mergedProfile = {
    ...DEFAULT_PORTFOLIO_CONTENT.profile,
    ...rawProfile,
    highlights:
      Array.isArray(rawProfile.highlights) && rawProfile.highlights.length > 0
        ? rawProfile.highlights
        : DEFAULT_PORTFOLIO_CONTENT.profile.highlights,
    whatIBuild:
      Array.isArray(rawProfile.whatIBuild) && rawProfile.whatIBuild.length > 0
        ? rawProfile.whatIBuild
        : DEFAULT_PORTFOLIO_CONTENT.profile.whatIBuild,
    interests:
      Array.isArray(rawProfile.interests) && rawProfile.interests.length > 0
        ? rawProfile.interests
        : DEFAULT_PORTFOLIO_CONTENT.profile.interests,
    socialLinks:
      Array.isArray(rawProfile.socialLinks) && rawProfile.socialLinks.length > 0
        ? rawProfile.socialLinks.map((s) => ({
            ...s,
            icon: s.icon || resolveIconComponent(s.iconKey || s.name?.toLowerCase()),
          }))
        : DEFAULT_PORTFOLIO_CONTENT.profile.socialLinks,
  };

  const normalizedSkills = Array.isArray(rawData.skills)
    ? groupSkillsByCategory(rawData.skills)
    : DEFAULT_PORTFOLIO_CONTENT.skillCategories;

  const normalizedEducation = Array.isArray(rawData.education)
    ? rawData.education.map((edu) => ({
        ...edu,
        degree: edu.degree || edu.qualification,
        date: edu.date || edu.dateLabel || [edu.startDate, edu.endDate].filter(Boolean).join(' - '),
        details:
          Array.isArray(edu.details) && edu.details.length > 0
            ? edu.details
            : edu.description
              ? [edu.description]
              : [],
      }))
    : DEFAULT_PORTFOLIO_CONTENT.education;

  const normalizedAchievements = Array.isArray(rawData.achievements)
    ? rawData.achievements.map((ach) => ({
        ...ach,
        link: ach.link || ach.credentialUrl || '',
        year: ach.year || ach.issueDate || '',
        icon: ach.icon || resolveIconComponent(ach.iconKey),
      }))
    : DEFAULT_PORTFOLIO_CONTENT.achievements;

  const normalizedResume = {
    ...DEFAULT_PORTFOLIO_CONTENT.resume,
    ...(rawData.resume && typeof rawData.resume === 'object' ? rawData.resume : {}),
  };

  return {
    profile: mergedProfile,
    projects: Array.isArray(rawData.projects) ? rawData.projects : DEFAULT_PORTFOLIO_CONTENT.projects,
    skillCategories: normalizedSkills,
    education: normalizedEducation,
    experience: Array.isArray(rawData.experience) ? rawData.experience : [],
    achievements: normalizedAchievements,
    faqs: Array.isArray(rawData.faqs) ? rawData.faqs : DEFAULT_PORTFOLIO_CONTENT.faqs,
    resume: normalizedResume,
  };
}

export async function fetchPublicPortfolio() {
  try {
    const response = await apiClient('/portfolio', { timeout: 4000 });
    if (response?.data) {
      return normalizePortfolioContent(response.data);
    }
    return DEFAULT_PORTFOLIO_CONTENT;
  } catch {
    return DEFAULT_PORTFOLIO_CONTENT;
  }
}
