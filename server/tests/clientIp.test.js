import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { loginAs, request, resetDb, startTestDb, stopTestDb } from './helpers/testServer.js';

beforeAll(startTestDb);
afterAll(stopTestDb);
beforeEach(resetDb);

describe('GET /api/admin/client-ip (TRUST_PROXY deploy check)', () => {
  it('shows the admin the IP the rate limiters see next to the raw proxy headers', async () => {
    const admin = await loginAs('admin@bedlink.demo');
    const res = await admin.get('/api/admin/client-ip').set('X-Forwarded-For', '203.0.113.7');
    expect(res.status).toBe(200);
    expect(res.body.data).toMatchObject({ xForwardedFor: '203.0.113.7', trueClientIp: null, cfConnectingIp: null });
    expect(typeof res.body.data.ip).toBe('string');
  });

  it('is refused to anonymous callers and non-admins', async () => {
    expect((await request().get('/api/admin/client-ip')).status).toBe(401);
    const dispatcher = await loginAs('dispatcher1@bedlink.demo');
    expect((await dispatcher.get('/api/admin/client-ip')).status).toBe(403);
  });
});
