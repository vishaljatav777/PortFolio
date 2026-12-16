import { AppError } from '../utils/AppError.js';
import { stripControlChars } from '../utils/sanitize.js';

const STRICT_EMAIL_REGEX = /^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']{2,}$/;
const SLUG_ID_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const VALID_PUBLISH_STATUSES = new Set(['draft', 'published']);
const VALID_PROJECT_GROUPS = new Set(['signature', 'experiment']);
const VALID_ACHIEVEMENT_CATEGORIES = new Set(['competition', 'program', 'certification', 'milestone']);
const VALID_CONTACT_STATUSES = new Set(['new', 'read', 'archived']);
const VALID_MODERATION_STATUSES = new Set(['pending', 'approved', 'rejected']);

export function sanitizeText(value, { maxLen = 500, minLen = 0, preserveNewlines = false, required = false, fieldName = 'Field' } = {}) {
  if (typeof value !== 'string') {
    if (required) throw new AppError(`${fieldName} is required.`, 400);
    return '';
  }

  const cleaned = stripControlChars(value, { preserveNewlines }).trim();

  if (required && cleaned.length === 0) {
    throw new AppError(`${fieldName} is required.`, 400);
  }
  if (minLen > 0 && cleaned.length < minLen) {
    throw new AppError(`${fieldName} must be at least ${minLen} characters.`, 400);
  }
  if (cleaned.length > maxLen) {
    throw new AppError(`${fieldName} cannot exceed ${maxLen} characters.`, 400);
  }

  return cleaned;
}

export function validateSafeUrl(value, { maxLen = 500, required = false, allowRelative = true, fieldName = 'URL' } = {}) {
  const cleaned = sanitizeText(value, { maxLen, required, fieldName });
  if (!cleaned) return '';

  if (allowRelative && cleaned.startsWith('/') && !cleaned.startsWith('//')) {
    return cleaned;
  }

  try {
    const parsed = new URL(cleaned);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      throw new AppError(`${fieldName} must use https://, http://, or a safe relative path.`, 400);
    }
    return cleaned;
  } catch (err) {
    if (err instanceof AppError) throw err;
    throw new AppError(`${fieldName} must be a valid URL.`, 400);
  }
}

export function sanitizeStringList(input, { maxItems = 20, maxItemLen = 120, fieldName = 'Items' } = {}) {
  if (!Array.isArray(input)) return [];
  const items = [];
  for (const raw of input) {
    if (typeof raw !== 'string') continue;
    const cleaned = sanitizeText(raw, { maxLen: maxItemLen, fieldName });
    if (cleaned) items.push(cleaned);
    if (items.length >= maxItems) break;
  }
  return items;
}

export function sanitizeUrlList(input, { maxItems = 12, maxItemLen = 500, fieldName = 'Images' } = {}) {
  if (!Array.isArray(input)) return [];
  const urls = [];
  for (const raw of input) {
    if (typeof raw !== 'string') continue;
    const trimmed = raw.trim();
    if (!trimmed) continue;
    urls.push(validateSafeUrl(trimmed, { maxLen: maxItemLen, fieldName }));
    if (urls.length >= maxItems) break;
  }
  return urls;
}

function sanitizeProjectGallery(input) {
  if (!Array.isArray(input)) return [];
  const items = [];
  for (let i = 0; i < input.length; i += 1) {
    const raw = input[i];
    if (typeof raw === 'string') {
      const cleanedUrl = validateSafeUrl(raw, { maxLen: 500, fieldName: 'Gallery image URL' });
      if (cleanedUrl) items.push({ url: cleanedUrl, caption: '', order: i });
    } else if (raw && typeof raw === 'object') {
      const cleanedUrl = validateSafeUrl(raw.url || '', { maxLen: 500, fieldName: 'Gallery image URL' });
      if (!cleanedUrl) continue;
      items.push({
        url: cleanedUrl,
        caption: sanitizeText(raw.caption || '', { maxLen: 240, fieldName: 'Image caption' }),
        order: normalizeOrder(raw.order ?? i),
      });
    }
    if (items.length >= 16) break;
  }
  return items;
}

