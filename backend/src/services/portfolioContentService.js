import { isDbConnected } from '../config/db.js';
import { logger } from '../utils/logger.js';
import { AppError } from '../utils/AppError.js';
import { Project } from '../models/Project.js';
import { PortfolioProfile } from '../models/PortfolioProfile.js';
import { Skill } from '../models/Skill.js';
import { Education } from '../models/Education.js';
import { Experience } from '../models/Experience.js';
import { Achievement } from '../models/Achievement.js';
import { Faq } from '../models/Faq.js';
import { ResumeConfig } from '../models/ResumeConfig.js';
import { Contact } from '../models/Contact.js';
import { WebsiteRating } from '../models/WebsiteRating.js';
import { AdminAuditLog } from '../models/AdminAuditLog.js';
import { getAllProjects, PUBLIC_PROJECT_FILTER } from './projectService.js';
import {
  INITIAL_ACHIEVEMENTS,
  INITIAL_EDUCATION,
  INITIAL_EXPERIENCES,
  INITIAL_FAQS,
  INITIAL_PROFILE,
  INITIAL_RESUME_CONFIG,
  INITIAL_SKILLS,
} from '../constants/portfolioDefaults.js';

const CACHE_TTL_MS = 60 * 1000;

export const PUBLIC_CMS_FILTER = {
  status: { $ne: 'draft' },
  isVisible: { $ne: false },
};

let publicPortfolioCache = null;
let cacheExpiresAt = 0;

export function invalidatePortfolioContentCache() {
  publicPortfolioCache = null;
  cacheExpiresAt = 0;
}

async function fetchPublishedList(Model, fallbackList, label) {
  if (!isDbConnected()) return fallbackList;

  try {
    const hasRecords = await Model.exists({});
    if (!hasRecords) return fallbackList;

    return await Model.find(PUBLIC_CMS_FILTER)
      .sort({ order: 1, createdAt: 1 })
      .lean();
  } catch (err) {
    logger.warn(`Failed to fetch public ${label} from MongoDB, using fallback:`, err.message);
    return fallbackList;
  }
}

async function fetchPublishedProfile() {
  if (!isDbConnected()) return INITIAL_PROFILE;

  try {
    const profileDoc = await PortfolioProfile.findOne({ key: 'primary' }).lean();
    if (!profileDoc) return INITIAL_PROFILE;
    if (profileDoc.status === 'draft') return INITIAL_PROFILE;
    return profileDoc;
  } catch (err) {
    logger.warn('Failed to fetch portfolio profile from MongoDB, using fallback:', err.message);
    return INITIAL_PROFILE;
  }
}

async function fetchPublishedResumeConfig() {
  if (!isDbConnected()) return INITIAL_RESUME_CONFIG;

  try {
    const resumeDoc = await ResumeConfig.findOne({ key: 'primary' }).lean();
    if (!resumeDoc) return INITIAL_RESUME_CONFIG;
    if (resumeDoc.isVisible === false) return { isVisible: false };
    return resumeDoc;
  } catch (err) {
    logger.warn('Failed to fetch resume config from MongoDB, using fallback:', err.message);
    return INITIAL_RESUME_CONFIG;
  }
}

export async function getPublicPortfolioContent() {
  if (publicPortfolioCache && Date.now() < cacheExpiresAt) {
    return publicPortfolioCache;
  }

  const [profile, projects, skills, education, experience, achievements, faqs, resume] =
    await Promise.all([
      fetchPublishedProfile(),
      getAllProjects(),
      fetchPublishedList(Skill, INITIAL_SKILLS, 'skills'),
      fetchPublishedList(Education, INITIAL_EDUCATION, 'education'),
      fetchPublishedList(Experience, INITIAL_EXPERIENCES, 'experience'),
      fetchPublishedList(Achievement, INITIAL_ACHIEVEMENTS, 'achievements'),
      fetchPublishedList(Faq, INITIAL_FAQS, 'faqs'),
      fetchPublishedResumeConfig(),
    ]);

  const payload = {
    profile,
    projects,
    skills,
    education,
    experience,
    achievements,
    faqs,
    resume,
  };

  if (isDbConnected()) {
    publicPortfolioCache = payload;
    cacheExpiresAt = Date.now() + CACHE_TTL_MS;
  }

  return payload;
}

export async function getAdminOverviewStats() {
  if (!isDbConnected()) {
    throw new AppError('Database connection unavailable for admin overview.', 503);
  }

  const [
    totalProjects,
    publishedProjects,
    draftProjects,
    totalSkills,
    publishedSkills,
    totalEducation,
    totalExperience,
    totalAchievements,
    totalFaqs,
    unreadContacts,
    totalContacts,
    pendingRatings,
    totalRatings,
    recentLogs,
  ] = await Promise.all([
    Project.countDocuments(),
    Project.countDocuments(PUBLIC_PROJECT_FILTER),
    Project.countDocuments({ status: 'draft' }),
    Skill.countDocuments(),
    Skill.countDocuments(PUBLIC_CMS_FILTER),
    Education.countDocuments(),
    Experience.countDocuments(),
    Achievement.countDocuments(),
    Faq.countDocuments(),
    Contact.countDocuments({ status: 'new' }),
    Contact.countDocuments(),
    WebsiteRating.countDocuments({ moderationStatus: 'pending' }),
    WebsiteRating.countDocuments(),
    AdminAuditLog.find()
      .sort({ createdAt: -1 })
      .limit(8)
      .select('action entityType entityId summary createdAt')
      .lean(),
  ]);

  return {
    projects: {
      total: totalProjects,
      published: publishedProjects,
      draft: draftProjects,
    },
    sections: {
      skills: totalSkills,
      publishedSkills,
      education: totalEducation,
      experience: totalExperience,
      achievements: totalAchievements,
      faqs: totalFaqs,
    },
    inbox: {
      unreadContacts,
      totalContacts,
      pendingRatings,
      totalRatings,
    },
    recentUpdates: recentLogs || [],
  };
}
