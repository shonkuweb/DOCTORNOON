import { NextResponse } from 'next/server';
import { randomUUID } from 'node:crypto';
import { prisma } from '../../../lib/prisma';
import { isAdminRequest } from '../../../lib/admin-session.mjs';
import { uploadDataUrlToR2 } from '../../../lib/r2.mjs';
import { MAX_SEARCH_KEYWORDS, parseSearchKeywords } from '../../../lib/product-search.mjs';
import { normalizeGstPercent } from '../../../lib/product-pricing.mjs';

export const dynamic = 'force-dynamic';
const authorized = isAdminRequest;
const money = value => typeof value === 'string' && /^\d+(\.\d{1,2})?$/.test(value) && Number.isFinite(Number(value)) && Number(value) <= 10000000;
const isValidImageValue = val => {
  if (typeof val !== 'string' || val.length > 1400000) return false;
  if (!val) return true;
  return /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(val)
    || /^https?:\/\/[^\s]+$/.test(val)
    || /^\/(uploads|images)\/[^\s]+$/.test(val);
};

async function persistImageValue(val, baseSlug, suffix = '') {
  if (!val) return null;
  if (val.startsWith('data:image/')) {
    const uploadedUrl = await uploadDataUrlToR2(val, 'DoctorNoon/products', suffix ? `${baseSlug}-${suffix}` : baseSlug);
    if (!uploadedUrl || uploadedUrl.startsWith('data:')) {
      throw new Error('Image upload to Cloudflare R2 failed. Images cannot be stored directly in the database.');
    }
    return uploadedUrl;
  }
  return val;
}

function publicProduct(product) {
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
  };
}

export async function GET(request) {
  const admin = new URL(request.url).searchParams.get('admin') === '1';
  if (admin && !await authorized(request)) return NextResponse.json({ error: 'Please log in to view inventory.' }, { status: 401 });
  try {
    const products = await prisma.product.findMany({
      where: admin ? {} : { isPublished: true, category: { is: { isVisible: true } } },
      orderBy: [{ order: 'asc' }, { createdAt: 'asc' }],
    });
    return NextResponse.json(products.map(publicProduct));
  } catch {
    return NextResponse.json({ error: 'Unable to load products.' }, { status: 500 });
  }
}