const MAX_PROJECT_CUSTOM_SECTIONS = 8;

function sanitizeProjectCustomSections(input) {
  if (!Array.isArray(input)) return [];
  const sections = [];
  for (let i = 0; i < input.length; i += 1) {
    const raw = input[i];
    if (!raw || typeof raw !== 'object') continue;
    const title = sanitizeText(raw.title || '', { maxLen: 120, fieldName: 'Section title' });
    const body = sanitizeText(raw.body || '', {
      maxLen: 6000,
      preserveNewlines: true,
      fieldName: 'Section content',
    });
    if (!title && !body) continue;
    if (!title) {
      throw new AppError('Each custom project section requires a title.', 400);
    }
    if (sections.length >= MAX_PROJECT_CUSTOM_SECTIONS) {
      throw new AppError(
        `A project cannot have more than ${MAX_PROJECT_CUSTOM_SECTIONS} custom sections.`,
        400
      );
    }
    sections.push({
      title,
      body,
      order: normalizeOrder(raw.order ?? i),
    });
  }
  return sections;
}

function normalizePublishStatus(status) {
  if (status === undefined || status === null || status === '') return 'published';
  if (typeof status !== 'string' || !VALID_PUBLISH_STATUSES.has(status.trim())) {
    throw new AppError('Status must be either "draft" or "published".', 400);
  }
  return status.trim();
}

function normalizeOrder(order) {
  if (order === undefined || order === null || order === '') return 0;
  const num = Number(order);
  if (!Number.isFinite(num)) throw new AppError('Order must be a valid number.', 400);
  return Math.max(-1000, Math.min(10000, Math.trunc(num)));
}

