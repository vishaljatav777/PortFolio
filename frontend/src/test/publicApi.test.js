import { afterEach, describe, expect, it, vi } from 'vitest';
import { submitContactMessage } from '../services/contactService';
import { fetchProjectById, fetchProjects } from '../services/projectService';
import { normalizePortfolioContent } from '../services/portfolioService';

vi.mock('../constants', async (importOriginal) => ({
  ...(await importOriginal()),
  API_BASE_URL: '/api',
}));

afterEach(() => vi.unstubAllGlobals());

describe('Public API responses', () => {
  it('keeps deliberately empty CMS lists empty', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json({ success: true, data: [] })));
    expect(await fetchProjects()).toEqual([]);
    expect(normalizePortfolioContent({ skills: [] }).skillCategories).toEqual([]);
  });

  it('propagates project 404s even for slugs included in the offline defaults', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(
      Response.json({ success: false }, { status: 404 })
    ));
    await expect(fetchProjectById('calculator')).rejects.toMatchObject({ status: 404 });
  });

  it('lets the projects UI offer retry on a network failure', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Network down')));
    await expect(fetchProjects()).rejects.toThrow();
  });

  it('only confirms contact delivery when the API acknowledges it', async () => {
    vi.stubGlobal('fetch', vi.fn()
      .mockResolvedValueOnce(new Response('<html>SPA fallback</html>'))
      .mockResolvedValueOnce(Response.json({ success: false }))
      .mockResolvedValueOnce(Response.json({ success: true, message: 'Received' })));
    await expect(submitContactMessage({})).rejects.toThrow();
    await expect(submitContactMessage({})).rejects.toThrow();
    await expect(submitContactMessage({})).resolves.toEqual({ success: true, message: 'Received' });
  });
});
