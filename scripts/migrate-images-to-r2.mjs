#!/usr/bin/env node
import fs from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import Database from 'better-sqlite3';
import { getR2Config, uploadDataUrlToR2, uploadToR2 } from '../lib/r2.mjs';

const MIME_BY_EXT = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
};

function resolveDbPath() {
  if (process.env.SQLITE_DB_PATH) return process.env.SQLITE_DB_PATH;
  const url = process.env.DATABASE_URL || '';
  if (url.startsWith('file:')) {
    const p = url.slice(5);
    if (path.isAbsolute(p)) return p;
    return path.resolve(process.cwd(), p);
  }
  if (existsSync('/data/dev.db')) return '/data/dev.db';
  return path.join(process.cwd(), 'dev.db');
}

async function readLocalAsset(val) {
  const cleanRel = val.replace(/^\/+/, '');
  const candidates = [];
  if (val.startsWith('/uploads/')) {
    const base = path.basename(val);
    candidates.push(path.join('/data/uploads', base));
    candidates.push(path.join(process.cwd(), 'data', 'uploads', base));
    candidates.push(path.join(process.cwd(), 'public', 'uploads', base));
  } else if (val.startsWith('/images/')) {
    candidates.push(path.join(process.cwd(), 'public', cleanRel));
  }
  for (const filePath of candidates) {
    try {
      const buf = await fs.readFile(filePath);
      const ext = path.extname(filePath).toLowerCase();
      return { buf, ext, mime: MIME_BY_EXT[ext] || 'application/octet-stream', filePath };
    } catch {}
  }
  return null;
}

