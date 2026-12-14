// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest';
import request from 'supertest';

const app = require('../../services/app');

describe('Prometheus telemetry', () => {
  it('exposes request and process metrics without counting scrapes', async () => {
    await request(app).get('/healthz');
    const res = await request(app).get('/metrics');

    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toContain('text/plain');
    expect(res.text).toContain('# HELP homelab_homepage_http_requests_total');
    expect(res.text).toMatch(/homelab_homepage_http_requests_total\{method="GET",status_code="200"\} [1-9]\d*/);
    expect(res.text).toContain('homelab_homepage_process_cpu_user_seconds_total');
  });

  it('writes JSON request logs without query-string values', async () => {
    const log = vi.spyOn(console, 'info').mockImplementation(() => {});
    await request(app).get('/no-such-page?token=do-not-log');

    const entry = JSON.parse(log.mock.calls[0][0]);
    expect(entry).toMatchObject({
      level: 'info',
      service: 'homelab-homepage',
      event: 'http_request_completed',
      method: 'GET',
    });
    expect(entry).not.toHaveProperty('path');
    expect(JSON.stringify(entry)).not.toContain('do-not-log');
  });

  it('does not log successful health checks', async () => {
    const log = vi.spyOn(console, 'info').mockImplementation(() => {});
    log.mockClear();
    const res = await request(app).get('/healthz');

    expect(res.status).toBe(200);
    expect(log).not.toHaveBeenCalled();
  });
});