async function save(request, update) {
  if (!await authorized(request)) return NextResponse.json({ error: 'Please log in to manage products.' }, { status: 401 });
  let data;
  try { data = await request.json(); } catch { return NextResponse.json({ error: 'Invalid product data.' }, { status: 400 }); }
  if (!data || typeof data !== 'object') return NextResponse.json({ error: 'Invalid product data.' }, { status: 400 });
  if (typeof data.title !== 'string' || !data.title.trim() || data.title.trim().length > 120) return NextResponse.json({ error: 'Enter a product name between 1 and 120 characters.' }, { status: 400 });
  if (!money(String(data.price ?? ''))) return NextResponse.json({ error: 'Enter a valid price with up to two decimal places.' }, { status: 400 });
  if (data.oldPrice != null && data.oldPrice !== '' && (!money(String(data.oldPrice)) || Number(data.oldPrice) <= Number(data.price))) return NextResponse.json({ error: 'Original price must be greater than the selling price.' }, { status: 400 });
  if (data.dtdcPrice != null && data.dtdcPrice !== '' && !money(String(data.dtdcPrice))) return NextResponse.json({ error: 'Enter a valid DTDC delivery charge with up to two decimal places.' }, { status: 400 });
  if (data.bluedartPrice != null && data.bluedartPrice !== '' && !money(String(data.bluedartPrice))) return NextResponse.json({ error: 'Enter a valid Blue Dart delivery charge with up to two decimal places.' }, { status: 400 });
  let categoryIds = Array.isArray(data.categoryIds)
    ? data.categoryIds.map(String).filter(Boolean)
    : data.categoryId ? [String(data.categoryId).trim()].filter(Boolean) : [];
  if (!categoryIds.length) return NextResponse.json({ error: 'Choose at least one category.' }, { status: 400 });
  if (data.inStock != null && typeof data.inStock !== 'boolean') return NextResponse.json({ error: 'Invalid stock status.' }, { status: 400 });
  if (data.isPublished != null && typeof data.isPublished !== 'boolean') return NextResponse.json({ error: 'Invalid publication status.' }, { status: 400 });
  if (data.description != null && (typeof data.description !== 'string' || data.description.length > 10000)) return NextResponse.json({ error: 'Description must be under 10,000 characters.' }, { status: 400 });
  if (data.brand != null && (typeof data.brand !== 'string' || data.brand.trim().length > 80)) return NextResponse.json({ error: 'Brand name must be under 80 characters.' }, { status: 400 });
  if (data.gstPercent != null && data.gstPercent !== '') {
    const gstNum = Number(data.gstPercent);
    if (!Number.isFinite(gstNum) || gstNum < 0 || gstNum > 100) {
      return NextResponse.json({ error: 'Enter a valid GST percentage between 0 and 100.' }, { status: 400 });
    }
  }
  if (Array.isArray(data.searchKeywords) && data.searchKeywords.length > MAX_SEARCH_KEYWORDS) {
    return NextResponse.json({ error: `Enter up to ${MAX_SEARCH_KEYWORDS} search keywords maximum.` }, { status: 400 });
  }
  if (data.image != null && !isValidImageValue(data.image)) return NextResponse.json({ error: 'Choose a valid JPG, PNG or WebP image.' }, { status: 400 });
  if (data.image2 != null && !isValidImageValue(data.image2)) return NextResponse.json({ error: 'Choose a valid JPG, PNG or WebP secondary image.' }, { status: 400 });
  if (data.reviewImage != null && !isValidImageValue(data.reviewImage)) return NextResponse.json({ error: 'Choose a valid JPG, PNG or WebP review image.' }, { status: 400 });
  if (Array.isArray(data.reviewImages)) {
    if (data.reviewImages.length > 5) return NextResponse.json({ error: 'Upload at most 5 product review images.' }, { status: 400 });
    for (const img of data.reviewImages) {
      if (!isValidImageValue(img)) return NextResponse.json({ error: 'Choose valid JPG, PNG or WebP review images.' }, { status: 400 });
    }
  }
  const detailFields = ['plantCare', 'deliveryReturns', 'deliveryNote', 'deliveryPincodes', 'replacementInfo', 'deliveryInfo', 'supportInfo', 'packagingInfo', 'reviewText'];
  for (const key of detailFields) {
    if (data[key] != null && (typeof data[key] !== 'string' || data[key].length > 10000)) return NextResponse.json({ error: 'Product detail fields must be text under 10,000 characters.' }, { status: 400 });
  }
  if (data.deliveryPincodes && !/^\s*[1-9]\d{5}(?:\s*,\s*[1-9]\d{5})*\s*$/.test(data.deliveryPincodes)) return NextResponse.json({ error: 'Enter six-digit delivery pincodes separated by commas.' }, { status: 400 });
  if (data.soldLast24Hours != null && data.soldLast24Hours !== '' && (!Number.isInteger(Number(data.soldLast24Hours)) || Number(data.soldLast24Hours) < 0 || Number(data.soldLast24Hours) > 1000000)) return NextResponse.json({ error: 'Enter a valid sold count, or leave it blank.' }, { status: 400 });
  if (data.demoMetrics != null && typeof data.demoMetrics !== 'boolean') return NextResponse.json({ error: 'Invalid demo statistics setting.' }, { status: 400 });
  try {
    const validCategories = await prisma.category.findMany({ where: { id: { in: categoryIds } } });
    if (!validCategories.length) return NextResponse.json({ error: 'This category no longer exists. Choose another category.' }, { status: 400 });
    categoryIds = validCategories.map(c => c.id);
    const primaryCategoryId = data.categoryId && categoryIds.includes(data.categoryId) ? data.categoryId : categoryIds[0];
    const existing = update && typeof data.id === 'string' ? await prisma.product.findUnique({ where: { id: data.id } }) : null;
    if (update && !existing) return NextResponse.json({ error: 'Product not found.' }, { status: 404 });
    const id = existing?.id || randomUUID();
    const title = data.title.trim();
    const baseSlug = title.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '') || 'product';
    const imageUrl = await persistImageValue(data.image || null, baseSlug);
    const imageUrl2 = await persistImageValue(data.image2 || null, baseSlug, '2');
    let persistedReviewImages = [];
    if (Array.isArray(data.reviewImages)) {
      for (let i = 0; i < data.reviewImages.length; i++) {
        const savedImg = await persistImageValue(data.reviewImages[i], baseSlug, `review-${i + 1}`);
        if (savedImg) persistedReviewImages.push(savedImg);
      }
    } else if (data.reviewImage) {
      const savedImg = await persistImageValue(data.reviewImage, baseSlug, 'review');
      if (savedImg) persistedReviewImages.push(savedImg);
    } else if (data.reviewImages === undefined && data.reviewImage === undefined && existing) {
      try { persistedReviewImages = existing.reviewImages ? JSON.parse(existing.reviewImages) : []; } catch {}
      if (!persistedReviewImages.length && existing.reviewImage) persistedReviewImages = [existing.reviewImage];
    }
    const reviewImageUrl = persistedReviewImages[0] || null;
    const reviewImagesJson = persistedReviewImages.length > 0 ? JSON.stringify(persistedReviewImages) : null;
    const shippingScope = ['all_india', 'states', 'pincodes'].includes(data.shippingScope) ? data.shippingScope : 'all_india';
    const deliveryStates = typeof data.deliveryStates === 'string' ? data.deliveryStates.trim() || null : null;
    const deliveryPincodes = typeof data.deliveryPincodes === 'string' ? data.deliveryPincodes.trim() || null : null;

    let statePricingJson = null;
    if (data.statePricing != null && data.statePricing !== '') {
      let parsedStatePricing = data.statePricing;
      if (typeof parsedStatePricing === 'string') {
        try { parsedStatePricing = JSON.parse(parsedStatePricing); } catch {
          return NextResponse.json({ error: 'Statewise pricing must be a valid JSON object.' }, { status: 400 });
        }
      }
      if (typeof parsedStatePricing === 'object' && parsedStatePricing !== null) {
        const sanitized = {};
        for (const [st, val] of Object.entries(parsedStatePricing)) {
          if (!st || typeof st !== 'string') continue;
          const stateName = st.trim();
          if (typeof val === 'object' && val !== null) {
            if (!money(String(val.price ?? ''))) {
              return NextResponse.json({ error: `Enter a valid price for ${stateName}.` }, { status: 400 });
            }
            if (val.oldPrice != null && val.oldPrice !== '' && (!money(String(val.oldPrice)) || Number(val.oldPrice) <= Number(val.price))) {
              return NextResponse.json({ error: `Original price for ${stateName} must be greater than selling price.` }, { status: 400 });
            }
            if (val.dtdcPrice != null && val.dtdcPrice !== '' && !money(String(val.dtdcPrice))) {
              return NextResponse.json({ error: `Enter a valid DTDC delivery charge for ${stateName}.` }, { status: 400 });
            }
            if (val.bluedartPrice != null && val.bluedartPrice !== '' && !money(String(val.bluedartPrice))) {
              return NextResponse.json({ error: `Enter a valid Blue Dart delivery charge for ${stateName}.` }, { status: 400 });
            }
            sanitized[stateName] = {
              price: String(Number(val.price)),
              ...(val.oldPrice ? { oldPrice: String(Number(val.oldPrice)) } : {}),
              ...(val.dtdcPrice != null && val.dtdcPrice !== '' ? { dtdcPrice: String(Number(val.dtdcPrice)) } : {}),
              ...(val.bluedartPrice != null && val.bluedartPrice !== '' ? { bluedartPrice: String(Number(val.bluedartPrice)) } : {}),
            };
          } else if (money(String(val ?? ''))) {
            sanitized[stateName] = { price: String(Number(val)) };
          }
        }
        if (Object.keys(sanitized).length > 0) {
          statePricingJson = JSON.stringify(sanitized);
        }
      }
    }

    let order;
    if (typeof data.order === 'number' && Number.isFinite(data.order)) {
      order = Math.floor(data.order);
    } else if (update && existing) {
      order = existing.order ?? 0;
    } else {
      const maxProd = await prisma.product.aggregate({ _max: { order: true } });
      order = (maxProd._max.order ?? -1) + 1;
    }

    const fields = {
      title,
      order,
      categoryId: primaryCategoryId,
      categoryIds: JSON.stringify(categoryIds),
      shippingScope,
      deliveryStates,
      deliveryPincodes,
      price: String(Number(data.price)),
      oldPrice: data.oldPrice ? String(Number(data.oldPrice)) : null,
      statePricing: statePricingJson,
      dtdcPrice: data.dtdcPrice !== undefined ? (data.dtdcPrice != null && data.dtdcPrice !== '' ? String(Number(data.dtdcPrice)) : null) : (existing?.dtdcPrice ?? null),
      bluedartPrice: data.bluedartPrice !== undefined ? (data.bluedartPrice != null && data.bluedartPrice !== '' ? String(Number(data.bluedartPrice)) : null) : (existing?.bluedartPrice ?? null),
      brand: data.brand !== undefined ? (typeof data.brand === 'string' && data.brand.trim() ? data.brand.trim() : null) : (existing?.brand ?? null),
      gstPercent: data.gstPercent !== undefined ? normalizeGstPercent(data.gstPercent) : (existing?.gstPercent ?? 0),
      searchKeywords: data.searchKeywords !== undefined
        ? (parseSearchKeywords(data.searchKeywords).length > 0 ? JSON.stringify(parseSearchKeywords(data.searchKeywords)) : null)
        : (existing?.searchKeywords ?? null),
      reviewImage: reviewImageUrl,
      reviewImages: reviewImagesJson,
      description: data.description?.trim() || null, image: imageUrl, image2: imageUrl2,
      inStock: data.inStock !== false, isPublished: data.isPublished !== false,
    };
    for (const key of detailFields) {
      fields[key] = data[key] === undefined && existing ? existing[key] : data[key]?.trim() || null;
    }
    fields.soldLast24Hours = data.soldLast24Hours === undefined && existing ? existing.soldLast24Hours : data.soldLast24Hours == null || data.soldLast24Hours === '' ? null : Number(data.soldLast24Hours);
    fields.demoMetrics = data.demoMetrics ?? existing?.demoMetrics ?? true;
    const product = update
      ? await prisma.product.update({ where: { id }, data: fields })
      : await prisma.product.create({ data: { id, slug: `${baseSlug}-${id.slice(0, 8)}`, rating: 0, reviews: 0, ...fields } });
    await prisma.productCategory.deleteMany({ where: { productId: id } });
    await prisma.productCategory.createMany({
      data: categoryIds.map(catId => ({ productId: id, categoryId: catId })),
    });
    return NextResponse.json({ product: publicProduct(product) }, { status: update ? 200 : 201 });
  } catch (err) {
    if (err?.message?.includes('Cloudflare R2')) {
      return NextResponse.json({ error: err.message }, { status: 502 });
    }
    return NextResponse.json({ error: 'Unable to save product. Please try again.' }, { status: 500 });
  }
}