export function validateProfilePayload(body) {
  const data = body || {};
  const email = sanitizeText(data.email, { maxLen: 254, required: true, fieldName: 'Email' }).toLowerCase();
  if (!STRICT_EMAIL_REGEX.test(email)) {
    throw new AppError('Please provide a valid email address.', 400);
  }

  const rawSocials = Array.isArray(data.socialLinks) ? data.socialLinks : [];
  const socialLinks = rawSocials
    .slice(0, 12)
    .map((item) => {
      const name = sanitizeText(item?.name, { maxLen: 50, required: true, fieldName: 'Social name' });
      const url = validateSafeUrl(item?.url, { maxLen: 500, required: true, allowRelative: false, fieldName: `${name} URL` });
      const iconKey = sanitizeText(item?.iconKey || 'globe', { maxLen: 50, fieldName: 'Social icon key' }) || 'globe';
      return { name, url, iconKey };
    });

  const rawHighlights = Array.isArray(data.highlights) ? data.highlights : [];
  const highlights = rawHighlights.slice(0, 6).map((item, idx) => ({
    code: sanitizeText(item?.code || String(idx + 1).padStart(2, '0'), { maxLen: 16 }),
    title: sanitizeText(item?.title, { maxLen: 100, required: true, fieldName: 'Highlight title' }),
    description: sanitizeText(item?.description, { maxLen: 500, fieldName: 'Highlight description' }),
  }));

  const rawWhatIBuild = Array.isArray(data.whatIBuild) ? data.whatIBuild : [];
  const whatIBuild = rawWhatIBuild.slice(0, 6).map((item, idx) => ({
    code: sanitizeText(item?.code || String(idx + 1).padStart(2, '0'), { maxLen: 16 }),
    title: sanitizeText(item?.title, { maxLen: 100, required: true, fieldName: 'Build item title' }),
    description: sanitizeText(item?.description, { maxLen: 500, fieldName: 'Build item description' }),
  }));

  const rawInterests = Array.isArray(data.interests) ? data.interests : [];
  const interests = rawInterests.slice(0, 8).map((item, idx) => ({
    code: sanitizeText(item?.code || String(idx + 1).padStart(2, '0'), { maxLen: 16 }),
    title: sanitizeText(item?.title, { maxLen: 100, required: true, fieldName: 'Interest title' }),
    detail: sanitizeText(item?.detail, { maxLen: 500, fieldName: 'Interest detail' }),
  }));

  return {
    fullName: sanitizeText(data.fullName, { maxLen: 120, minLen: 2, required: true, fieldName: 'Full name' }),
    professionalTitle: sanitizeText(data.professionalTitle, { maxLen: 160, minLen: 2, required: true, fieldName: 'Professional title' }),
    heroGreeting: sanitizeText(data.heroGreeting, { maxLen: 120, fieldName: 'Hero greeting' }),
    shortIntroduction: sanitizeText(data.shortIntroduction, { maxLen: 1000, minLen: 10, required: true, preserveNewlines: true, fieldName: 'Short introduction' }),
    aboutHeadline: sanitizeText(data.aboutHeadline, { maxLen: 120, fieldName: 'About headline' }) || 'Who I Am',
    aboutDescription: sanitizeText(data.aboutDescription, { maxLen: 5000, minLen: 20, required: true, preserveNewlines: true, fieldName: 'About description' }),
    philosophyQuote: sanitizeText(data.philosophyQuote, { maxLen: 600, preserveNewlines: true, fieldName: 'Philosophy quote' }),
    locationBadge: sanitizeText(data.locationBadge, { maxLen: 120, fieldName: 'Location badge' }),
    profileImage: validateSafeUrl(data.profileImage || '', { maxLen: 500, fieldName: 'Profile image URL' }),
    aboutImage: validateSafeUrl(data.aboutImage || '', { maxLen: 500, fieldName: 'About image URL' }),
    email,
    phone: sanitizeText(data.phone || '', { maxLen: 40, fieldName: 'Phone' }),
    location: sanitizeText(data.location || '', { maxLen: 160, fieldName: 'Location' }),
    socialLinks,
    highlights,
    whatIBuild,
    interests,
    journeyText: sanitizeText(data.journeyText || '', { maxLen: 4000, preserveNewlines: true, fieldName: 'My journey' }),
    drivesMeText: sanitizeText(data.drivesMeText || '', { maxLen: 3000, preserveNewlines: true, fieldName: 'What drives me' }),
    developmentApproachText: sanitizeText(data.developmentApproachText || '', { maxLen: 3000, preserveNewlines: true, fieldName: 'Development approach' }),
    beyondCodingText: sanitizeText(data.beyondCodingText || '', { maxLen: 3000, preserveNewlines: true, fieldName: 'Beyond coding' }),
    futureDirectionText: sanitizeText(data.futureDirectionText || '', { maxLen: 3000, preserveNewlines: true, fieldName: 'Future direction' }),
    collaborationIntro: sanitizeText(data.collaborationIntro || '', { maxLen: 1500, preserveNewlines: true, fieldName: 'Collaboration intro' }),
    availabilityNote: sanitizeText(data.availabilityNote || '', { maxLen: 200, fieldName: 'Availability note' }),
    responseTime: sanitizeText(data.responseTime || '', { maxLen: 120, fieldName: 'Response time' }),
    status: normalizePublishStatus(data.status),
  };
}