async function main() {
  const config = getR2Config();
  if (!config.isConfigured) {
    console.error('ERROR: Cloudflare R2 credentials (R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY) are not configured.');
    process.exit(1);
  }

  const dbPath = resolveDbPath();
  if (!existsSync(dbPath)) {
    console.error(`ERROR: Database not found at ${dbPath}`);
    process.exit(1);
  }

  console.log(`Connecting to SQLite DB: ${dbPath}`);
  console.log(`Target R2 Bucket: ${config.bucket} (${config.publicUrl})`);

  const db = new Database(dbPath);
  const stats = { uploaded: 0, alreadyRemote: 0, missingLocal: 0, errors: 0 };

  async function migrateValue(val, folder, baseName) {
    if (!val || typeof val !== 'string') return { value: val, changed: false };
    const trimmed = val.trim();
    if (!trimmed) return { value: val, changed: false };
    if (/^https?:\/\//i.test(trimmed)) {
      stats.alreadyRemote++;
      return { value: trimmed, changed: false };
    }

    try {
      if (trimmed.startsWith('data:image/')) {
        const url = await uploadDataUrlToR2(trimmed, folder, baseName);
        if (url && url.startsWith('http')) {
          stats.uploaded++;
          console.log(`  [R2] Base64 -> ${url}`);
          return { value: url, changed: true };
        }
      } else if (trimmed.startsWith('/uploads/') || trimmed.startsWith('/images/')) {
        const asset = await readLocalAsset(trimmed);
        if (!asset) {
          stats.missingLocal++;
          console.warn(`  [SKIP] Local file missing for ${trimmed}`);
          return { value: trimmed, changed: false };
        }
        const safeName = `${baseName.replace(/[^a-zA-Z0-9_-]/g, '_')}_${Date.now()}${asset.ext || '.jpg'}`;
        const url = await uploadToR2(asset.buf, `${folder}/${safeName}`, asset.mime);
        stats.uploaded++;
        console.log(`  [R2] ${trimmed} -> ${url}`);
        return { value: url, changed: true };
      }
    } catch (err) {
      stats.errors++;
      console.error(`  [ERR] Failed migrating ${baseName}:`, err.message);
    }

    return { value: val, changed: false };
  }

  // 1. Categories
  const categories = db.prepare('SELECT id, slug, image FROM "Category"').all();
  const updateCat = db.prepare('UPDATE "Category" SET image = ? WHERE id = ?');
  for (const cat of categories) {
    const res = await migrateValue(cat.image, 'DoctorNoon/categories', cat.slug || cat.id);
    if (res.changed) updateCat.run(res.value, cat.id);
  }

  // 2. Products
  const products = db.prepare('SELECT id, slug, image, image2, reviewImage, reviewImages FROM "Product"').all();
  const updateProd = db.prepare('UPDATE "Product" SET image = ?, image2 = ?, reviewImage = ?, reviewImages = ? WHERE id = ?');
  for (const prod of products) {
    const base = prod.slug || prod.id;
    const r1 = await migrateValue(prod.image, 'DoctorNoon/products', base);
    const r2 = await migrateValue(prod.image2, 'DoctorNoon/products', `${base}-2`);
    const rRev = await migrateValue(prod.reviewImage, 'DoctorNoon/reviews', `${base}-review`);

    let changedArr = false;
    let nextRevArr = prod.reviewImages;
    if (prod.reviewImages) {
      try {
        const arr = JSON.parse(prod.reviewImages);
        if (Array.isArray(arr)) {
          const out = [];
          for (let i = 0; i < arr.length; i++) {
            const rItem = await migrateValue(arr[i], 'DoctorNoon/reviews', `${base}-review-${i + 1}`);
            out.push(rItem.value);
            if (rItem.changed) changedArr = true;
          }
          if (changedArr) nextRevArr = JSON.stringify(out);
        }
      } catch {}
    }

    if (r1.changed || r2.changed || rRev.changed || changedArr) {
      updateProd.run(r1.value, r2.value, rRev.value, nextRevArr, prod.id);
    }
  }

  // 3. BlogPosts
  const blogs = db.prepare('SELECT id, slug, coverImage FROM "BlogPost"').all();
  const updateBlog = db.prepare('UPDATE "BlogPost" SET coverImage = ? WHERE id = ?');
  for (const blog of blogs) {
    const res = await migrateValue(blog.coverImage, 'DoctorNoon/blogs', blog.slug || blog.id);
    if (res.changed) updateBlog.run(res.value, blog.id);
  }

  // 4. Hero Settings & Video Posters
  const updateSetting = db.prepare('UPDATE "Settings" SET value = ? WHERE key = ?');
  const heroRow = db.prepare('SELECT value FROM "Settings" WHERE key = ?').get('homepage_hero_settings');
  if (heroRow?.value) {
    try {
      const hero = JSON.parse(heroRow.value);
      let heroChanged = false;
      for (const field of ['heroImages', 'desktopHeroImages', 'mobileHeroImages']) {
        if (Array.isArray(hero[field])) {
          for (let i = 0; i < hero[field].length; i++) {
            const res = await migrateValue(hero[field][i], 'DoctorNoon/hero', `${field}-${i + 1}`);
            if (res.changed) {
              hero[field][i] = res.value;
              heroChanged = true;
            }
          }
        }
      }
      if (heroChanged) {
        updateSetting.run(JSON.stringify(hero), 'homepage_hero_settings');
      }
    } catch {}
  }

  const videoRow = db.prepare('SELECT value FROM "Settings" WHERE key = ?').get('homepage_video_section');
  if (videoRow?.value) {
    try {
      const videoSec = JSON.parse(videoRow.value);
      let videoChanged = false;
      if (Array.isArray(videoSec.videos)) {
        for (let i = 0; i < videoSec.videos.length; i++) {
          const v = videoSec.videos[i];
          if (v?.posterUrl) {
            const res = await migrateValue(v.posterUrl, 'DoctorNoon/videos', `poster-${i + 1}`);
            if (res.changed) {
              v.posterUrl = res.value;
              videoChanged = true;
            }
          }
        }
      }
      if (videoChanged) {
        updateSetting.run(JSON.stringify(videoSec), 'homepage_video_section');
      }
    } catch {}
  }

  console.log('\nR2 Migration Summary:', stats);
  db.close();
}

main().catch((err) => {
  console.error('Migration failed:', err);
  process.exit(1);
});