export async function POST(request) { return save(request, false); }
export async function PUT(request) { return save(request, true); }

export async function PATCH(request) {
  if (!await authorized(request)) return NextResponse.json({ error: 'Please log in to manage products.' }, { status: 401 });
  let body;
  try { body = await request.json(); } catch {
    return NextResponse.json({ error: 'Invalid reorder data.' }, { status: 400 });
  }
  const items = Array.isArray(body) ? body : Array.isArray(body?.items) ? body.items : null;
  if (!items || !items.length) {
    return NextResponse.json({ error: 'Array of items with id and order is required.' }, { status: 400 });
  }
  try {
    await prisma.$transaction(
      items.map(item =>
        prisma.product.update({
          where: { id: String(item.id) },
          data: { order: Math.round(Number(item.order)) },
        })
      )
    );
    return NextResponse.json({ success: true, count: items.length });
  } catch {
    return NextResponse.json({ error: 'Unable to update product order.' }, { status: 500 });
  }
}
export async function DELETE(request) {
  if (!await authorized(request)) return NextResponse.json({ error: 'Please log in to manage products.' }, { status: 401 });
  const url = new URL(request.url);
  const slug = url.searchParams.get('slug');
  const id = url.searchParams.get('id');
  if (!slug && !id) return NextResponse.json({ error: 'Product slug or ID is required.' }, { status: 400 });
  try {
    if (id) await prisma.product.delete({ where: { id } });
    else await prisma.product.delete({ where: { slug } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: error.code === 'P2025' ? 'Product not found.' : 'Unable to delete product.' }, { status: error.code === 'P2025' ? 404 : 500 });
  }
}
