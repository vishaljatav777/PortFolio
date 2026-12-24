import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import app from '../../src/app.js';
import { isDbConnected } from '../../src/config/db.js';
import { isSmtpConfigured } from '../../src/services/emailService.js';

describe('Portfolio REST API', () => {
  it('GET / returns minimal ok status without exposing API route map', async () => {
    const res = await request(app).get('/');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.status, 'ok');
    assert.equal(res.body.endpoints, undefined);
    assert.equal(res.body.documentation, undefined);
  });

  it('GET /api/health returns healthy status payload', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.status, 'healthy');
    assert.ok(['connected', 'disconnected'].includes(res.body.database));
  });

  it('GET /api/projects returns project list with unified WebP images', async () => {
    const res = await request(app).get('/api/projects');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.ok(Array.isArray(res.body.data));
    assert.ok(res.body.data.length >= 1);

    const calc = res.body.data.find((p) => p.id === 'calculator');
    assert.ok(calc);
    assert.equal(calc.image, '/projects/calculator.webp');
  });

  it('GET /api/projects?featured=true limits both the result and count to featured projects', async () => {
    const all = await request(app).get('/api/projects');
    const featured = await request(app).get('/api/projects?featured=true');
    const expected = all.body.data.filter((project) => project.featured);
    assert.equal(featured.status, 200);
    assert.equal(featured.body.count, expected.length);
    assert.deepEqual(featured.body.data, expected);
  });

  it('GET /api/projects/:id resolves slug IDs and returns 404 for unknown IDs', async () => {
    const foundRes = await request(app).get('/api/projects/calculator');
    assert.equal(foundRes.status, 200);
    assert.equal(foundRes.body.data.title, 'Simple Calculator');

    const missingRes = await request(app).get('/api/projects/does-not-exist');
    assert.equal(missingRes.status, 404);
    assert.equal(missingRes.body.success, false);
  });

  it('POST /api/contact validates inputs and handles honeypot safely', async () => {
    const invalidRes = await request(app)
      .post('/api/contact')
      .send({ name: 'A', email: 'invalid', message: 'short' });
    assert.equal(invalidRes.status, 400);
    assert.equal(invalidRes.body.success, false);

    const spamRes = await request(app)
      .post('/api/contact')
      .send({
        name: 'Spam Bot',
        email: 'bot@example.com',
        message: 'Automated message content',
        website: 'http://spam.test',
      });
    assert.equal(spamRes.status, 201);
    assert.equal(spamRes.body.success, true);
    assert.equal(spamRes.body.data.id, null);
  });

  it('POST /api/contact returns 503 instead of false 201 when both DB and SMTP are unavailable', async (t) => {
    if (isDbConnected() || isSmtpConfigured()) {
      t.skip('Skipped because live DB or SMTP is configured in this environment');
      return;
    }

    const res = await request(app)
      .post('/api/contact')
      .send({
        name: 'Jane Doe',
        email: 'jane@example.com',
        message: 'Checking durable contact delivery behavior.',
      });

    assert.equal(res.status, 503);
    assert.equal(res.body.success, false);
  });

  it('returns 404 JSON envelope for unknown routes', async () => {
    const res = await request(app).get('/api/nonexistent-route');
    assert.equal(res.status, 404);
    assert.equal(res.body.success, false);
  });

  it('validates analytics and rating endpoints and handles disconnected DB cleanly', async () => {
    const badVisitRes = await request(app)
      .post('/api/analytics/visit')
      .send({ sessionId: 'short', visitorId: '' });
    assert.equal(badVisitRes.status, 400);
    assert.equal(badVisitRes.body.success, false);

    const badRatingRes = await request(app)
      .post('/api/ratings')
      .send({ rating: 9, feedback: 'Invalid star score' });
    assert.equal(badRatingRes.status, 400);
    assert.equal(badRatingRes.body.success, false);

    const spamRatingRes = await request(app)
      .post('/api/ratings')
      .send({ rating: 5, feedback: 'Spam message', website: 'http://bot.test' });
    assert.equal(spamRatingRes.status, 201);
    assert.equal(spamRatingRes.body.success, true);

    if (!isDbConnected()) {
      const visitorsRes = await request(app).get('/api/analytics/visitors');
      assert.equal(visitorsRes.status, 503);
      assert.equal(visitorsRes.body.success, false);

      const ratingsRes = await request(app).get('/api/ratings');
      assert.equal(ratingsRes.status, 503);
      assert.equal(ratingsRes.body.success, false);
    }
  });

  it('GET /api/portfolio exposes published CMS payload and fallback cleanly', async () => {
    const res = await request(app).get('/api/portfolio');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.ok(res.body.data.profile);
    assert.ok(Array.isArray(res.body.data.projects));
    assert.ok(Array.isArray(res.body.data.skills));
    assert.ok(Array.isArray(res.body.data.education));
    assert.ok(Array.isArray(res.body.data.experience));
    assert.ok(Array.isArray(res.body.data.achievements));
    assert.ok(res.body.data.resume);
  });
});
