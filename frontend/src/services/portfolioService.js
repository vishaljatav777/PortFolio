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
      'Great software mirrors flagship engineering: disciplined under the hood, effortlessly responsive in motion, and built to endure real-world constraints.',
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
  achievements: achievementsData,
  resume: {
    sourceUrl: RESUME_URL,
    downloadUrl: '',
    externalUrl: '',
    filename: 'Vishal_Resume.pdf',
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