export function validateProjectPayload(body, { isPartial = false } = {}) {
  const data = body || {};
  const payload = {};

  if (!isPartial || data.id !== undefined) {
    const slug = sanitizeText(data.id, { maxLen: 100, minLen: 2, required: true, fieldName: 'Project slug ID' }).toLowerCase();
    if (!SLUG_ID_REGEX.test(slug)) {
      throw new AppError('Project slug ID may only contain lowercase letters, numbers, and hyphens.', 400);
    }
    payload.id = slug;
  }

  if (!isPartial || data.title !== undefined) {
    payload.title = sanitizeText(data.title, { maxLen: 120, minLen: 2, required: true, fieldName: 'Project title' });
  }
  if (!isPartial || data.description !== undefined) {
    payload.description = sanitizeText(data.description, { maxLen: 2000, minLen: 10, required: true, preserveNewlines: true, fieldName: 'Project description' });
  }
  if (!isPartial || data.overview !== undefined) {
    payload.overview = sanitizeText(data.overview || '', { maxLen: 8000, preserveNewlines: true, fieldName: 'Project overview' });
  }
  if (!isPartial || data.architecture !== undefined) {
    payload.architecture = sanitizeText(data.architecture || '', { maxLen: 8000, preserveNewlines: true, fieldName: 'Architecture details' });
  }
  if (!isPartial || data.engineeringDecisions !== undefined) {
    payload.engineeringDecisions = sanitizeText(data.engineeringDecisions || '', { maxLen: 8000, preserveNewlines: true, fieldName: 'Engineering decisions' });
  }
  if (!isPartial || data.challenges !== undefined) {
    payload.challenges = sanitizeText(data.challenges || '', { maxLen: 8000, preserveNewlines: true, fieldName: 'Challenges' });
  }
  if (!isPartial || data.solutions !== undefined) {
    payload.solutions = sanitizeText(data.solutions || '', { maxLen: 8000, preserveNewlines: true, fieldName: 'Solutions' });
  }
  if (!isPartial || data.sectionGroup !== undefined) {
    const cleanGroup = typeof data.sectionGroup === 'string' && data.sectionGroup.trim() ? data.sectionGroup.trim() : 'signature';
    if (!VALID_PROJECT_GROUPS.has(cleanGroup)) {
      throw new AppError('Project section group must be "signature" or "experiment".', 400);
    }
    payload.sectionGroup = cleanGroup;
  }
  if (!isPartial || data.tags !== undefined) {
    payload.tags = sanitizeStringList(data.tags, { maxItems: 20, maxItemLen: 50, fieldName: 'Technologies' });
  }
  if (!isPartial || data.liveLink !== undefined) {
    payload.liveLink = validateSafeUrl(data.liveLink || '', { maxLen: 500, allowRelative: false, fieldName: 'Live URL' });
  }
  if (!isPartial || data.codeLink !== undefined) {
    payload.codeLink = validateSafeUrl(data.codeLink || '', { maxLen: 500, allowRelative: false, fieldName: 'GitHub / Source URL' });
  }
  if (!isPartial || data.image !== undefined) {
    payload.image = validateSafeUrl(data.image || '', { maxLen: 500, fieldName: 'Thumbnail image URL' });
  }
  if (!isPartial || data.gallery !== undefined) {
    payload.gallery = sanitizeProjectGallery(data.gallery);
  }
  if (!isPartial || data.customSections !== undefined) {
    payload.customSections = sanitizeProjectCustomSections(data.customSections);
  }
  if (!isPartial || data.images !== undefined) {
    payload.images = sanitizeUrlList(data.images, { maxItems: 16, fieldName: 'Additional image URLs' });
  }
  if (!isPartial || data.videoUrl !== undefined) {
    payload.videoUrl = validateSafeUrl(data.videoUrl || '', { maxLen: 500, fieldName: 'Video URL' });
  }
  if (!isPartial || data.featured !== undefined) {
    payload.featured = Boolean(data.featured);
  }
  if (!isPartial || data.order !== undefined) {
    payload.order = normalizeOrder(data.order);
  }
  if (!isPartial || data.status !== undefined) {
    payload.status = normalizePublishStatus(data.status);
  }
  if (!isPartial || data.isVisible !== undefined) {
    payload.isVisible = data.isVisible === undefined ? true : Boolean(data.isVisible);
  }

  if (isPartial && Object.keys(payload).length === 0) {
    throw new AppError('At least one valid project field must be provided to update.', 400);
  }

  return payload;
}

