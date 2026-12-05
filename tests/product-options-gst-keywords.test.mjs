import test from 'node:test';
import assert from 'node:assert/strict';
import { validateHighlightSettings, defaultHighlightSettings } from '../lib/highlight-settings.mjs';
import { validateBrandSettings, defaultBrandSettings } from '../lib/brand-settings.mjs';
import { MAX_SEARCH_KEYWORDS, parseSearchKeywords, productMatchesQuery } from '../lib/product-search.mjs';
import { normalizeGstPercent, calculateItemGstPaise } from '../lib/product-pricing.mjs';
import { prepareCheckout } from '../lib/payment-core.mjs';
import { createInvoice, validateInvoiceOrder } from '../lib/invoice.mjs';

test('validateHighlightSettings sanitizes and preserves option lists', () => {
  assert.ok(defaultHighlightSettings.replacementOptions.length > 0);
  const res = validateHighlightSettings({
    replacementOptions: ['  7-day warranty  ', '7-day warranty', '', 'No replacement'],
    deliveryOptions: ['3-5 days India'],
    supportOptions: [],
    packagingOptions: ['5-layer ventilated box'],
  });
  assert.deepEqual(res.replacementOptions, ['7-day warranty', 'No replacement']);
  assert.deepEqual(res.deliveryOptions, ['3-5 days India']);
  assert.deepEqual(res.supportOptions, []);
  assert.deepEqual(res.packagingOptions, ['5-layer ventilated box']);
  assert.throws(() => validateHighlightSettings(null));
});

test('validateBrandSettings sanitizes brand names and prevents duplicates', () => {
  assert.ok(defaultBrandSettings.brands.length > 0);
  const res = validateBrandSettings({
    brands: ['  SabujKuthi Gold ', 'sabujkuthi gold', 'Thai Hybrid', '  '],
  });
  assert.deepEqual(res.brands, ['SabujKuthi Gold', 'Thai Hybrid']);
  assert.throws(() => validateBrandSettings('invalid'));
});

test('search keywords support up to 10 entries and match alternate names and brands', () => {
  const twelve = ['k1', 'k2', 'k3', 'k4', 'k5', 'k6', 'k7', 'k8', 'k9', 'k10', 'k11', 'k12'];
  const parsed = parseSearchKeywords(twelve);
  assert.equal(parsed.length, MAX_SEARCH_KEYWORDS);
  assert.equal(parsed[9], 'k10');

  const product = {
    title: 'Adenium Obesum',
    brand: 'Thai Grafted Collection',
    searchKeywords: ['Desert Rose', 'Gulab Podha', 'Bonsai Adenium'],
  };
  assert.equal(productMatchesQuery(product, 'desert rose'), true);
  assert.equal(productMatchesQuery(product, 'gulab'), true);
  assert.equal(productMatchesQuery(product, 'thai grafted'), true);
  assert.equal(productMatchesQuery(product, 'adenium'), true);
  assert.equal(productMatchesQuery(product, 'mango'), false);
});

test('per-product GST calculates accurately across multiple items with different GST percentages', () => {
  assert.equal(normalizeGstPercent('18'), 18);
  assert.equal(normalizeGstPercent(''), 0);
  assert.equal(normalizeGstPercent('-5'), 0);
  assert.equal(calculateItemGstPaise(20000, 2, 5), 2000); // ₹400 * 5% = ₹20

  const catalog = [
    {
      id: 'p-plant',
      slug: 'mango-plant',
      title: 'Mango Plant',
      price: '200',
      gstPercent: 5,
      inStock: true,
      isPublished: true,
      shippingScope: 'all_india',
      category: { isVisible: true },
    },
    {
      id: 'p-pot',
      slug: 'ceramic-pot',
      title: 'Designer Ceramic Pot',
      price: '500',
      gstPercent: 18,
      inStock: true,
      isPublished: true,
      shippingScope: 'all_india',
      category: { isVisible: true },
    },
    {
      id: 'p-soil',
      slug: 'garden-soil',
      title: 'Organic Soil Mix',
      price: '100',
      gstPercent: 0,
      inStock: true,
      isPublished: true,
      shippingScope: 'all_india',
      category: { isVisible: true },
    },
  ];

  const quote = prepareCheckout(
    {
      customer: {
        name: 'Riya Sen',
        phone: '9876543210',
        address: '12 College Street, Kolkata',
        pincode: '700073',
      },
      items: [
        { slug: 'mango-plant', qty: 2 },   // 40000 paise @ 5%  = 2000 paise
        { slug: 'ceramic-pot', qty: 1 },   // 50000 paise @ 18% = 9000 paise
        { slug: 'garden-soil', qty: 1 },   // 10000 paise @ 0%  = 0 paise
      ],
      courier: 'dtdc',
    },
    catalog,
    { freeDeliveryThreshold: 3999, dtdcCharge: 40, bluedartCharge: 90 }
  );

  assert.equal(quote.subtotal, 100000); // ₹1,000.00
  assert.equal(quote.gstAmount, 11000); // ₹110.00 (₹20 + ₹90 + ₹0)
  assert.equal(quote.shipping, 4000);   // ₹40.00
  assert.equal(quote.total, 115000);    // ₹1,150.00

  const parsedItems = JSON.parse(quote.itemsJson);
  const potLine = parsedItems.find(i => i.slug === 'ceramic-pot');
  assert.equal(potLine.gstPercent, 18);
  assert.equal(potLine.gstAmount, 9000);
});

test('invoice validation and PDF creation support orders with multi-rate GST snapshots', async () => {
  const paidOrder = {
    receipt: 'SK-2001',
    status: 'paid',
    razorpayPaymentId: 'pay_GSTTEST',
    paidAt: '2026-12-05T10:00:00Z',
    currency: 'INR',
    customerName: 'Arjun Das',
    phone: '9000000000',
    address: '22 Park Street, Kolkata',
    pincode: '700016',
    items: [
      { title: 'Mango Plant', qty: 2, unitAmount: 20000, gstPercent: 5, gstAmount: 2000 },
      { title: 'Designer Pot', qty: 1, unitAmount: 50000, gstPercent: 18, gstAmount: 9000 },
    ],
    subtotal: 90000,
    gstAmount: 11000,
    shipping: 4000,
    total: 105000,
    paymentMode: 'test',
  };

  assert.doesNotThrow(() => validateInvoiceOrder(paidOrder));
  assert.throws(() => validateInvoiceOrder({ ...paidOrder, gstAmount: 5000 }));

  const pdf = await createInvoice(paidOrder);
  assert.equal(pdf.subarray(0, 5).toString(), '%PDF-');
  assert.ok(pdf.length > 5000);
});
