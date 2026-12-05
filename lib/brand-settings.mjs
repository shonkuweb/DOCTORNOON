export const BRAND_SETTINGS_KEY = 'product_brand_options';

export const defaultBrandSettings = {
  brands: ['SabujKuthi Nursery'],
};

export function sanitizeBrandList(list, maxItems = 100, maxLen = 80) {
  if (!Array.isArray(list)) return [];
  const seen = new Set();
  const out = [];
  for (const item of list) {
    if (typeof item !== 'string') continue;
    const clean = item.trim().slice(0, maxLen);
    if (!clean) continue;
    const lower = clean.toLowerCase();
    if (seen.has(lower)) continue;
    seen.add(lower);
    out.push(clean);
    if (out.length >= maxItems) break;
  }
  return out;
}

export function validateBrandSettings(input) {
  if (!input || typeof input !== 'object') {
    throw new Error('Invalid brand settings.');
  }
  return {
    brands: sanitizeBrandList(input.brands),
  };
}

export async function getStoredBrandSettings(prismaClient) {
  try {
    const saved = await prismaClient.settings.findUnique({ where: { key: BRAND_SETTINGS_KEY } });
    if (saved?.value) {
      return validateBrandSettings(JSON.parse(saved.value));
    }
  } catch {}
  return defaultBrandSettings;
}