export function validateSkillPayload(body, { isPartial = false } = {}) {
  const data = body || {};
  const payload = {};

  if (!isPartial || data.name !== undefined) {
    payload.name = sanitizeText(data.name, { maxLen: 80, minLen: 1, required: true, fieldName: 'Skill name' });
  }
  if (!isPartial || data.category !== undefined) {
    payload.category = sanitizeText(data.category, { maxLen: 80, minLen: 2, required: true, fieldName: 'Skill category' });
  }
  if (!isPartial || data.iconKey !== undefined) {
    payload.iconKey = sanitizeText(data.iconKey || '', { maxLen: 50, fieldName: 'Icon key' });
  }
  if (!isPartial || data.imageUrl !== undefined) {
    payload.imageUrl = validateSafeUrl(data.imageUrl || '', { maxLen: 500, fieldName: 'Skill image URL' });
  }
  if (!isPartial || data.className !== undefined) {
    payload.className = sanitizeText(data.className || '', { maxLen: 40, fieldName: 'Style class' });
  }
  if (!isPartial || data.proficiency !== undefined) {
    payload.proficiency = sanitizeText(data.proficiency || '', { maxLen: 50, fieldName: 'Proficiency' });
  }
  if (!isPartial || data.order !== undefined) {
    payload.order = normalizeOrder(data.order);
  }
  if (!isPartial || data.status !== undefined) {
    payload.status = normalizePublishStatus(data.status);
  }
  if (!isPartial || data.isVisible !== undefined) {
    payload.isVisible = data.isVisible === undefined ? true : Boolean(data.isVisible);
  }

  if (isPartial && Object.keys(payload).length === 0) {
    throw new AppError('At least one valid skill field must be provided to update.', 400);
  }

  return payload;
}

export function validateEducationPayload(body, { isPartial = false } = {}) {
  const data = body || {};
  const payload = {};

  if (!isPartial || data.institution !== undefined) {
    payload.institution = sanitizeText(data.institution, { maxLen: 200, minLen: 2, required: true, fieldName: 'Institution' });
  }
  if (!isPartial || data.qualification !== undefined) {
    payload.qualification = sanitizeText(data.qualification, { maxLen: 160, minLen: 2, required: true, fieldName: 'Qualification' });
  }
  if (!isPartial || data.fieldOfStudy !== undefined) {
    payload.fieldOfStudy = sanitizeText(data.fieldOfStudy || '', { maxLen: 160, fieldName: 'Field of study' });
  }
  if (!isPartial || data.startDate !== undefined) {
    payload.startDate = sanitizeText(data.startDate || '', { maxLen: 40, fieldName: 'Start date' });
  }
  if (!isPartial || data.endDate !== undefined) {
    payload.endDate = sanitizeText(data.endDate || '', { maxLen: 40, fieldName: 'End date' });
  }
  if (!isPartial || data.dateLabel !== undefined) {
    payload.dateLabel = sanitizeText(data.dateLabel || '', { maxLen: 60, fieldName: 'Date range label' });
  }
  if (!isPartial || data.description !== undefined) {
    payload.description = sanitizeText(data.description || '', { maxLen: 2000, preserveNewlines: true, fieldName: 'Description' });
  }
  if (!isPartial || data.details !== undefined) {
    payload.details = sanitizeStringList(data.details, { maxItems: 10, maxItemLen: 500, fieldName: 'Details' });
  }
  if (!isPartial || data.order !== undefined) {
    payload.order = normalizeOrder(data.order);
  }
  if (!isPartial || data.status !== undefined) {
    payload.status = normalizePublishStatus(data.status);
  }
  if (!isPartial || data.isVisible !== undefined) {
    payload.isVisible = data.isVisible === undefined ? true : Boolean(data.isVisible);
  }

  if (isPartial && Object.keys(payload).length === 0) {
    throw new AppError('At least one valid education field must be provided to update.', 400);
  }

  return payload;
}

