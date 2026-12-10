/**
 * Calculates effective product price considering:
 * 1. Variant option (e.g. Adenium option override)
 * 2. State-specific price override (e.g. West Bengal, Maharashtra)
 * 3. Base product selling price and original price
 */
export function getProductPriceInfo(product, { state, variant } = {}) {
  if (!product) {
    return { price: '0', oldPrice: null, isStatePrice: false, matchedState: null };
  }

  let price = String(product.price ?? '0');
  let oldPrice = product.oldPrice ? String(product.oldPrice) : null;
  let isStatePrice = false;
  let matchedState = null;

  // 1. Variant override takes precedence if present
  let adeniumOptions = {};
  try {
    adeniumOptions = typeof product.adeniumOptions === 'string'
      ? JSON.parse(product.adeniumOptions || '{}')
      : (product.adeniumOptions || {});
  } catch {}

  if (variant && adeniumOptions && adeniumOptions[variant] != null && adeniumOptions[variant] !== '') {
    price = String(adeniumOptions[variant]);
    return { price, oldPrice, isStatePrice: false, matchedState: null };
  }

  // 2. State-specific price override
  if (state && product.statePricing) {
    let statePricing = {};
    try {
      statePricing = typeof product.statePricing === 'string'
        ? JSON.parse(product.statePricing || '{}')
        : (product.statePricing || {});
    } catch {}

    if (statePricing && typeof statePricing === 'object') {
      const cleanState = String(state).trim().toLowerCase();
      const stateKey = Object.keys(statePricing).find(
        key => key.trim().toLowerCase() === cleanState
      );
      if (stateKey && statePricing[stateKey]) {
        const entry = statePricing[stateKey];
        if (typeof entry === 'object' && entry !== null && entry.price != null && entry.price !== '') {
          price = String(entry.price);
          if (entry.oldPrice != null && entry.oldPrice !== '') {
            oldPrice = String(entry.oldPrice);
          }
          isStatePrice = true;
          matchedState = stateKey;
        } else if (typeof entry === 'string' || typeof entry === 'number') {
          price = String(entry);
          isStatePrice = true;
          matchedState = stateKey;
        }
      }
    }
  }

  return { price, oldPrice, isStatePrice, matchedState };
}

/**
 * Converts a rupee string/number cleanly into integer paise without floating-point drift.
 */
export function toPaise(value) {
  const text = String(value ?? '0').trim();
  if (!/^\d+(\.\d{1,2})?$/.test(text)) {
    const num = Number(text);
    return Number.isFinite(num) && num >= 0 ? Math.round(num * 100) : 0;
  }
  const [rupees, decimals = ''] = text.split('.');
  return Number(rupees) * 100 + Number(decimals.padEnd(2, '0'));
}

/**
 * Normalizes a GST percentage value (0 to 100, finite number).
 */
export function normalizeGstPercent(value) {
  if (value === null || value === undefined || value === '') return 0;
  const num = Number(value);
  if (!Number.isFinite(num) || num < 0 || num > 100) return 0;
  return Math.round(num * 100) / 100;
}

/**
 * Computes GST in integer paise for a line item (unitAmount in paise * qty * gstPercent / 100).
 */
export function calculateItemGstPaise(unitAmountPaise, qty, gstPercent) {
  const rate = normalizeGstPercent(gstPercent);
  if (!rate || !Number.isFinite(unitAmountPaise) || !Number.isFinite(qty) || unitAmountPaise <= 0 || qty <= 0) {
    return 0;
  }
  return Math.round(unitAmountPaise * qty * rate / 100);
}
