import { isDbConnected } from '../config/db.js';
import { AppError } from '../utils/AppError.js';
import { isStrictObjectId } from '../utils/objectId.js';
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
import { INITIAL_PROFILE, INITIAL_RESUME_CONFIG } from '../constants/portfolioDefaults.js';
import { invalidatePortfolioContentCache } from './portfolioContentService.js';
import { recordAdminAudit } from './adminAuthService.js';

function assertDbReady() {
  if (!isDbConnected()) {
    throw new AppError('Database connection unavailable.', 503);
  }
}

function assertValidObjectId(id, label = 'Record') {
  if (!isStrictObjectId(id)) {
    throw new AppError(`Invalid ${label.toLowerCase()} identifier.`, 400);
  }
}

/* --- Profile & Resume Singletons --- */
export async function getProfileForAdmin() {
  assertDbReady();
  const doc = await PortfolioProfile.findOne({ key: 'primary' }).lean();
  return doc || INITIAL_PROFILE;
}

export async function upsertProfileForAdmin(payload, adminId) {
  assertDbReady();
  const updated = await PortfolioProfile.findOneAndUpdate(
    { key: 'primary' },
    { $set: { ...payload, key: 'primary' } },
    { upsert: true, returnDocument: 'after', runValidators: true }
  ).lean();

  invalidatePortfolioContentCache();
  await recordAdminAudit({
    adminId,
    action: 'PROFILE_UPDATED',
    entityType: 'profile',
    entityId: 'primary',
    summary: `Updated portfolio profile for ${updated.fullName}`,
  });

  return updated;
}

export async function getResumeForAdmin() {
  assertDbReady();
  const doc = await ResumeConfig.findOne({ key: 'primary' }).lean();
  return doc || INITIAL_RESUME_CONFIG;
}

export async function upsertResumeForAdmin(payload, adminId) {
  assertDbReady();
  const updated = await ResumeConfig.findOneAndUpdate(
    { key: 'primary' },
    { $set: { ...payload, key: 'primary' } },
    { upsert: true, returnDocument: 'after', runValidators: true }
  ).lean();

  invalidatePortfolioContentCache();
  await recordAdminAudit({
    adminId,
    action: 'RESUME_UPDATED',
    entityType: 'resume',
    entityId: 'primary',
    summary: `Updated resume configuration (${updated.isVisible ? 'visible' : 'hidden'})`,
  });

  return updated;
}

/* --- Projects CRUD (supports ObjectId or slug `id`) --- */
export async function listProjectsForAdmin() {
  assertDbReady();
  return Project.find().sort({ order: 1, createdAt: -1 }).lean();
}

export async function createProjectForAdmin(payload, adminId) {
  assertDbReady();
  try {
    const created = await Project.create(payload);
    invalidatePortfolioContentCache();
    await recordAdminAudit({
      adminId,
      action: 'PROJECT_CREATED',
      entityType: 'project',
      entityId: created.id,
      summary: `Created project "${created.title}" (${created.status})`,
    });
    return created.toObject();
  } catch (err) {
    if (err?.code === 11000) {
      throw new AppError(`A project with slug ID "${payload.id}" already exists.`, 409);
    }
    throw err;
  }
}

export async function updateProjectForAdmin(identifier, payload, adminId) {
  assertDbReady();
  const query = isStrictObjectId(identifier)
    ? { $or: [{ _id: identifier }, { id: identifier }] }
    : { id: identifier };

  try {
    const updated = await Project.findOneAndUpdate(
      query,
      { $set: payload },
      { returnDocument: 'after', runValidators: true }
    ).lean();

    if (!updated) {
      throw new AppError('Project not found.', 404);
    }

    invalidatePortfolioContentCache();
    await recordAdminAudit({
      adminId,
      action: 'PROJECT_UPDATED',
      entityType: 'project',
      entityId: updated.id,
      summary: `Updated project "${updated.title}" (${updated.status})`,
    });

    return updated;
  } catch (err) {
    if (err?.code === 11000) {
      throw new AppError('Another project already uses that slug ID.', 409);
    }
    throw err;
  }
}

export async function deleteProjectForAdmin(identifier, adminId) {
  assertDbReady();
  const query = isStrictObjectId(identifier)
    ? { $or: [{ _id: identifier }, { id: identifier }] }
    : { id: identifier };

  const deleted = await Project.findOneAndDelete(query).lean();
  if (!deleted) {
    throw new AppError('Project not found.', 404);
  }

  invalidatePortfolioContentCache();
  await recordAdminAudit({
    adminId,
    action: 'PROJECT_DELETED',
    entityType: 'project',
    entityId: deleted.id,
    summary: `Deleted project "${deleted.title}"`,
  });

  return deleted;
}

