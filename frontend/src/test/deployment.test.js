import { describe, expect, it } from 'vitest';
import { headers, rewrites } from '../../vercel.json';

const matches = (source, path) => new RegExp('^' + source + '$').test(path);

describe('Vercel routing', () => {
  it('proxies both the API root and nested API endpoints before the SPA fallback', () => {
    const root = rewrites.find((rule) => rule.source === '/api');
    const nested = rewrites.find((rule) => rule.source === '/api/:path*');
    expect(root.destination).toMatch(/^https:\/\/.+\/api$/);
    expect(nested?.destination).toBe(root.destination + '/:path*');
  });

  it('routes direct case study visits to React and reserves asset caching for files', () => {
    const spa = rewrites.find((rule) => rule.destination === '/index.html');
    for (const path of ['/', '/projects', '/projects/calculator', '/admin/projects']) {
      expect(matches(spa.source, path), path).toBe(true);
    }
    for (const path of [
      '/api', '/api/portfolio', '/projects/calculator.webp', '/models/bmw-m4.glb',
      '/draco/draco_decoder.wasm', '/assets/app.js', '/Resume.pdf',
    ]) {
      expect(matches(spa.source, path), path).toBe(false);
    }
    const projectCache = headers.find((rule) => rule.source.startsWith('/projects/'));
    expect(matches(projectCache.source, '/projects/calculator.webp')).toBe(true);
    expect(matches(projectCache.source, '/projects/calculator')).toBe(false);
  });

  it('allows only the local PDF to be embedded by the portfolio', () => {
    const frameHeaders = (path) => headers
      .filter((rule) => matches(rule.source, path))
      .flatMap((rule) => rule.headers)
      .filter(({ key }) => ['X-Frame-Options', 'Content-Security-Policy'].includes(key))
      .map(({ value }) => value);
    expect(frameHeaders('/Resume.pdf')).toEqual(['SAMEORIGIN', "frame-ancestors 'self'"]);
    expect(frameHeaders('/resume')).toEqual(['DENY', expect.stringContaining("frame-ancestors 'none'")]);
  });
});
