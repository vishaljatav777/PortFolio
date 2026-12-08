import { describe, it, expect } from 'vitest';
import { FaCode, FaReact, FaGithub } from 'react-icons/fa';
import { AVAILABLE_ICON_KEYS, resolveIconComponent } from '../utils/iconRegistry';

describe('CMS Icon Registry', () => {
  it('resolves known serializable icon keys deterministically to icon components', () => {
    expect(resolveIconComponent('react')).toBe(FaReact);
    expect(resolveIconComponent('github')).toBe(FaGithub);
    expect(AVAILABLE_ICON_KEYS.length).toBeGreaterThanOrEqual(20);
  });

  it('returns the fallback icon component safely for unknown or empty icon keys', () => {
    expect(resolveIconComponent('unknown-key')).toBe(FaCode);
    expect(resolveIconComponent('')).toBe(FaCode);
    expect(resolveIconComponent(null, FaGithub)).toBe(FaGithub);
  });
});
