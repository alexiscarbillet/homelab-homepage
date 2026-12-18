// @vitest-environment node
// Homelab addition: a member certificate gets conf.yml without the Cluster section and the
// Lockpicking tile.
import fs from 'fs';
import os from 'os';
import path from 'path';
import { describe, it, expect, afterAll } from 'vitest';
import request from 'supertest';
import * as yaml from 'js-yaml';

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'dashy-member-'));
process.env.USER_DATA_DIR = tmpDir;
fs.writeFileSync(path.join(tmpDir, 'conf.yml'), `pageInfo: { title: Test }
sections:
  - name: Household apps
    items:
      - { title: Lockpicking, url: 'https://lockpicking.lab.internal' }
      - { title: Notes, url: 'https://notes.lab.internal' }
  - name: Cluster
    items:
      - { title: Grafana, url: 'https://grafana.lab.internal' }
`);

afterAll(() => {
  fs.rmSync(tmpDir, { recursive: true, force: true });
});

const app = require('../../services/app');

const HEADER = 'X-Forwarded-Tls-Client-Cert-Info';
const names = (res) => yaml.load(res.text).sections.map((section) => section.name);
const tiles = (res) => yaml.load(res.text).sections[0].items.map((item) => item.title);

describe('conf.yml by certificate', () => {
  it('drops the Cluster section for a member certificate', async () => {
    const res = await request(app).get('/conf.yml').set(HEADER, 'Subject%3D%22OU%3Dmember%2CCN%3Dbob%22');
    expect(res.status).toBe(200);
    expect(names(res)).toEqual(['Household apps']);
    expect(tiles(res)).toEqual(['Notes']);
    expect(res.headers['cache-control']).toContain('no-store');
  });

  it('keeps every section for an admin certificate or none', async () => {
    const admin = await request(app).get('/conf.yml').set(HEADER, 'Subject%3D%22OU%3Dadmin%2CCN%3Dalice%22');
    expect(names(admin)).toEqual(['Household apps', 'Cluster']);
    expect(tiles(admin)).toEqual(['Lockpicking', 'Notes']);
    const none = await request(app).get('/conf.yml');
    expect(names(none)).toEqual(['Household apps', 'Cluster']);
    expect(none.headers['cache-control']).toContain('no-store');
  });

  it('is not fooled by a member subject further down the header', async () => {
    const res = await request(app).get('/conf.yml').set(HEADER, 'Subject%3D%22OU%3Dadmin%2CCN%3Dalice%22%2CSubject%3D%22OU%3Dmember%22');
    expect(names(res)).toEqual(['Household apps', 'Cluster']);
  });
});
