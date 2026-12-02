import { AppError } from '../utils/AppError.js';
import { stripControlChars } from '../utils/sanitize.js';

const STRICT_EMAIL_REGEX = /^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']{2,}$/;

export function validateContactInput(data) {
  const { name, email, message, website } = data || {};

  // Honeypot trap: bots filling hidden field receive a benign response without persistence or email
  if (typeof website === 'string' && website.trim().length > 0) {
    return { isSpam: true };
  }

  const sanitizedName = typeof name === 'string'
    ? stripControlChars(name, { replacement: ' ' }).trim()
    : '';
  if (sanitizedName.length < 2) {
    throw new AppError('Name is required and must be at least 2 characters.', 400);
  }
  if (sanitizedName.length > 100) {
    throw new AppError('Name cannot exceed 100 characters.', 400);
  }

  const sanitizedEmail = typeof email === 'string'
    ? stripControlChars(email).trim().toLowerCase()
    : '';
  if (!sanitizedEmail || sanitizedEmail.length > 254 || !STRICT_EMAIL_REGEX.test(sanitizedEmail)) {
    throw new AppError('Please provide a valid email address.', 400);
  }

  const normalizedMessage = typeof message === 'string'
    ? stripControlChars(message, { preserveNewlines: true }).trim()
    : '';
  if (normalizedMessage.length < 10) {
    throw new AppError('Message is required and must be at least 10 characters.', 400);
  }
  if (normalizedMessage.length > 5000) {
    throw new AppError('Message cannot exceed 5000 characters.', 400);
  }

  return {
    isSpam: false,
    name: sanitizedName,
    email: sanitizedEmail,
    message: normalizedMessage,
  };
}

