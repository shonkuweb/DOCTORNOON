import fs from 'node:fs/promises';
import path from 'node:path';
import { getUploadSearchDirs } from '../../../lib/local-uploads.mjs';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

const MIME_BY_EXT = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
};

export async function GET(_request, { params }) {
  const { filename } = await params;
  const safeName = path.basename(filename || '');
  if (!safeName || safeName === '.' || safeName === '..') {
    return new Response('Not found', { status: 404 });
  }

  for (const dir of getUploadSearchDirs()) {
    const filePath = path.join(dir, safeName);
    try {
      const data = await fs.readFile(filePath);
      const ext = path.extname(safeName).toLowerCase();
      return new Response(data, {
        status: 200,
        headers: {
          'Content-Type': MIME_BY_EXT[ext] || 'application/octet-stream',
          'Cache-Control': 'public, max-age=31536000, immutable',
        },
      });
    } catch {}
  }

  return new Response('Not found', { status: 404 });
}
