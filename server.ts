import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import { createServer as createViteServer } from 'vite';
import type { Request, Response, NextFunction } from 'express';
import type { OrderStatus, Product, StoredUser } from './src/types/ecommerce.ts';
import {
  calculateCartTotals,
  computeAdminAnalytics,
  prepareAtomicOrder,
  validatePasswordStrength,
} from './src/utils/commerce.ts';
import {
  hashPassword,
  loadStore,
  sanitizeUser,
  saveStore,
  signSessionToken,
  verifyPassword,
  verifySessionToken,
} from './server/storage.ts';

const COOKIE_NAME = 'vespera_session';

function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  const result: Record<string, string> = {};
  if (!cookieHeader) return result;
  for (const part of cookieHeader.split(';')) {
    const eqIdx = part.indexOf('=');
    if (eqIdx <= 0) continue;
    const key = part.slice(0, eqIdx).trim();
    const val = decodeURIComponent(part.slice(eqIdx + 1).trim());
    result[key] = val;
  }
  return result;
}

function getAuthToken(req: Request): string | undefined {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  const cookies = parseCookies(req.headers.cookie);
  return cookies[COOKIE_NAME];
}

function setSessionCookie(res: Response, token: string, rememberMe: boolean): void {
  const maxAge = rememberMe ? 30 * 24 * 60 * 60 : 24 * 60 * 60;
  res.setHeader(
    'Set-Cookie',
    `${COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; Max-Age=${maxAge}; HttpOnly; Secure; SameSite=None; Partitioned`
  );
}

function clearSessionCookie(res: Response): void {
  res.setHeader(
    'Set-Cookie',
    `${COOKIE_NAME}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=None; Partitioned`
  );
}

function verifyMutationOrigin(req: Request, res: Response, next: NextFunction): void {
  if (req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS') {
    next();
    return;
  }
  const origin = req.headers.origin;
  const host = (req.headers['x-forwarded-host'] as string | undefined) || req.headers.host;
  const requestedWith = req.headers['x-requested-with'];
  if (origin && host) {
    try {
      const parsedOrigin = new URL(origin);
      if (parsedOrigin.host !== host && !requestedWith) {
        res.status(403).json({ error: 'Invalid request origin.' });
        return;
      }
    } catch {
      res.status(403).json({ error: 'Invalid origin header.' });
      return;
    }
  }
  next();
}

function escapeSlug(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || `item-${Date.now()}`;
}

function listPhpDeliverableFiles(baseDir: string, currentDir = baseDir): Array<{ path: string; size: number }> {
  if (!fs.existsSync(currentDir)) return [];
  const entries = fs.readdirSync(currentDir, { withFileTypes: true });
  const results: Array<{ path: string; size: number }> = [];
  for (const entry of entries) {
    const full = path.join(currentDir, entry.name);
    if (entry.isDirectory()) {
      results.push(...listPhpDeliverableFiles(baseDir, full));
    } else if (entry.isFile() && /\.(php|sql|css|js|md)$/i.test(entry.name)) {
      const stat = fs.statSync(full);
      results.push({
        path: path.relative(baseDir, full).replace(/\\/g, '/'),
        size: stat.size,
      });
    }
  }
  return results.sort((a, b) => a.path.localeCompare(b.path));
}

