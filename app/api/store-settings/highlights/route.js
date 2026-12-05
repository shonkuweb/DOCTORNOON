import { NextResponse } from 'next/server';
import { prisma } from '../../../../lib/prisma';
import { isAdminRequest } from '../../../../lib/admin-session.mjs';
import { HIGHLIGHT_SETTINGS_KEY, defaultHighlightSettings, getStoredHighlightSettings, validateHighlightSettings } from '../../../../lib/highlight-settings.mjs';

export const dynamic = 'force-dynamic';

const json = (data, status = 200) => NextResponse.json(data, { status, headers: { 'Cache-Control': 'no-store' } });

export async function GET() {
  try {
    const settings = await getStoredHighlightSettings(prisma);
    return json(settings);
  } catch {
    return json(defaultHighlightSettings);
  }
}

export async function PUT(request) {
  if (!await isAdminRequest(request)) {
    return json({ error: 'Sign in to configure highlight options.' }, 401);
  }

  let settings;
  try {
    settings = validateHighlightSettings(await request.json());
  } catch (error) {
    return json({ error: error.message || 'Invalid highlight options.' }, 400);
  }

  try {
    await prisma.settings.upsert({
      where: { key: HIGHLIGHT_SETTINGS_KEY },
      create: { key: HIGHLIGHT_SETTINGS_KEY, value: JSON.stringify(settings) },
      update: { value: JSON.stringify(settings) },
    });
    return json(settings);
  } catch {
    return json({ error: 'Unable to save highlight options.' }, 500);
  }
}
