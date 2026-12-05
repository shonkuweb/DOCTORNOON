export const MAX_SEARCH_KEYWORDS = 10;

export function parseSearchKeywords(raw) {
  if (Array.isArray(raw)) {
    const seen = new Set();
    const out = [];
    for (const item of raw) {
      if (typeof item !== 'string') continue;
      const clean = item.trim().slice(0, 80);
      if (!clean) continue;
      const key = clean.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(clean);
      if (out.length >= MAX_SEARCH_KEYWORDS) break;
    }
    return out;
  }
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (!trimmed) return [];
    if (trimmed.startsWith('[')) {
      try {
        return parseSearchKeywords(JSON.parse(trimmed));
      } catch {
        return [];
      }
    }
    return parseSearchKeywords(trimmed.split(','));
  }
  return [];
}

export function productMatchesQuery(product, query, extraTexts = []) {
  const q = String(query || '').trim().toLowerCase();
  if (!q) return true;

  if (product?.title && String(product.title).toLowerCase().includes(q)) return true;
  if (product?.brand && String(product.brand).toLowerCase().includes(q)) return true;

  const keywords = parseSearchKeywords(product?.searchKeywords);
  if (keywords.some(kw => kw.toLowerCase().includes(q))) return true;

  for (const extra of extraTexts) {
    if (extra && String(extra).toLowerCase().includes(q)) return true;
  }

  return false;
}
