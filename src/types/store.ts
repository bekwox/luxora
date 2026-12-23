import { CurrencyCode, Locale } from '../i18n/translations';

export type OrderStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Processing'
  | 'Shipped'
  | 'Delivered'
  | 'Cancelled';

export type UserRole = 'customer' | 'admin';

export type DeliveryMethod = 'standard' | 'express' | 'same-day';

export type ArtworkVariant =
  | 'watch'
  | 'headphones'
  | 'smartphone'
  | 'fragrance'
  | 'sneaker'
  | 'laptop'
  | 'keyboard'
  | 'camera'
  | 'speaker'
  | 'blazer'
  | 'clutch'
  | 'heel'
  | 'serum'
  | 'lamp'
  | 'vase'
  | 'dumbbell'
  | 'chess'
  | 'drone'
  | 'sunglasses'
  | 'bracelet'
  | 'scarf'
  | 'pen'
  | 'travelcase'
  | 'smartring'
  | 'chair'
  | 'console';

export interface Category {
  id: string;
  slug: string;
  name: string;
  description: string;
  iconKey: string;
  featured: boolean;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface Review {
  id: string;
  productId: string;
  userId: string;
  authorName: string;
  rating: number;
  title: string;
  comment: string;
  verifiedPurchase: boolean;
  createdAt: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  brand: string;
  categorySlug: string;
  price: number; // Base catalog price in USD (display formatted in UZS or USD)
  oldPrice?: number;
  description: string;
  shortNote: string;
  image?: string;
  gallery?: string[];
  artworkKey: ArtworkVariant;
  variants: string[];
  stock: number;
  rating: number;
  reviewCount: number;
  popularity: number;
  featured?: boolean;
  trending?: boolean;
  isNew?: boolean;
  isBestSeller?: boolean;
  specs: ProductSpec[];
  createdAt: string;
}

export interface Banner {
  id: string;
  kicker: string;
  headline: string;
  headlineAccent: string;
  subtitle: string;
  ctaLabel: string;
  targetCategory?: string;
  active: boolean;
}

export interface CartItem {
  productId: string;
  variant: string;
  quantity: number;
}

export interface ShippingInfo {
  fullName: string;
  phone: string;
  city: string;
  district?: string;
  address: string;
  instructions: string;
  email?: string;
  deliveryMethod?: DeliveryMethod;
}

export interface SavedAddress {
  id: string;
  label: string;
  city: string;
  district: string;
  address: string;
  phone: string;
}

export interface OrderItem {
  productId: string;
  name: string;
  brand: string;
  variant: string;
  price: number;
  quantity: number;
  image?: string;
  artworkKey: ArtworkVariant;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId?: string;
  customerEmail: string;
  shipping: ShippingInfo;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  promoCode?: string;
  shippingFee: number;
  total: number;
  paymentMethod: 'COD';
  paymentStatus: 'Pending on Delivery' | 'Paid' | 'Voided';
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
}

export interface UserAccount {
  id: string;
  fullName: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  phone: string;
  city: string;
  address: string;
  savedAddresses?: SavedAddress[];
  createdAt: string;
}

export interface Promotion {
  id: string;
  code: string;
  title: string;
  description: string;
  type: 'percent' | 'fixed';
  value: number;
  minOrder: number;
  active: boolean;
  expiresAt: string;
}

export interface NewsletterSubscriber {
  email: string;
  subscribedAt: string;
}

export interface StoreState {
  categories: Category[];
  products: Product[];
  reviews: Review[];
  orders: Order[];
  users: UserAccount[];
  promotions: Promotion[];
  banners: Banner[];
  subscribers: NewsletterSubscriber[];
  cart: CartItem[];
  favorites: string[];
  recentlyViewed: string[];
  searchHistory: string[];
  appliedPromoCode: string | null;
  currentUserId: string | null;
  locale: Locale;
  currency: CurrencyCode;
}

export interface ToastMessage {
  id: string;
  message: string;
  tone: 'gold' | 'success' | 'error' | 'info';
}

export type AppRoute =
  | { page: 'home' }
  | { page: 'shop'; query?: string; tab?: string }
  | { page: 'category'; slug: string }
  | { page: 'product'; id: string }
  | { page: 'cart' }
  | { page: 'checkout' }
  | { page: 'order-confirmation'; orderNumber: string }
  | { page: 'account'; tab?: 'profile' | 'orders' | 'favorites' | 'settings' }
  | {
      page: 'admin';
      tab?:
        | 'overview'
        | 'products'
        | 'categories'
        | 'orders'
        | 'customers'
        | 'promotions'
        | 'banners'
        | 'reviews'
        | 'settings';
    };
