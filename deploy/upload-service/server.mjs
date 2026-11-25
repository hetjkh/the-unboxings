import { createServer } from 'node:http';
import { randomUUID, timingSafeEqual } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';

const MAX_BYTES = 10 * 1024 * 1024;

export function createUploadServer({ secret, publicUrl, uploadDir }) {
  if (!secret || secret.length < 32) throw new Error('UPLOAD_SERVICE_SECRET must have at least 32 characters.');
  const origin = new URL(publicUrl);
  if (origin.protocol !== 'https:' || origin.pathname !== '/' || origin.search || origin.hash || origin.username || origin.password) {
    throw new Error('UPLOAD_PUBLIC_URL must be an HTTPS origin, e.g. https://media.theunboxing.ae');
  }
  if (!uploadDir || !path.isAbsolute(uploadDir)) throw new Error('UPLOAD_DIR must be an absolute path.');
  const expectedAuth = Buffer.from(`Bearer ${secret}`);
  return createServer({ requestTimeout: 30_000 }, async (request, response) => {
    const send = (status, data) => {
      response.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
      response.end(JSON.stringify(data));
    };
    if (request.method === 'GET' && request.url === '/health') return send(200, { ok: true });
    if (request.method !== 'POST' || request.url !== '/upload') return send(404, { error: 'Not found' });
    const authorization = Buffer.from(request.headers.authorization || '');
    if (authorization.length !== expectedAuth.length || !timingSafeEqual(authorization, expectedAuth)) {
      return send(401, { error: 'Upload service secret is invalid.' });
    }
    if (Number(request.headers['content-length']) > MAX_BYTES) return send(413, { error: 'Image exceeds 10 MB.' });
    try {
      const chunks = [];
      let size = 0;
      for await (const chunk of request) {
        size += chunk.length;
        if (size > MAX_BYTES) {
          send(413, { error: 'Image exceeds 10 MB.' });
          return;
        }
        chunks.push(chunk);
      }
      let image;
      try {
        const input = sharp(Buffer.concat(chunks), { limitInputPixels: 40_000_000, animated: false });
        const metadata = await input.metadata();
        if (!['jpeg', 'png', 'webp', 'gif', 'avif', 'heif', 'tiff'].includes(metadata.format)) {
          return send(415, { error: 'Upload a raster image such as JPEG, PNG or WebP.' });
        }
        image = await input.rotate().resize(1600, 1600, { fit: 'inside', withoutEnlargement: true }).webp({ quality: 78 }).toBuffer();
      } catch {
        return send(415, { error: 'Image is invalid, unsupported, or exceeds 40 megapixels.' });
      }
      const filename = `${randomUUID()}.webp`;
      await mkdir(uploadDir, { recursive: true, mode: 0o755 });
      await writeFile(path.join(uploadDir, filename), image, { flag: 'wx', mode: 0o644 });
      send(201, { path: `${origin.origin}/uploads/${filename}` });
    } catch (error) {
      console.error('Upload failed:', error);
      if (!response.headersSent) send(500, { error: 'VPS could not save the image. Check service logs and disk space.' });
    }
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const server = createUploadServer({
    secret: process.env.UPLOAD_SERVICE_SECRET,
    publicUrl: process.env.UPLOAD_PUBLIC_URL,
    uploadDir: process.env.UPLOAD_DIR || '/var/lib/unboxing-uploads',
  });
  server.listen(Number(process.env.PORT || 3100), '127.0.0.1', () => console.log('Upload service listening on localhost.'));
}
