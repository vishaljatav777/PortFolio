import { AppError } from '../utils/AppError.js';
import { stripControlChars } from '../utils/sanitize.js';

const STRICT_EMAIL_REGEX = /^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']{2,}$/;

export function validateAdminLoginInput(data) {
  const { email, password } = data || {};

  const normalizedEmail =
    typeof email === 'string' ? stripControlChars(email).trim().toLowerCase() : '';

  if (
    !normalizedEmail ||
    normalizedEmail.length > 254 ||
    !STRICT_EMAIL_REGEX.test(normalizedEmail)
  ) {
    throw new AppError('Please provide a valid admin email address.', 400);
  }

  if (typeof password !== 'string' || password.length < 8 || password.length > 128) {
    throw new AppError('Password must be between 8 and 128 characters.', 400);
  }

  return {
    email: normalizedEmail,
    password,
  };
}

export function validateStrongPassword(password) {
  if (typeof password !== 'string' || password.length < 12 || password.length > 128) {
    throw new AppError('Admin password must be between 12 and 128 characters.', 400);
  }

  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const hasDigit = /\d/.test(password);
  const hasSymbol = /[^A-Za-z0-9]/.test(password);

  if (!hasUpper || !hasLower || !hasDigit || !hasSymbol) {
    throw new AppError(
      'Admin password must include uppercase, lowercase, numeric, and special characters.',
      400
    );
  }
}

export function validateChangePasswordInput(data) {
  const { currentPassword, newPassword } = data || {};

  if (
    typeof currentPassword !== 'string' ||
    currentPassword.length < 8 ||
    currentPassword.length > 128
  ) {
    throw new AppError('Current password must be between 8 and 128 characters.', 400);
  }

  validateStrongPassword(newPassword);

  if (currentPassword === newPassword) {
    throw new AppError('New password must differ from your current password.', 400);
  }

  return {
    currentPassword,
    newPassword,
  };
}
