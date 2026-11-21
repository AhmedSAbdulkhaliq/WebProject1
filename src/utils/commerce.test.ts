import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateCartTotals,
  computeAdminAnalytics,
  filterAndSortProducts,
  prepareAtomicOrder,
  validatePasswordStrength,
} from './commerce.ts';
import type { Order, Product } from '../types/ecommerce.ts';

const sampleProducts: Product[] = [
  {
    id: 1,
    categoryId: 1,
    sku: 'VSP-001',
    slug: 'vespera-studio-headphones',
    nameEn: 'Vespera Reference Headphones',
    nameAr: 'سماعات فيسبيرا الاحترافية',
    descriptionEn: 'Closed-back titanium audiophile headphones.',
    descriptionAr: 'سماعات رأس احترافية من التيتانيوم.',
    price: 299,
    compareAtPrice: 349,
    stock: 4,
    imageUrl: '/img/1.jpg',
    gallery: ['/img/1.jpg'],
    specsEn: ['40mm driver'],
    specsAr: ['محرك ٤٠ ملم'],
    featured: true,
    bestSeller: true,
    newArrival: false,
    popularityScore: 95,
    ratingAvg: 4.9,
    reviewCount: 12,
    createdAt: '2026-10-01T10:00:00.000Z',
  },
  {
    id: 2,
    categoryId: 2,
    sku: 'VSP-002',
    slug: 'vespera-chronograph-watch',
    nameEn: 'Meridian Mechanical Watch',
    nameAr: 'ساعة ميريديان الميكانيكية',
    descriptionEn: 'Sapphire crystal timepiece.',
    descriptionAr: 'ساعة يد بزجاج الياقوت.',
    price: 180,
    compareAtPrice: null,
    stock: 15,
    imageUrl: '/img/2.jpg',
    gallery: ['/img/2.jpg'],
    specsEn: ['316L steel'],
    specsAr: ['فولاذ ٣١٦'],
    featured: false,
    bestSeller: false,
    newArrival: true,
    popularityScore: 70,
    ratingAvg: 4.7,
    reviewCount: 6,
    createdAt: '2026-11-10T10:00:00.000Z',
  },
];

test('calculateCartTotals computes subtotal, shipping threshold, and total', () => {
  const settings = { freeShippingThreshold: 250, flatShippingFee: 18 };
  const below = calculateCartTotals([{ productId: 2, quantity: 1 }], sampleProducts, settings);
  assert.equal(below.subtotal, 180);
  assert.equal(below.shippingFee, 18);
  assert.equal(below.total, 198);
  assert.equal(below.freeShippingRemaining, 70);

  const above = calculateCartTotals([{ productId: 1, quantity: 1 }], sampleProducts, settings);
  assert.equal(above.subtotal, 299);
  assert.equal(above.shippingFee, 0);
  assert.equal(above.total, 299);
  assert.equal(above.freeShippingRemaining, 0);
});

test('filterAndSortProducts searches bilingual fields and sorts by price', () => {
  const searchResult = filterAndSortProducts(sampleProducts, { search: 'سماعات' });
  assert.equal(searchResult.length, 1);
  assert.equal(searchResult[0].id, 1);

  const priceAsc = filterAndSortProducts(sampleProducts, { sortBy: 'price_asc' });
  assert.deepEqual(
    priceAsc.map((p) => p.id),
    [2, 1]
  );
});

test('prepareAtomicOrder prevents overselling and decrements stock atomically', () => {
  const fail = prepareAtomicOrder(
    [
      { productId: 2, quantity: 1 },
      { productId: 1, quantity: 10 },
    ],
    sampleProducts,
    101,
    501
  );
  assert.equal(fail.ok, false);
  // Original array must stay untouched
  assert.equal(sampleProducts[1].stock, 15);

  const success = prepareAtomicOrder(
    [{ productId: 1, quantity: 2 }],
    sampleProducts,
    101,
    501
  );
  assert.equal(success.ok, true);
  if (success.ok) {
    assert.equal(success.updatedProducts[0].stock, 2);
    assert.equal(success.orderItems[0].lineTotal, 598);
  }
});

test('computeAdminAnalytics excludes cancelled orders and flags low stock', () => {
  const orders: Order[] = [
    {
      id: 1,
      orderNumber: 'ORD-1001',
      userId: 1,
      customerName: 'A',
      customerEmail: 'a@example.com',
      customerPhone: '123',
      shippingAddress: 'Street 1',
      shippingCity: 'Riyadh',
      postalCode: '11564',
      notes: '',
      paymentMethod: 'COD',
      status: 'delivered',
      subtotal: 299,
      shippingFee: 0,
      total: 299,
      items: [],
      createdAt: '2026-10-12T10:00:00.000Z',
    },
    {
      id: 2,
      orderNumber: 'ORD-1002',
      userId: 1,
      customerName: 'B',
      customerEmail: 'b@example.com',
      customerPhone: '123',
      shippingAddress: 'Street 2',
      shippingCity: 'Dubai',
      postalCode: '00000',
      notes: '',
      paymentMethod: 'COD',
      status: 'cancelled',
      subtotal: 180,
      shippingFee: 18,
      total: 198,
      items: [],
      createdAt: '2026-11-05T10:00:00.000Z',
    },
  ];
  const analytics = computeAdminAnalytics(orders, sampleProducts, 8, 5);
  assert.equal(analytics.totalSales, 299);
  assert.equal(analytics.lowStockCount, 1);
  assert.equal(analytics.lowStockProducts[0].id, 1);
});

test('validatePasswordStrength enforces minimum 8 chars with letter and digit', () => {
  assert.equal(validatePasswordStrength('abc').valid, false);
  assert.equal(validatePasswordStrength('abcdefgh').valid, false);
  assert.equal(validatePasswordStrength('SecurePass1').valid, true);
});
