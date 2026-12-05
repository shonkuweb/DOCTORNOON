import { NextResponse } from 'next/server';
import { prisma } from '../../../../lib/prisma';
import { isAdminRequest } from '../../../../lib/admin-session.mjs';
import { BRAND_SETTINGS_KEY, defaultBrandSettings, getStoredBrandSettings, validateBrandSettings } from '../../../../lib/brand-settings.mjs';

export const dynamic = 'force-dynamic';

const json = (data, status = 200) => NextResponse.json(data, { status, headers: { 'Cache-Control': 'no-store' } });

export async function GET() {
  try {
    const settings = await getStoredBrandSettings(prisma);
    return json(settings);
  } catch {
    return json(defaultBrandSettings);
  }
}

export async function PUT(request) {
  if (!await isAdminRequest(request)) {
    return json({ error: 'Sign in to configure brand names.' }, 401);
  }

  let settings;
  try {
    settings = validateBrandSettings(await request.json());
  } catch (error) {
    return json({ error: error.message || 'Invalid brand settings.' }, 400);
  }

  try {
    await prisma.settings.upsert({
      where: { key: BRAND_SETTINGS_KEY },
      create: { key: BRAND_SETTINGS_KEY, value: JSON.stringify(settings) },
      update: { value: JSON.stringify(settings) },
    });
    return json(settings);
  } catch {
    return json({ error: 'Unable to save brand names.' }, 500);
  }
}
