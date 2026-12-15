import {
  validateAchievementPayload,
  validateContactStatusPayload,
  validateEducationPayload,
  validateExperiencePayload,
  validateFaqPayload,
  validateProfilePayload,
  validateProjectPayload,
  validateRatingModerationPayload,
  validateResumeConfigPayload,
  validateSkillPayload,
} from '../validators/adminCmsValidator.js';
import {
  achievementAdminService,
  createProjectForAdmin,
  deleteContactForAdmin,
  deleteProjectForAdmin,
  deleteRatingForAdmin,
  educationAdminService,
  experienceAdminService,
  faqAdminService,
  getProfileForAdmin,
  getResumeForAdmin,
  listContactsForAdmin,
  listProjectsForAdmin,
  listRatingsForAdmin,
  skillAdminService,
  updateContactStatusForAdmin,
  updateProjectForAdmin,
  updateRatingModerationForAdmin,
  upsertProfileForAdmin,
  upsertResumeForAdmin,
} from '../services/adminCmsService.js';

function noStoreJson(res, statusCode, payload) {
  res.setHeader('Cache-Control', 'no-store');
  res.status(statusCode).json(payload);
}

/* --- Profile & Resume --- */
export async function getAdminProfile(req, res, next) {
  try {
    const data = await getProfileForAdmin();
    noStoreJson(res, 200, { success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function saveAdminProfile(req, res, next) {
  try {
    const validated = validateProfilePayload(req.body);
    const data = await upsertProfileForAdmin(validated, req.admin.id);
    noStoreJson(res, 200, { success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function getAdminResume(req, res, next) {
  try {
    const data = await getResumeForAdmin();
    noStoreJson(res, 200, { success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function saveAdminResume(req, res, next) {
  try {
    const validated = validateResumeConfigPayload(req.body);
    const data = await upsertResumeForAdmin(validated, req.admin.id);
    noStoreJson(res, 200, { success: true, data });
  } catch (err) {
    next(err);
  }
}

/* --- Projects --- */
export async function getAdminProjects(req, res, next) {
  try {
    const data = await listProjectsForAdmin();
    noStoreJson(res, 200, { success: true, count: data.length, data });
  } catch (err) {
    next(err);
  }
}

export async function createAdminProject(req, res, next) {
  try {
    const validated = validateProjectPayload(req.body, { isPartial: false });
    const data = await createProjectForAdmin(validated, req.admin.id);
    noStoreJson(res, 201, { success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function updateAdminProject(req, res, next) {
  try {
    const isPartial = req.method === 'PATCH';
    const validated = validateProjectPayload(req.body, { isPartial });
    const data = await updateProjectForAdmin(req.params.id, validated, req.admin.id);
    noStoreJson(res, 200, { success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function deleteAdminProject(req, res, next) {
  try {
    await deleteProjectForAdmin(req.params.id, req.admin.id);
    noStoreJson(res, 200, { success: true, message: 'Project deleted.' });
  } catch (err) {
    next(err);
  }
}

/* --- Generic Collection Controller Factory --- */
function createEntityControllers(service, validator, entityName) {
  return {
    list: async (req, res, next) => {
      try {
        const data = await service.list();
        noStoreJson(res, 200, { success: true, count: data.length, data });
      } catch (err) {
        next(err);
      }
    },
    create: async (req, res, next) => {
      try {
        const validated = validator(req.body, { isPartial: false });
        const data = await service.create(validated, req.admin.id);
        noStoreJson(res, 201, { success: true, data });
      } catch (err) {
        next(err);
      }
    },
    update: async (req, res, next) => {
      try {
        const isPartial = req.method === 'PATCH';
        const validated = validator(req.body, { isPartial });
        const data = await service.update(req.params.id, validated, req.admin.id);
        noStoreJson(res, 200, { success: true, data });
      } catch (err) {
        next(err);
      }
    },
    remove: async (req, res, next) => {
      try {
        await service.remove(req.params.id, req.admin.id);
        noStoreJson(res, 200, { success: true, message: `${entityName} deleted.` });
      } catch (err) {
        next(err);
      }
    },
  };
}

export const skillsController = createEntityControllers(skillAdminService, validateSkillPayload, 'Skill');
export const educationController = createEntityControllers(educationAdminService, validateEducationPayload, 'Education');
export const experienceController = createEntityControllers(experienceAdminService, validateExperiencePayload, 'Experience');
export const achievementsController = createEntityControllers(achievementAdminService, validateAchievementPayload, 'Achievement');
export const faqsController = createEntityControllers(faqAdminService, validateFaqPayload, 'FAQ');

/* --- Contact Inbox & Rating Moderation --- */
export async function getAdminContacts(req, res, next) {
  try {
    const data = await listContactsForAdmin();
    noStoreJson(res, 200, { success: true, count: data.length, data });
  } catch (err) {
    next(err);
  }
}

export async function updateAdminContactStatus(req, res, next) {
  try {
    const status = validateContactStatusPayload(req.body);
    const data = await updateContactStatusForAdmin(req.params.id, status, req.admin.id);
    noStoreJson(res, 200, { success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function deleteAdminContact(req, res, next) {
  try {
    await deleteContactForAdmin(req.params.id, req.admin.id);
    noStoreJson(res, 200, { success: true, message: 'Contact inquiry deleted.' });
  } catch (err) {
    next(err);
  }
}

export async function getAdminRatings(req, res, next) {
  try {
    const data = await listRatingsForAdmin();
    noStoreJson(res, 200, { success: true, count: data.length, data });
  } catch (err) {
    next(err);
  }
}

export async function updateAdminRatingModeration(req, res, next) {
  try {
    const moderationStatus = validateRatingModerationPayload(req.body);
    const data = await updateRatingModerationForAdmin(req.params.id, moderationStatus, req.admin.id);
    noStoreJson(res, 200, { success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function deleteAdminRating(req, res, next) {
  try {
    await deleteRatingForAdmin(req.params.id, req.admin.id);
    noStoreJson(res, 200, { success: true, message: 'Rating entry deleted.' });
  } catch (err) {
    next(err);
  }
}
