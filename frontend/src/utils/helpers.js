/**
 * Frontend Utility Functions
 */

export const CONTACT_LIMITS = {
  NAME_MIN: 2,
  NAME_MAX: 100,
  EMAIL_MAX: 254,
  MESSAGE_MIN: 10,
  MESSAGE_MAX: 5000,
};

export function validateEmail(email) {
  const normalized = String(email || '').trim().toLowerCase();
  if (!normalized || normalized.length > CONTACT_LIMITS.EMAIL_MAX) {
    return false;
  }
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized);
}

/**
 * Validates contact form fields using the same bounds enforced by the backend API.
 * @param {{ name?: string, email?: string, message?: string }} data
 * @returns {{ isValid: boolean, errors: Record<string, string>, firstError: string }}
 */
export function validateContactForm(data) {
  const errors = {};
  const name = String(data?.name || '').trim();
  const email = String(data?.email || '').trim();
  const message = String(data?.message || '').trim();

  if (name.length < CONTACT_LIMITS.NAME_MIN) {
    errors.name = `Name must be at least ${CONTACT_LIMITS.NAME_MIN} characters.`;
  } else if (name.length > CONTACT_LIMITS.NAME_MAX) {
    errors.name = `Name cannot exceed ${CONTACT_LIMITS.NAME_MAX} characters.`;
  }

  if (!validateEmail(email)) {
    errors.email = 'Please provide a valid email address.';
  }

  if (message.length < CONTACT_LIMITS.MESSAGE_MIN) {
    errors.message = `Message must be at least ${CONTACT_LIMITS.MESSAGE_MIN} characters.`;
  } else if (message.length > CONTACT_LIMITS.MESSAGE_MAX) {
    errors.message = `Message cannot exceed ${CONTACT_LIMITS.MESSAGE_MAX} characters.`;
  }

  const firstError = Object.values(errors)[0] || '';
  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    firstError,
  };
}

export function scrollToSection(sectionId) {
  const element = document.getElementById(sectionId);
  if (element) {
    element.scrollIntoView({ behavior: 'smooth' });
  }
}

