export type Language = 'en' | 'ar';

export type UserRole = 'customer' | 'admin';

export type OrderStatus = 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';

export interface Category {
  id: number;
  slug: string;
  nameEn: string;
  nameAr: string;
  descriptionEn: string;
  descriptionAr: string;
  imageUrl: string;
}

export interface Product {
  id: number;
  categoryId: number;
  sku: string;
  slug: string;
  nameEn: string;
  nameAr: string;
  descriptionEn: string;
  descriptionAr: string;
  price: number;
  compareAtPrice: number | null;
  stock: number;
  imageUrl: string;
  gallery: string[];
  specsEn: string[];
  specsAr: string[];
  featured: boolean;
  bestSeller: boolean;
  newArrival: boolean;
  popularityScore: number;
  ratingAvg: number;
  reviewCount: number;
  createdAt: string;
}

export interface Review {
  id: number;
  productId: number;
  userId: number | null;
  authorName: string;
  rating: number;
  commentEn: string;
  commentAr: string;
  createdAt: string;
}

export interface User {
  id: number;
  fullName: string;
  email: string;
  phone: string;
  role: UserRole;
  active: boolean;
  createdAt: string;
}

export interface StoredUser extends User {
  passwordHash: string;
}

export interface CartItem {
  productId: number;
  quantity: number;
}

export interface OrderItem {
  id: number;
  orderId: number;
  productId: number;
  productNameEn: string;
  productNameAr: string;
  imageUrl: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface Order {
  id: number;
  orderNumber: string;
  userId: number | null;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  shippingCity: string;
  postalCode: string;
  notes: string;
  paymentMethod: 'COD';
  status: OrderStatus;
  subtotal: number;
  shippingFee: number;
  total: number;
  items: OrderItem[];
  createdAt: string;
}

export interface StoreSettings {
  storeNameEn: string;
  storeNameAr: string;
  supportEmail: string;
  supportPhone: string;
  freeShippingThreshold: number;
  flatShippingFee: number;
  lowStockThreshold: number;
  codEnabled: boolean;
}

export interface StoreData {
  categories: Category[];
  products: Product[];
  reviews: Review[];
  users: StoredUser[];
  orders: Order[];
  wishlists: Record<number, number[]>;
  settings: StoreSettings;
  newsletterSubscribers: string[];
  contactMessages: Array<{
    id: number;
    name: string;
    email: string;
    subject: string;
    message: string;
    createdAt: string;
  }>;
  nextIds: {
    category: number;
    product: number;
    review: number;
    user: number;
    order: number;
    orderItem: number;
    contact: number;
  };
}