export function validateExperiencePayload(body, { isPartial = false } = {}) {
  const data = body || {};
  const payload = {};

  if (!isPartial || data.organization !== undefined) {
    payload.organization = sanitizeText(data.organization, { maxLen: 160, minLen: 2, required: true, fieldName: 'Organization' });
  }
  if (!isPartial || data.role !== undefined) {
    payload.role = sanitizeText(data.role, { maxLen: 140, minLen: 2, required: true, fieldName: 'Role' });
  }
  if (!isPartial || data.startDate !== undefined) {
    payload.startDate = sanitizeText(data.startDate, { maxLen: 40, minLen: 2, required: true, fieldName: 'Start date' });
  }
  if (!isPartial || data.endDate !== undefined) {
    payload.endDate = sanitizeText(data.endDate || '', { maxLen: 40, fieldName: 'End date' });
  }
  if (!isPartial || data.isCurrent !== undefined) {
    payload.isCurrent = Boolean(data.isCurrent);
  }
  if (!isPartial || data.description !== undefined) {
    payload.description = sanitizeText(data.description, { maxLen: 3000, minLen: 10, required: true, preserveNewlines: true, fieldName: 'Description' });
  }
  if (!isPartial || data.technologies !== undefined) {
    payload.technologies = sanitizeStringList(data.technologies, { maxItems: 20, maxItemLen: 50, fieldName: 'Technologies' });
  }
  if (!isPartial || data.order !== undefined) {
    payload.order = normalizeOrder(data.order);
  }
  if (!isPartial || data.status !== undefined) {
    payload.status = normalizePublishStatus(data.status);
  }
  if (!isPartial || data.isVisible !== undefined) {
    payload.isVisible = data.isVisible === undefined ? true : Boolean(data.isVisible);
  }

  if (isPartial && Object.keys(payload).length === 0) {
    throw new AppError('At least one valid experience field must be provided to update.', 400);
  }

  return payload;
}

export function validateAchievementPayload(body, { isPartial = false } = {}) {
  const data = body || {};
  const payload = {};

  if (!isPartial || data.title !== undefined) {
    payload.title = sanitizeText(data.title, { maxLen: 160, minLen: 2, required: true, fieldName: 'Achievement title' });
  }
  if (!isPartial || data.issuer !== undefined) {
    payload.issuer = sanitizeText(data.issuer, { maxLen: 120, minLen: 2, required: true, fieldName: 'Issuing organization' });
  }
  if (!isPartial || data.year !== undefined) {
    payload.year = sanitizeText(data.year || '', { maxLen: 16, fieldName: 'Year' });
  }
  if (!isPartial || data.issueDate !== undefined) {
    payload.issueDate = sanitizeText(data.issueDate || '', { maxLen: 40, fieldName: 'Issue date' });
  }
  if (!isPartial || data.credentialUrl !== undefined) {
    payload.credentialUrl = validateSafeUrl(data.credentialUrl || '', { maxLen: 500, allowRelative: false, fieldName: 'Credential URL' });
  }
  if (!isPartial || data.certificateImage !== undefined) {
    payload.certificateImage = validateSafeUrl(data.certificateImage || '', { maxLen: 500, fieldName: 'Certificate image URL' });
  }
  if (data.category !== undefined) {
    const cleanCat = typeof data.category === 'string' ? data.category.trim().toLowerCase() : 'certification';
    if (!VALID_ACHIEVEMENT_CATEGORIES.has(cleanCat)) {
      throw new AppError('Achievement category must be competition, program, certification, or milestone.', 400);
    }
    payload.category = cleanCat;
  }
  if (!isPartial || data.iconKey !== undefined) {
    payload.iconKey = sanitizeText(data.iconKey || 'certificate', { maxLen: 50, fieldName: 'Icon key' }) || 'certificate';
  }
  if (!isPartial || data.description !== undefined) {
    payload.description = sanitizeText(data.description, { maxLen: 1500, minLen: 10, required: true, preserveNewlines: true, fieldName: 'Description' });
  }
  if (!isPartial || data.featured !== undefined) {
    payload.featured = Boolean(data.featured);
  }
  if (!isPartial || data.order !== undefined) {
    payload.order = normalizeOrder(data.order);
  }
  if (!isPartial || data.status !== undefined) {
    payload.status = normalizePublishStatus(data.status);
  }
  if (!isPartial || data.isVisible !== undefined) {
    payload.isVisible = data.isVisible === undefined ? true : Boolean(data.isVisible);
  }

  if (isPartial && Object.keys(payload).length === 0) {
    throw new AppError('At least one valid achievement field must be provided to update.', 400);
  }

  return payload;
}

