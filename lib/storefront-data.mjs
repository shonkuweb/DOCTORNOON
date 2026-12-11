import { defaultHeroSettings, getStoredHeroSettings } from './hero-settings.mjs';
import { parseSearchKeywords } from './product-search.mjs';
import { normalizeGstPercent } from './product-pricing.mjs';

export function serializePublicProduct(product) {
  let adeniumOptions = null;
  try { adeniumOptions = product.adeniumOptions ? JSON.parse(product.adeniumOptions) : null; } catch {}
  let statePricing = null;
  try { statePricing = product.statePricing ? JSON.parse(product.statePricing) : null; } catch {}
  let categoryIds = [];
  try { categoryIds = product.categoryIds ? JSON.parse(product.categoryIds) : []; } catch {}
  if (!Array.isArray(categoryIds)) categoryIds = [];
  if (!categoryIds.length && product.categoryId) {
    categoryIds = [product.categoryId];
  }
  const searchKeywords = parseSearchKeywords(product.searchKeywords);
  let reviewImages = [];
  try { reviewImages = product.reviewImages ? JSON.parse(product.reviewImages) : []; } catch {}
  if (!Array.isArray(reviewImages)) reviewImages = [];
  reviewImages = reviewImages.filter(img => typeof img === 'string' && img.trim());
  if (!reviewImages.length && product.reviewImage) {
    reviewImages = [product.reviewImage];
  }
  return {
    ...product,
    adeniumOptions,
    statePricing,
    categoryIds,
    searchKeywords,
    reviewImages,
    reviewImage: reviewImages[0] || product.reviewImage || null,
    gstPercent: normalizeGstPercent(product.gstPercent),
    createdAt: product.createdAt?.toISOString?.() ?? product.createdAt ?? null,
    updatedAt: product.updatedAt?.toISOString?.() ?? product.updatedAt ?? null,
  };
}

export function serializePublicCategory(category) {
  const { nameKey: _ignored, ...rest } = category;
  return {
    ...rest,
    createdAt: category.createdAt?.toISOString?.() ?? category.createdAt ?? null,
  };
}

export async function getInitialStorefrontData(prismaClient) {
  try {
    const [heroSettings, categories, products] = await Promise.all([
      getStoredHeroSettings(prismaClient),
      prismaClient.category.findMany({
        orderBy: [{ order: 'asc' }, { createdAt: 'asc' }],
      }),
      prismaClient.product.findMany({
        where: { isPublished: true, category: { is: { isVisible: true } } },
        orderBy: [{ order: 'asc' }, { createdAt: 'asc' }],
      }),
    ]);

    return {
      heroSettings,
      categories: categories.map(serializePublicCategory),
      products: products.map(serializePublicProduct),
    };
  } catch {
    return {
      heroSettings: defaultHeroSettings,
      categories: [],
      products: [],
    };
  }
}
