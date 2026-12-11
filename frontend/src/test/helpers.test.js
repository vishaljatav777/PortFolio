import { describe, it, expect } from 'vitest';
import { CONTACT_LIMITS, validateContactForm, validateEmail } from '../utils/helpers';
import { normalizeApiBaseUrl } from '../constants';
import { buildApiUrl } from '../services/api';

describe('normalizeApiBaseUrl', () => {
  it('appends /api when omitted, strips trailing slashes, and prevents /api/api duplicates', () => {
    expect(normalizeApiBaseUrl('https://api.example.com')).toBe('https://api.example.com/api');
    expect(normalizeApiBaseUrl('https://api.example.com/')).toBe('https://api.example.com/api');
    expect(normalizeApiBaseUrl('https://api.example.com/api/')).toBe('https://api.example.com/api');
    expect(normalizeApiBaseUrl('https://api.example.com/api/api')).toBe('https://api.example.com/api');
    expect(normalizeApiBaseUrl('/api')).toBe('/api');
    expect(normalizeApiBaseUrl('/api/')).toBe('/api');
    expect(normalizeApiBaseUrl('')).toBe('');
    expect(normalizeApiBaseUrl('', true)).toBe('/api');
    expect(buildApiUrl('/api', '/admin/auth/me')).toBe('/api/admin/auth/me');
    expect(buildApiUrl('/api', '/api/admin/auth/me')).toBe('/api/admin/auth/me');
    expect(buildApiUrl('https://api.example.com/api', '/api/projects')).toBe(
      'https://api.example.com/api/projects'
    );
  });
});

describe('validateEmail', () => {
  it('accepts valid email addresses and rejects malformed or overly long ones', () => {
    expect(validateEmail('jane@example.com')).toBe(true);
    expect(validateEmail('bad-email')).toBe(false);
    expect(validateEmail(`${'a'.repeat(CONTACT_LIMITS.EMAIL_MAX)}@example.com`)).toBe(false);
  });
});

describe('validateContactForm', () => {
  it('validates valid inputs and rejects out-of-bounds fields', () => {
    const valid = validateContactForm({
      name: 'Jane Doe',
      email: 'jane@example.com',
      message: 'Hello Vishal, interested in working together.',
    });
    expect(valid.isValid).toBe(true);
    expect(valid.errors).toEqual({});

    const invalid = validateContactForm({
      name: 'J',
      email: 'invalid',
      message: 'short',
    });
    expect(invalid.isValid).toBe(false);
    expect(invalid.errors.name).toBeTruthy();
    expect(invalid.errors.email).toBeTruthy();
    expect(invalid.errors.message).toBeTruthy();
  });
});