export function validateResumeConfigPayload(body) {
  const data = body || {};
  return {
    sourceUrl: validateSafeUrl(data.sourceUrl, { maxLen: 600, required: true, fieldName: 'Resume source URL' }),
    downloadUrl: validateSafeUrl(data.downloadUrl || '', { maxLen: 600, fieldName: 'Download URL' }),
    externalUrl: validateSafeUrl(data.externalUrl || '', { maxLen: 600, allowRelative: false, fieldName: 'External URL' }),
    filename: sanitizeText(data.filename || 'Vishal_Resume.pdf', { maxLen: 120, fieldName: 'Filename' }) || 'Vishal_Resume.pdf',
    lastUpdatedLabel: sanitizeText(data.lastUpdatedLabel || '', { maxLen: 80, fieldName: 'Last updated label' }),
    documentFormat: sanitizeText(data.documentFormat || 'PDF (Google Drive)', { maxLen: 80, fieldName: 'Document format' }) || 'PDF (Google Drive)',
    summaryNote: sanitizeText(data.summaryNote || '', { maxLen: 600, preserveNewlines: true, fieldName: 'Summary note' }),
    highlights: sanitizeStringList(data.highlights, { maxItems: 8, maxItemLen: 240, fieldName: 'Resume highlights' }),
    isVisible: data.isVisible === undefined ? true : Boolean(data.isVisible),
  };
}

export function validateFaqPayload(body, { isPartial = false } = {}) {
  const data = body || {};
  const payload = {};

  if (!isPartial || data.question !== undefined) {
    payload.question = sanitizeText(data.question, { maxLen: 300, minLen: 5, required: true, fieldName: 'FAQ question' });
  }
  if (!isPartial || data.answer !== undefined) {
    payload.answer = sanitizeText(data.answer, { maxLen: 2500, minLen: 5, required: true, preserveNewlines: true, fieldName: 'FAQ answer' });
  }
  if (!isPartial || data.category !== undefined) {
    payload.category = sanitizeText(data.category || 'General', { maxLen: 80, fieldName: 'FAQ category' }) || 'General';
  }
  if (!isPartial || data.order !== undefined) {
    payload.order = normalizeOrder(data.order);
  }
  if (!isPartial || data.status !== undefined) {
    payload.status = normalizePublishStatus(data.status);
  }
  if (!isPartial || data.isVisible !== undefined) {
    payload.isVisible = data.isVisible === undefined ? true : Boolean(data.isVisible);
  }

  if (isPartial && Object.keys(payload).length === 0) {
    throw new AppError('At least one valid FAQ field must be provided to update.', 400);
  }

  return payload;
}

export function validateContactStatusPayload(body) {
  const status = typeof body?.status === 'string' ? body.status.trim() : '';
  if (!VALID_CONTACT_STATUSES.has(status)) {
    throw new AppError('Contact status must be "new", "read", or "archived".', 400);
  }
  return status;
}

export function validateRatingModerationPayload(body) {
  const moderationStatus =
    typeof body?.moderationStatus === 'string' ? body.moderationStatus.trim() : '';
  if (!VALID_MODERATION_STATUSES.has(moderationStatus)) {
    throw new AppError('Moderation status must be "pending", "approved", or "rejected".', 400);
  }
  return moderationStatus;
}
