import { NextResponse } from 'next/server';
import fs from 'node:fs/promises';
import path from 'node:path';
import { isAdminRequest } from '../../../lib/admin-session.mjs';
import { getR2Config, uploadToR2, uploadDataUrlToR2 } from '../../../lib/r2.mjs';
import { getWritableUploadDir } from '../../../lib/local-uploads.mjs';

export const dynamic = 'force-dynamic';

const ALLOWED_FOLDERS = new Set(['uploads', 'products', 'categories', 'blogs', 'reviews', 'hero', 'brand']);

function resolveR2Folder(rawFolder) {
  const safe = typeof rawFolder === 'string' ? rawFolder.trim().toLowerCase() : 'uploads';
  return `DoctorNoon/${ALLOWED_FOLDERS.has(safe) ? safe : 'uploads'}`;
}

async function saveToLocalUploads(buffer, filename) {
  const uploadsDir = await getWritableUploadDir();
  const safeName = `${Date.now()}_${filename.replace(/[^a-zA-Z0-9.-]/g, '_')}`;
  const filePath = path.join(uploadsDir, safeName);
  await fs.writeFile(filePath, buffer);
  return `/uploads/${safeName}`;
}

export async function POST(request) {
  if (!await isAdminRequest(request)) {
    return NextResponse.json({ error: 'Sign in as admin to upload images.' }, { status: 401 });
  }

  const r2Config = getR2Config();

  try {
    const contentType = request.headers.get('content-type') || '';

    if (contentType.includes('application/json')) {
      const body = await request.json();
      if (!body?.dataUrl) {
        return NextResponse.json({ error: 'No image data received.' }, { status: 400 });
      }
      const filename = (body.filename || 'image').replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9.-]/g, '_');
      const r2Folder = resolveR2Folder(body.folder);

      if (r2Config.isConfigured) {
        const fileUrl = await uploadDataUrlToR2(body.dataUrl, r2Folder, filename);
        if (!fileUrl || !fileUrl.startsWith('http')) {
          return NextResponse.json({ error: 'Invalid image format for R2 upload.' }, { status: 400 });
        }
        return NextResponse.json({ Message: 'Success', status: 201, url: fileUrl });
      }

      const match = /^data:(image\/(png|jpeg|webp|jpg));base64,(.+)$/.exec(body.dataUrl);
      if (match) {
        const [, , format, base64Data] = match;
        const ext = format === 'jpeg' ? 'jpg' : format;
        const buffer = Buffer.from(base64Data, 'base64');
        const localUrl = await saveToLocalUploads(buffer, `${filename}.${ext}`);
        return NextResponse.json({ Message: 'Success', status: 201, url: localUrl });
      }

      return NextResponse.json({ error: 'Invalid image format.' }, { status: 400 });
    }

    const formData = await request.formData();
    const file = formData.get('file');
    const r2Folder = resolveR2Folder(formData.get('folder'));

    if (!file) {
      return NextResponse.json({ error: 'No files received.' }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const filename = (file.name || 'image.jpg').replace(/[^a-zA-Z0-9.-]/g, '_');

    if (r2Config.isConfigured) {
      const objectKey = `${r2Folder}/${Date.now()}_${filename}`;
      const fileUrl = await uploadToR2(buffer, objectKey, file.type || 'image/jpeg');
      return NextResponse.json({ Message: 'Success', status: 201, url: fileUrl });
    }

    const localUrl = await saveToLocalUploads(buffer, filename);
    return NextResponse.json({ Message: 'Success', status: 201, url: localUrl });
  } catch (error) {
    console.error('Error occurred uploading file to R2:', error);
    return NextResponse.json(
      { Message: 'Failed', error: error.message || 'Cloudflare R2 upload failed.' },
      { status: 502 }
    );
  }
}
