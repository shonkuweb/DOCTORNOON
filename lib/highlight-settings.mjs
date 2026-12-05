export const HIGHLIGHT_SETTINGS_KEY = 'product_highlight_options';

export const HIGHLIGHT_FIELD_DEFS = [
  { key: 'replacementOptions', productKey: 'replacementInfo', label: 'Replacement Options', placeholder: 'e.g. 7-day live plant guarantee' },
  { key: 'deliveryOptions', productKey: 'deliveryInfo', label: 'Delivery Options', placeholder: 'e.g. Ships across India in 3-5 days' },
  { key: 'supportOptions', productKey: 'supportInfo', label: 'Support / Guidance Options', placeholder: 'e.g. Lifetime WhatsApp gardening advice' },
  { key: 'packagingOptions', productKey: 'packagingInfo', label: 'Packaging Options', placeholder: 'e.g. 5-layer corrugated ventilated box' },
];

export const defaultHighlightSettings = {
  replacementOptions: ['7-day live plant guarantee', 'No replacement on perishable items'],
  deliveryOptions: ['Ships across India in 3-5 days', 'Express air dispatch within 48 hours'],
  supportOptions: ['Lifetime WhatsApp gardening advice', 'Includes detailed care & potting guide'],
  packagingOptions: ['5-layer corrugated ventilated box', 'Moisture-locked coco-peat root wrap'],
};

export function sanitizeOptionList(list, maxItems = 50, maxLen = 500) {
  if (!Array.isArray(list)) return [];
  const seen = new Set();
  const out = [];
  for (const item of list) {
    if (typeof item !== 'string') continue;
    const clean = item.trim().slice(0, maxLen);
    if (!clean || seen.has(clean)) continue;
    seen.add(clean);
    out.push(clean);
    if (out.length >= maxItems) break;
  }
  return out;
}

export function validateHighlightSettings(input) {
  if (!input || typeof input !== 'object') {
    throw new Error('Invalid highlight options settings.');
  }
  return {
    replacementOptions: sanitizeOptionList(input.replacementOptions),
    deliveryOptions: sanitizeOptionList(input.deliveryOptions),
    supportOptions: sanitizeOptionList(input.supportOptions),
    packagingOptions: sanitizeOptionList(input.packagingOptions),
  };
}

export async function getStoredHighlightSettings(prismaClient) {
  try {
    const saved = await prismaClient.settings.findUnique({ where: { key: HIGHLIGHT_SETTINGS_KEY } });
    if (saved?.value) {
      return validateHighlightSettings(JSON.parse(saved.value));
    }
  } catch {}
  return defaultHighlightSettings;
}
