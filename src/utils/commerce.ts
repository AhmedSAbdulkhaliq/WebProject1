import type {
  CartItem,
  Order,
  OrderItem,
  Product,
  StoreSettings,
} from '../types/ecommerce.ts';

export interface ProductFilterOptions {
  search?: string;
  categoryId?: number | null;
  minPrice?: number | null;
  maxPrice?: number | null;
  sortBy?: 'popular' | 'price_asc' | 'price_desc' | 'newest';
  onlyFeatured?: boolean;
  onlyNewArrivals?: boolean;
  onlyBestSellers?: boolean;
}

export interface CartTotals {
  subtotal: number;
  shippingFee: number;
  total: number;
  itemCount: number;
  freeShippingRemaining: number;
}

export interface CheckoutValidationResult {
  valid: boolean;
  errors: string[];
}

export function calculateCartTotals(
  cartItems: CartItem[],
  products: Product[],
  settings: Pick<StoreSettings, 'freeShippingThreshold' | 'flatShippingFee'>
): CartTotals {
  let subtotal = 0;
  let itemCount = 0;

  for (const item of cartItems) {
    if (item.quantity <= 0) continue;
    const product = products.find((p) => p.id === item.productId);
    if (!product) continue;
    subtotal += product.price * item.quantity;
    itemCount += item.quantity;
  }

  subtotal = Math.round(subtotal * 100) / 100;
  const shippingFee =
    subtotal === 0 || subtotal >= settings.freeShippingThreshold
      ? 0
      : settings.flatShippingFee;
  const total = Math.round((subtotal + shippingFee) * 100) / 100;
  const freeShippingRemaining = Math.max(
    0,
    Math.round((settings.freeShippingThreshold - subtotal) * 100) / 100
  );

  return {
    subtotal,
    shippingFee,
    total,
    itemCount,
    freeShippingRemaining,
  };
}

export function filterAndSortProducts(
  products: Product[],
  options: ProductFilterOptions
): Product[] {
  const query = (options.search ?? '').trim().toLowerCase();

  const filtered = products.filter((p) => {
    if (options.categoryId && p.categoryId !== options.categoryId) return false;
    if (options.minPrice !== null && options.minPrice !== undefined && p.price < options.minPrice) {
      return false;
    }
    if (options.maxPrice !== null && options.maxPrice !== undefined && p.price > options.maxPrice) {
      return false;
    }
    if (options.onlyFeatured && !p.featured) return false;
    if (options.onlyNewArrivals && !p.newArrival) return false;
    if (options.onlyBestSellers && !p.bestSeller) return false;

    if (query) {
      const haystack = `${p.nameEn} ${p.nameAr} ${p.descriptionEn} ${p.descriptionAr} ${p.sku}`.toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    return true;
  });

  const sorted = [...filtered];
  switch (options.sortBy) {
    case 'price_asc':
      sorted.sort((a, b) => a.price - b.price);
      break;
    case 'price_desc':
      sorted.sort((a, b) => b.price - a.price);
      break;
    case 'newest':
      sorted.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      break;
    case 'popular':
    default:
      sorted.sort((a, b) => b.popularityScore - a.popularityScore);
      break;
  }

  return sorted;
}

export function validateCheckoutItems(
  cartItems: CartItem[],
  products: Product[]
): CheckoutValidationResult {
  const errors: string[] = [];
  if (cartItems.length === 0) {
    return { valid: false, errors: ['Your shopping cart is empty.'] };
  }

  for (const item of cartItems) {
    if (!Number.isInteger(item.quantity) || item.quantity <= 0) {
      errors.push(`Invalid quantity for product #${item.productId}.`);
      continue;
    }
    const product = products.find((p) => p.id === item.productId);
    if (!product) {
      errors.push(`Product #${item.productId} is no longer available.`);
      continue;
    }
    if (product.stock < item.quantity) {
      errors.push(
        `Insufficient stock for "${product.nameEn}" (${product.stock} remaining).`
      );
    }
  }

  return { valid: errors.length === 0, errors };
}

/**
 * Atomically validates stock and applies decrements to a cloned product array,
 * returning built OrderItems without mutating input state on validation failure.
 */
export function prepareAtomicOrder(
  cartItems: CartItem[],
  products: Product[],
  orderId: number,
  startingOrderItemId: number
): {
  ok: true;
  updatedProducts: Product[];
  orderItems: OrderItem[];
} | {
  ok: false;
  errors: string[];
} {
  const validation = validateCheckoutItems(cartItems, products);
  if (!validation.valid) {
    return { ok: false, errors: validation.errors };
  }

  const updatedProducts = products.map((p) => ({ ...p }));
  const orderItems: OrderItem[] = [];
  let nextItemId = startingOrderItemId;

  for (const item of cartItems) {
    const product = updatedProducts.find((p) => p.id === item.productId);
    if (!product || product.stock < item.quantity) {
      return {
        ok: false,
        errors: [`Stock changed during checkout for product #${item.productId}.`],
      };
    }
    product.stock -= item.quantity;
    product.popularityScore += item.quantity * 5;
    const lineTotal = Math.round(product.price * item.quantity * 100) / 100;
    orderItems.push({
      id: nextItemId++,
      orderId,
      productId: product.id,
      productNameEn: product.nameEn,
      productNameAr: product.nameAr,
      imageUrl: product.imageUrl,
      unitPrice: product.price,
      quantity: item.quantity,
      lineTotal,
    });
  }

  return { ok: true, updatedProducts, orderItems };
}

export function computeAdminAnalytics(
  orders: Order[],
  products: Product[],
  totalUsers: number,
  lowStockThreshold: number
) {
  const activeOrders = orders.filter((o) => o.status !== 'cancelled');
  const totalSales = Math.round(
    activeOrders.reduce((acc, o) => acc + o.total, 0) * 100
  ) / 100;

  const lowStockProducts = products.filter((p) => p.stock <= lowStockThreshold);

  const revenueByMonthMap = new Map<string, number>();
  for (const order of activeOrders) {
    const monthKey = order.createdAt.slice(0, 7); // YYYY-MM
    revenueByMonthMap.set(
      monthKey,
      Math.round(((revenueByMonthMap.get(monthKey) ?? 0) + order.total) * 100) / 100
    );
  }

  const revenueSeries = Array.from(revenueByMonthMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, revenue]) => ({ month, revenue }));

  return {
    totalSales,
    totalOrders: orders.length,
    totalProducts: products.length,
    totalUsers,
    lowStockCount: lowStockProducts.length,
    lowStockProducts,
    revenueSeries,
  };
}

export function validatePasswordStrength(password: string): {
  valid: boolean;
  reason?: string;
} {
  if (password.length < 8) {
    return { valid: false, reason: 'Password must be at least 8 characters long.' };
  }
  if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
    return {
      valid: false,
      reason: 'Password must contain at least one letter and one number.',
    };
  }
  return { valid: true };
}
