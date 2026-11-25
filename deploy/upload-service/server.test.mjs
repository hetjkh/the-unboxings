import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import sharp from 'sharp';
import { createUploadServer } from './server.mjs';

test('authenticated uploads persist valid WebP; rejected requests write nothing', async (t) => {
  const directory = await mkdtemp(path.join(tmpdir(), 'unboxing-upload-test-'));
  const secret = 'test-secret-'.repeat(4);
  const server = createUploadServer({ secret, publicUrl: 'https://media.example.com', uploadDir: directory });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(async () => {
    await new Promise(resolve => server.close(resolve));
    await rm(directory, { recursive: true, force: true });
  });
  const url = `http://127.0.0.1:${server.address().port}/upload`;
  const headers = { Authorization: `Bearer ${secret}` };
  assert.equal((await fetch(url, { method: 'POST', body: 'x' })).status, 401);
  assert.equal((await fetch(url, { method: 'POST', headers, body: '<svg></svg>' })).status, 415);
  assert.equal((await fetch(url, { method: 'POST', headers, body: Buffer.alloc(10 * 1024 * 1024 + 1) })).status, 413);
  assert.deepEqual(await readdir(directory), []);
  const png = await sharp({ create: { width: 20, height: 10, channels: 3, background: 'red' } }).png().toBuffer();
  const response = await fetch(url, { method: 'POST', headers, body: png });
  assert.equal(response.status, 201);
  const result = await response.json();
  assert.match(result.path, /^https:\/\/media\.example\.com\/uploads\/[a-f0-9-]+\.webp$/);
  const stored = await readFile(path.join(directory, path.basename(result.path)));
  assert.equal((await sharp(stored).metadata()).format, 'webp');
});
