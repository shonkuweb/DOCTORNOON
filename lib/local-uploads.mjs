import fs from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';

export const DATA_UPLOADS_DIR = '/data/uploads';

export function getPublicUploadsDir() {
  return path.join(process.cwd(), 'public', 'uploads');
}

export async function getWritableUploadDir() {
  if (existsSync('/data')) {
    try {
      await fs.mkdir(DATA_UPLOADS_DIR, { recursive: true });
      return DATA_UPLOADS_DIR;
    } catch {}
  }
  const publicDir = getPublicUploadsDir();
  await fs.mkdir(publicDir, { recursive: true });
  return publicDir;
}

export function getUploadSearchDirs() {
  return [DATA_UPLOADS_DIR, getPublicUploadsDir()];
}
