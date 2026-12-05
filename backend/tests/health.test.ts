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
