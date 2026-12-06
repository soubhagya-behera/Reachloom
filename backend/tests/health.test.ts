import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';

const app = createApp();

describe('health endpoint', () => {
  it('reports status, ai mode, mail flag and db connectivity', async () => {
    const response = await request(app).get('/api/health');
    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({
      status: 'ok',
      aiMode: expect.stringMatching(/deterministic|ollama_polished/),
      mailEnabled: expect.any(Boolean),
      dbConnected: expect.any(Boolean),
    });
    expect(typeof response.body.startedAt).toBe('string');
  });

  it('returns the documented error shape for unknown routes', async () => {
    const response = await request(app).get('/api/does-not-exist');
    expect(response.status).toBe(404);
    expect(response.body.error).toMatchObject({
      code: 'NOT_FOUND',
      message: expect.any(String),
      requestId: expect.any(String),
    });
  });
});

describe('CORS origin handling', () => {
  async function preflight(origin: string) {
    return request(app)
      .options('/api/profile')
      .set('Origin', origin)
      .set('Access-Control-Request-Method', 'GET');
  }

  it('allows the configured dev origin', async () => {
    const response = await preflight('http://localhost:5173');
    expect(response.headers['access-control-allow-origin']).toBe('http://localhost:5173');
  });

  it('allows loopback variants used locally (127.0.0.1, fallback Vite ports)', async () => {
    for (const origin of ['http://127.0.0.1:5173', 'http://localhost:5174']) {
      const response = await preflight(origin);
      expect(response.headers['access-control-allow-origin']).toBe(origin);
    }
  });

  it('exposes x-reachloom-workspace so cross-origin JS can read workspace status', async () => {
    const response = await request(app).get('/api/profile').set('Origin', 'http://localhost:5174');
    expect(response.status).toBe(404);
    expect(response.headers['x-reachloom-workspace']).toBe('created');
    expect(response.headers['access-control-expose-headers']).toContain('x-reachloom-workspace');
  });

  it('does not allow non-loopback origins', async () => {
    const response = await preflight('https://evil.example.com');
    expect(response.headers['access-control-allow-origin']).toBeUndefined();
  });
});