/* --- Uniform CRUD Factory for Collections --- */
function createEntityCrudService({ Model, entityType, labelKey = 'title', defaultSort = { order: 1, createdAt: 1 } }) {
  const upper = entityType.toUpperCase();

  return {
    async list() {
      assertDbReady();
      return Model.find().sort(defaultSort).lean();
    },

    async create(payload, adminId) {
      assertDbReady();
      const created = await Model.create(payload);
      invalidatePortfolioContentCache();
      await recordAdminAudit({
        adminId,
        action: `${upper}_CREATED`,
        entityType,
        entityId: String(created._id),
        summary: `Created ${entityType} "${created[labelKey] || created._id}"`,
      });
      return created.toObject();
    },

    async update(id, payload, adminId) {
      assertDbReady();
      assertValidObjectId(id, entityType);
      const updated = await Model.findByIdAndUpdate(
        id,
        { $set: payload },
        { returnDocument: 'after', runValidators: true }
      ).lean();

      if (!updated) {
        throw new AppError(`${entityType} record not found.`, 404);
      }

      invalidatePortfolioContentCache();
      await recordAdminAudit({
        adminId,
        action: `${upper}_UPDATED`,
        entityType,
        entityId: String(updated._id),
        summary: `Updated ${entityType} "${updated[labelKey] || updated._id}"`,
      });
      return updated;
    },

    async remove(id, adminId) {
      assertDbReady();
      assertValidObjectId(id, entityType);
      const deleted = await Model.findByIdAndDelete(id).lean();
      if (!deleted) {
        throw new AppError(`${entityType} record not found.`, 404);
      }

      invalidatePortfolioContentCache();
      await recordAdminAudit({
        adminId,
        action: `${upper}_DELETED`,
        entityType,
        entityId: String(deleted._id),
        summary: `Deleted ${entityType} "${deleted[labelKey] || deleted._id}"`,
      });
      return deleted;
    },
  };
}

export const skillAdminService = createEntityCrudService({
  Model: Skill,
  entityType: 'skill',
  labelKey: 'name',
});

export const educationAdminService = createEntityCrudService({
  Model: Education,
  entityType: 'education',
  labelKey: 'qualification',
});

export const experienceAdminService = createEntityCrudService({
  Model: Experience,
  entityType: 'experience',
  labelKey: 'role',
});

export const achievementAdminService = createEntityCrudService({
  Model: Achievement,
  entityType: 'achievement',
  labelKey: 'title',
});

export const faqAdminService = createEntityCrudService({
  Model: Faq,
  entityType: 'faq',
  labelKey: 'question',
});

function sanitizeContactRecord(doc) {
  if (!doc || typeof doc !== 'object') return doc;
  const clean = { ...doc };
  delete clean.ipAddress;
  delete clean.ipHash;
  return clean;
}

/* --- Contact Inbox & Rating Moderation --- */
export async function listContactsForAdmin() {
  assertDbReady();
  const rows = await Contact.find().sort({ createdAt: -1 }).limit(200).select('-ipAddress -ipHash').lean();
  return rows.map(sanitizeContactRecord);
}

export async function updateContactStatusForAdmin(id, status, adminId) {
  assertDbReady();
  assertValidObjectId(id, 'Contact');
  const updated = await Contact.findByIdAndUpdate(
    id,
    { $set: { status } },
    { returnDocument: 'after', runValidators: true }
  ).lean();

  if (!updated) throw new AppError('Contact inquiry not found.', 404);

  await recordAdminAudit({
    adminId,
    action: 'CONTACT_STATUS_UPDATED',
    entityType: 'contact',
    entityId: String(updated._id),
    summary: `Marked inquiry from ${updated.name} as ${status}`,
  });

  return sanitizeContactRecord(updated);
}

export async function deleteContactForAdmin(id, adminId) {
  assertDbReady();
  assertValidObjectId(id, 'Contact');
  const deleted = await Contact.findByIdAndDelete(id).lean();
  if (!deleted) throw new AppError('Contact inquiry not found.', 404);

  await recordAdminAudit({
    adminId,
    action: 'CONTACT_DELETED',
    entityType: 'contact',
    entityId: String(deleted._id),
    summary: `Deleted contact inquiry from ${deleted.name}`,
  });

  return sanitizeContactRecord(deleted);
}

export async function listRatingsForAdmin() {
  assertDbReady();
  return WebsiteRating.find()
    .sort({ createdAt: -1 })
    .limit(200)
    .select('-raterHash -ipHash')
    .lean();
}

export async function updateRatingModerationForAdmin(id, moderationStatus, adminId) {
  assertDbReady();
  assertValidObjectId(id, 'Rating');
  const updated = await WebsiteRating.findByIdAndUpdate(
    id,
    { $set: { moderationStatus } },
    { returnDocument: 'after', runValidators: true }
  )
    .select('-raterHash -ipHash')
    .lean();

  if (!updated) throw new AppError('Rating entry not found.', 404);

  await recordAdminAudit({
    adminId,
    action: 'RATING_MODERATED',
    entityType: 'rating',
    entityId: String(updated._id),
    summary: `Set rating moderation to ${moderationStatus} (${updated.rating}★)`,
  });

  return updated;
}

export async function deleteRatingForAdmin(id, adminId) {
  assertDbReady();
  assertValidObjectId(id, 'Rating');
  const deleted = await WebsiteRating.findByIdAndDelete(id).lean();
  if (!deleted) throw new AppError('Rating entry not found.', 404);

  await recordAdminAudit({
    adminId,
    action: 'RATING_DELETED',
    entityType: 'rating',
    entityId: String(deleted._id),
    summary: `Deleted ${deleted.rating}★ portfolio rating`,
  });

  const cleanDeleted = { ...deleted };
  delete cleanDeleted.raterHash;
  delete cleanDeleted.ipHash;
  return cleanDeleted;
}