async function startServer() {
  const app = express();
  app.set('trust proxy', true);
  app.use(express.json({ limit: '2mb' }));
  app.use('/api', verifyMutationOrigin);

  // Helper to get authenticated user from current store
  function getAuthenticatedUser(req: Request): StoredUser | null {
    const token = getAuthToken(req);
    const payload = verifySessionToken(token);
    if (!payload) return null;
    const store = loadStore();
    const user = store.users.find((u) => u.id === payload.userId && u.active);
    return user ?? null;
  }

  function requireAuth(req: Request, res: Response, next: NextFunction): void {
    const user = getAuthenticatedUser(req);
    if (!user) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    (req as Request & { currentUser: StoredUser }).currentUser = user;
    next();
  }

  function requireAdmin(req: Request, res: Response, next: NextFunction): void {
    const user = getAuthenticatedUser(req);
    if (!user) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    if (user.role !== 'admin') {
      res.status(403).json({ error: 'Administrator privileges required.' });
      return;
    }
    (req as Request & { currentUser: StoredUser }).currentUser = user;
    next();
  }

  // Health
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  // Public Store Bootstrap (catalog, categories, reviews, settings, current user, admin setup state)
  app.get('/api/store', (req, res) => {
    const store = loadStore();
    const user = getAuthenticatedUser(req);
    const hasAdmin = store.users.some((u) => u.role === 'admin');
    const envPasscodeConfigured = Boolean(
      process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim().length > 0
    );

    res.json({
      categories: store.categories,
      products: store.products,
      reviews: store.reviews,
      settings: store.settings,
      currentUser: user ? sanitizeUser(user) : null,
      wishlist: user ? store.wishlists[user.id] ?? [] : [],
      adminSetupRequired: !hasAdmin && !envPasscodeConfigured,
      envPasscodeConfigured,
    });
  });

  // Signup (Strictly Customer role only)
  app.post('/api/auth/signup', (req, res) => {
    const { fullName, email, password, confirmPassword, phone } = req.body ?? {};
    const cleanName = String(fullName ?? '').trim();
    const cleanEmail = String(email ?? '').trim().toLowerCase();
    const cleanPhone = String(phone ?? '').trim();
    const rawPassword = String(password ?? '');
    const rawConfirm = String(confirmPassword ?? '');

    if (cleanName.length < 2) {
      res.status(400).json({ error: 'Full name must be at least 2 characters.' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    const pwCheck = validatePasswordStrength(rawPassword);
    if (!pwCheck.valid) {
      res.status(400).json({ error: pwCheck.reason });
      return;
    }
    if (rawPassword !== rawConfirm) {
      res.status(400).json({ error: 'Passwords do not match.' });
      return;
    }

    const store = loadStore();
    if (store.users.some((u) => u.email.toLowerCase() === cleanEmail)) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }

    const newUser: StoredUser = {
      id: store.nextIds.user++,
      fullName: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
      role: 'customer',
      active: true,
      passwordHash: hashPassword(rawPassword),
      createdAt: new Date().toISOString(),
    };
    store.users.push(newUser);
    saveStore(store);

    const token = signSessionToken(newUser.id, newUser.role, false);
    setSessionCookie(res, token, false);
    res.status(201).json({ user: sanitizeUser(newUser), token });
  });

  // First-Run Admin Claim / Bootstrap (locks automatically once an admin exists)
  app.post('/api/auth/admin-setup', (req, res) => {
    const { fullName, email, password, passcode } = req.body ?? {};
    const store = loadStore();
    const existingAdmin = store.users.find((u) => u.role === 'admin');
    const envPasscode = process.env.ADMIN_PASSCODE?.trim();

    if (existingAdmin && !envPasscode) {
      res.status(403).json({
        error: 'Initial administrator account has already been claimed.',
      });
      return;
    }

    if (envPasscode) {
      if (String(passcode ?? '') !== envPasscode) {
        res.status(403).json({ error: 'Invalid server admin passcode.' });
        return;
      }
    }

    const cleanName = String(fullName ?? '').trim() || 'Store Administrator';
    const cleanEmail = String(email ?? '').trim().toLowerCase();
    const rawPassword = String(password ?? '');

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      res.status(400).json({ error: 'Please enter a valid administrator email.' });
      return;
    }
    const pwCheck = validatePasswordStrength(rawPassword);
    if (!pwCheck.valid) {
      res.status(400).json({ error: pwCheck.reason });
      return;
    }

    let adminUser = store.users.find((u) => u.email.toLowerCase() === cleanEmail);
    if (adminUser) {
      adminUser.role = 'admin';
      adminUser.active = true;
      adminUser.fullName = cleanName;
      adminUser.passwordHash = hashPassword(rawPassword);
    } else {
      adminUser = {
        id: store.nextIds.user++,
        fullName: cleanName,
        email: cleanEmail,
        phone: '',
        role: 'admin',
        active: true,
        passwordHash: hashPassword(rawPassword),
        createdAt: new Date().toISOString(),
      };
      store.users.push(adminUser);
    }

    saveStore(store);
    const token = signSessionToken(adminUser.id, 'admin', false);
    setSessionCookie(res, token, false);
    res.status(201).json({ user: sanitizeUser(adminUser), token });
  });

  // Login
  app.post('/api/auth/login', (req, res) => {
    const { email, password, rememberMe } = req.body ?? {};
    const cleanEmail = String(email ?? '').trim().toLowerCase();
    const rawPassword = String(password ?? '');
    const store = loadStore();

    const user = store.users.find((u) => u.email.toLowerCase() === cleanEmail);
    if (!user || !verifyPassword(rawPassword, user.passwordHash)) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }
    if (!user.active) {
      res.status(403).json({ error: 'This account has been deactivated by an administrator.' });
      return;
    }

    const remember = Boolean(rememberMe);
    const token = signSessionToken(user.id, user.role, remember);
    setSessionCookie(res, token, remember);
    res.json({
      user: sanitizeUser(user),
      token,
      wishlist: store.wishlists[user.id] ?? [],
    });
  });

  // Logout
  app.post('/api/auth/logout', (_req, res) => {
    clearSessionCookie(res);
    res.json({ ok: true });
  });

  // Transactional Cash-on-Delivery Checkout
  app.post('/api/orders', (req, res) => {
    const {
      customerName,
      customerEmail,
      customerPhone,
      shippingAddress,
      shippingCity,
      postalCode,
      notes,
      items,
    } = req.body ?? {};

    const cleanName = String(customerName ?? '').trim();
    const cleanEmail = String(customerEmail ?? '').trim().toLowerCase();
    const cleanPhone = String(customerPhone ?? '').trim();
    const cleanAddress = String(shippingAddress ?? '').trim();
    const cleanCity = String(shippingCity ?? '').trim();
    const cleanPostal = String(postalCode ?? '').trim();
    const cleanNotes = String(notes ?? '').trim();

    if (cleanName.length < 2 || !cleanEmail || cleanPhone.length < 6 || cleanAddress.length < 5 || cleanCity.length < 2) {
      res.status(400).json({ error: 'Please complete all required shipping fields.' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      res.status(400).json({ error: 'Please provide a valid email address.' });
      return;
    }
    if (!Array.isArray(items) || items.length === 0) {
      res.status(400).json({ error: 'Your shopping cart is empty.' });
      return;
    }

    const store = loadStore();
    const authUser = getAuthenticatedUser(req);
    const orderId = store.nextIds.order;
    const prepared = prepareAtomicOrder(
      items,
      store.products,
      orderId,
      store.nextIds.orderItem
    );

    if (!prepared.ok) {
      res.status(409).json({ error: prepared.errors.join(' ') });
      return;
    }

    const totals = calculateCartTotals(items, store.products, store.settings);
    const orderNumber = `VSP-2026-${1000 + orderId}`;
    const newOrder = {
      id: orderId,
      orderNumber,
      userId: authUser ? authUser.id : null,
      customerName: cleanName,
      customerEmail: cleanEmail,
      customerPhone: cleanPhone,
      shippingAddress: cleanAddress,
      shippingCity: cleanCity,
      postalCode: cleanPostal,
      notes: cleanNotes,
      paymentMethod: 'COD' as const,
      status: 'pending' as const,
      subtotal: totals.subtotal,
      shippingFee: totals.shippingFee,
      total: totals.total,
      items: prepared.orderItems,
      createdAt: new Date().toISOString(),
    };

    store.products = prepared.updatedProducts;
    store.orders.unshift(newOrder);
    store.nextIds.order += 1;
    store.nextIds.orderItem += prepared.orderItems.length;
    saveStore(store);

    res.status(201).json({ order: newOrder, products: store.products });
  });

  // Add Product Review
  app.post('/api/products/:id/reviews', (req, res) => {
    const productId = Number(req.params.id);
    const { authorName, rating, comment } = req.body ?? {};
    const numRating = Number(rating);
    const cleanComment = String(comment ?? '').trim();
    const authUser = getAuthenticatedUser(req);
    const cleanAuthor = authUser ? authUser.fullName : String(authorName ?? '').trim();

    if (!Number.isInteger(productId) || numRating < 1 || numRating > 5 || cleanComment.length < 4 || cleanAuthor.length < 2) {
      res.status(400).json({ error: 'Please provide your name, a 1-5 rating, and a review comment.' });
      return;
    }

    const store = loadStore();
    const product = store.products.find((p) => p.id === productId);
    if (!product) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }

    const review = {
      id: store.nextIds.review++,
      productId,
      userId: authUser ? authUser.id : null,
      authorName: cleanAuthor,
      rating: Math.round(numRating),
      commentEn: cleanComment,
      commentAr: cleanComment,
      createdAt: new Date().toISOString(),
    };
    store.reviews.unshift(review);

    const productReviews = store.reviews.filter((r) => r.productId === productId);
    product.reviewCount = productReviews.length;
    product.ratingAvg =
      Math.round(
        (productReviews.reduce((acc, r) => acc + r.rating, 0) / productReviews.length) * 10
      ) / 10;

    saveStore(store);
    res.status(201).json({ review, product });
  });

  // Customer Routes (Authenticated)
  app.get('/api/user/orders', requireAuth, (req, res) => {
    const user = (req as Request & { currentUser: StoredUser }).currentUser;
    const store = loadStore();
    const myOrders = store.orders.filter(
      (o) => o.userId === user.id || o.customerEmail.toLowerCase() === user.email.toLowerCase()
    );
    res.json({ orders: myOrders });
  });

  app.put('/api/user/profile', requireAuth, (req, res) => {
    const user = (req as Request & { currentUser: StoredUser }).currentUser;
    const { fullName, phone } = req.body ?? {};
    const cleanName = String(fullName ?? '').trim();
    if (cleanName.length < 2) {
      res.status(400).json({ error: 'Full name must be at least 2 characters.' });
      return;
    }
    const store = loadStore();
    const stored = store.users.find((u) => u.id === user.id);
    if (!stored) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }
    stored.fullName = cleanName;
    stored.phone = String(phone ?? '').trim();
    saveStore(store);
    res.json({ user: sanitizeUser(stored) });
  });

  app.put('/api/user/password', requireAuth, (req, res) => {
    const user = (req as Request & { currentUser: StoredUser }).currentUser;
    const { currentPassword, newPassword, confirmPassword } = req.body ?? {};
    const store = loadStore();
    const stored = store.users.find((u) => u.id === user.id);
    if (!stored || !verifyPassword(String(currentPassword ?? ''), stored.passwordHash)) {
      res.status(400).json({ error: 'Current password is incorrect.' });
      return;
    }
    const pwCheck = validatePasswordStrength(String(newPassword ?? ''));
    if (!pwCheck.valid) {
      res.status(400).json({ error: pwCheck.reason });
      return;
    }
    if (newPassword !== confirmPassword) {
      res.status(400).json({ error: 'New passwords do not match.' });
      return;
    }
    stored.passwordHash = hashPassword(String(newPassword));
    saveStore(store);
    res.json({ ok: true });
  });

  app.post('/api/user/wishlist/toggle', requireAuth, (req, res) => {
    const user = (req as Request & { currentUser: StoredUser }).currentUser;
    const productId = Number(req.body?.productId);
    if (!Number.isInteger(productId)) {
      res.status(400).json({ error: 'Invalid product ID.' });
      return;
    }
    const store = loadStore();
    const current = new Set(store.wishlists[user.id] ?? []);
    if (current.has(productId)) {
      current.delete(productId);
    } else {
      current.add(productId);
    }
    store.wishlists[user.id] = Array.from(current);
    saveStore(store);
    res.json({ wishlist: store.wishlists[user.id] });
  });

  // Newsletter & Contact
  app.post('/api/newsletter', (req, res) => {
    const email = String(req.body?.email ?? '').trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    const store = loadStore();
    if (!store.newsletterSubscribers.includes(email)) {
      store.newsletterSubscribers.push(email);
      saveStore(store);
    }
    res.json({ ok: true });
  });

  app.post('/api/contact', (req, res) => {
    const { name, email, subject, message } = req.body ?? {};
    const cleanName = String(name ?? '').trim();
    const cleanEmail = String(email ?? '').trim().toLowerCase();
    const cleanSubject = String(subject ?? '').trim();
    const cleanMessage = String(message ?? '').trim();
    if (cleanName.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail) || cleanMessage.length < 6) {
      res.status(400).json({ error: 'Please complete all contact fields.' });
      return;
    }
    const store = loadStore();
    store.contactMessages.unshift({
      id: store.nextIds.contact++,
      name: cleanName,
      email: cleanEmail,
      subject: cleanSubject || 'General Inquiry',
      message: cleanMessage,
      createdAt: new Date().toISOString(),
    });
    saveStore(store);
    res.status(201).json({ ok: true });
  });

  // Admin Routes (Strictly Admin role only)
  app.get('/api/admin/overview', requireAdmin, (_req, res) => {
    const store = loadStore();
    const analytics = computeAdminAnalytics(
      store.orders,
      store.products,
      store.users.length,
      store.settings.lowStockThreshold
    );
    res.json({
      analytics,
      orders: store.orders,
      users: store.users.map(sanitizeUser),
      products: store.products,
      categories: store.categories,
      settings: store.settings,
    });
  });

  app.post('/api/admin/products', requireAdmin, (req, res) => {
    const body = req.body ?? {};
    const nameEn = String(body.nameEn ?? '').trim();
    const nameAr = String(body.nameAr ?? '').trim() || nameEn;
    const price = Number(body.price);
    const stock = Number(body.stock);
    const categoryId = Number(body.categoryId);

    if (nameEn.length < 2 || !Number.isFinite(price) || price <= 0 || !Number.isInteger(stock) || stock < 0) {
      res.status(400).json({ error: 'Invalid product title, price, or stock value.' });
      return;
    }

    const store = loadStore();
    const imageUrl =
      String(body.imageUrl ?? '').trim() ||
      '/src/assets/images/prod_headphones_pro_1795277332689.jpg';

    const product: Product = {
      id: store.nextIds.product++,
      categoryId: Number.isInteger(categoryId) ? categoryId : store.categories[0]?.id ?? 1,
      sku: String(body.sku ?? '').trim() || `VSP-${100 + store.nextIds.product}`,
      slug: escapeSlug(nameEn),
      nameEn,
      nameAr,
      descriptionEn: String(body.descriptionEn ?? '').trim() || nameEn,
      descriptionAr: String(body.descriptionAr ?? '').trim() || nameAr,
      price: Math.round(price * 100) / 100,
      compareAtPrice: body.compareAtPrice ? Number(body.compareAtPrice) : null,
      stock,
      imageUrl,
      gallery: [imageUrl],
      specsEn: Array.isArray(body.specsEn) ? body.specsEn : ['Precision anodized finish'],
      specsAr: Array.isArray(body.specsAr) ? body.specsAr : ['تشطيب معدني دقيق'],
      featured: Boolean(body.featured),
      bestSeller: Boolean(body.bestSeller),
      newArrival: Boolean(body.newArrival ?? true),
      popularityScore: 75,
      ratingAvg: 5.0,
      reviewCount: 0,
      createdAt: new Date().toISOString(),
    };

    store.products.unshift(product);
    saveStore(store);
    res.status(201).json({ product, products: store.products });
  });

  app.put('/api/admin/products/:id', requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    const body = req.body ?? {};
    const store = loadStore();
    const product = store.products.find((p) => p.id === id);
    if (!product) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }

    if (body.nameEn !== undefined) product.nameEn = String(body.nameEn).trim();
    if (body.nameAr !== undefined) product.nameAr = String(body.nameAr).trim();
    if (body.descriptionEn !== undefined) product.descriptionEn = String(body.descriptionEn).trim();
    if (body.descriptionAr !== undefined) product.descriptionAr = String(body.descriptionAr).trim();
    if (body.sku !== undefined) product.sku = String(body.sku).trim();
    if (body.price !== undefined && Number(body.price) > 0) {
      product.price = Math.round(Number(body.price) * 100) / 100;
    }
    if (body.compareAtPrice !== undefined) {
      product.compareAtPrice = body.compareAtPrice ? Number(body.compareAtPrice) : null;
    }
    if (body.stock !== undefined && Number.isInteger(Number(body.stock)) && Number(body.stock) >= 0) {
      product.stock = Number(body.stock);
    }
    if (body.categoryId !== undefined && Number.isInteger(Number(body.categoryId))) {
      product.categoryId = Number(body.categoryId);
    }
    if (body.imageUrl !== undefined && String(body.imageUrl).trim()) {
      product.imageUrl = String(body.imageUrl).trim();
      if (!product.gallery.includes(product.imageUrl)) {
        product.gallery = [product.imageUrl, ...product.gallery];
      }
    }
    if (body.featured !== undefined) product.featured = Boolean(body.featured);
    if (body.bestSeller !== undefined) product.bestSeller = Boolean(body.bestSeller);
    if (body.newArrival !== undefined) product.newArrival = Boolean(body.newArrival);

    saveStore(store);
    res.json({ product, products: store.products });
  });

  app.delete('/api/admin/products/:id', requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    const store = loadStore();
    store.products = store.products.filter((p) => p.id !== id);
    saveStore(store);
    res.json({ products: store.products });
  });

  app.post('/api/admin/categories', requireAdmin, (req, res) => {
    const { nameEn, nameAr, descriptionEn, descriptionAr, imageUrl } = req.body ?? {};
    const cleanEn = String(nameEn ?? '').trim();
    if (cleanEn.length < 2) {
      res.status(400).json({ error: 'Category name is required.' });
      return;
    }
    const store = loadStore();
    const category = {
      id: store.nextIds.category++,
      slug: escapeSlug(cleanEn),
      nameEn: cleanEn,
      nameAr: String(nameAr ?? '').trim() || cleanEn,
      descriptionEn: String(descriptionEn ?? '').trim() || cleanEn,
      descriptionAr: String(descriptionAr ?? '').trim() || cleanEn,
      imageUrl:
        String(imageUrl ?? '').trim() ||
        '/src/assets/images/prod_speaker_acoustic_1795277331441.jpg',
    };
    store.categories.push(category);
    saveStore(store);
    res.status(201).json({ category, categories: store.categories });
  });

  app.delete('/api/admin/categories/:id', requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    const store = loadStore();
    if (store.products.some((p) => p.categoryId === id)) {
      res.status(409).json({
        error: 'Reassign or remove products in this category before deleting it.',
      });
      return;
    }
    store.categories = store.categories.filter((c) => c.id !== id);
    saveStore(store);
    res.json({ categories: store.categories });
  });

  app.put('/api/admin/orders/:id/status', requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    const status = String(req.body?.status ?? '') as OrderStatus;
    const allowed: OrderStatus[] = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
    if (!allowed.includes(status)) {
      res.status(400).json({ error: 'Invalid order status.' });
      return;
    }
    const store = loadStore();
    const order = store.orders.find((o) => o.id === id);
    if (!order) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    order.status = status;
    saveStore(store);
    res.json({ order, orders: store.orders });
  });

  app.put('/api/admin/users/:id/toggle-active', requireAdmin, (req, res) => {
    const id = Number(req.params.id);
    const currentUser = (req as Request & { currentUser: StoredUser }).currentUser;
    if (id === currentUser.id) {
      res.status(400).json({ error: 'You cannot deactivate your own active admin account.' });
      return;
    }
    const store = loadStore();
    const user = store.users.find((u) => u.id === id);
    if (!user) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }
    user.active = !user.active;
    saveStore(store);
    res.json({ users: store.users.map(sanitizeUser) });
  });

  app.put('/api/admin/settings', requireAdmin, (req, res) => {
    const body = req.body ?? {};
    const store = loadStore();
    if (body.storeNameEn) store.settings.storeNameEn = String(body.storeNameEn).trim();
    if (body.storeNameAr) store.settings.storeNameAr = String(body.storeNameAr).trim();
    if (body.supportEmail) store.settings.supportEmail = String(body.supportEmail).trim();
    if (body.supportPhone) store.settings.supportPhone = String(body.supportPhone).trim();
    if (Number.isFinite(Number(body.freeShippingThreshold))) {
      store.settings.freeShippingThreshold = Math.max(0, Number(body.freeShippingThreshold));
    }
    if (Number.isFinite(Number(body.flatShippingFee))) {
      store.settings.flatShippingFee = Math.max(0, Number(body.flatShippingFee));
    }
    if (Number.isInteger(Number(body.lowStockThreshold))) {
      store.settings.lowStockThreshold = Math.max(1, Number(body.lowStockThreshold));
    }
    if (body.codEnabled !== undefined) {
      store.settings.codEnabled = Boolean(body.codEnabled);
    }
    saveStore(store);
    res.json({ settings: store.settings });
  });

  // PHP + MySQL Source Explorer Endpoint (path-confined inside /ecommerce)
  app.get('/api/php-source', (req, res) => {
    const ecommerceDir = path.resolve(process.cwd(), 'ecommerce');
    const requestedFile = typeof req.query.file === 'string' ? req.query.file : '';
    const files = listPhpDeliverableFiles(ecommerceDir);

    if (!requestedFile) {
      res.json({ files });
      return;
    }

    const resolved = path.resolve(ecommerceDir, requestedFile);
    if (!resolved.startsWith(ecommerceDir + path.sep) || !fs.existsSync(resolved)) {
      res.status(404).json({ error: 'File not found.' });
      return;
    }
    const content = fs.readFileSync(resolved, 'utf8');
    res.json({ path: requestedFile, content, files });
  });

  // Vite or Production Static Middleware
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const PORT = Number(process.env.PORT || 3000);
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Vespera Commerce running on http://localhost:${PORT}`);
  });
}

startServer();
