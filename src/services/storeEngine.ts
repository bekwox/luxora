import {
  SEED_BANNERS,
  SEED_CATEGORIES,
  SEED_ORDERS,
  SEED_PRODUCTS,
  SEED_PROMOTIONS,
  SEED_REVIEWS,
} from '../data/seedCatalog';
import { CurrencyCode, Locale } from '../i18n/translations';
import {
  ArtworkVariant,
  CartItem,
  Category,
  DeliveryMethod,
  Order,
  OrderStatus,
  Product,
  Promotion,
  Review,
  ShippingInfo,
  StoreState,
  UserAccount,
} from '../types/store';

const STORAGE_KEY = 'luxora_platform_state_v2';

export const FREE_SHIPPING_THRESHOLD = 500;
export const STANDARD_SHIPPING_FEE = 18;
export const EXPRESS_SHIPPING_FEE = 34;
export const SAME_DAY_SHIPPING_FEE = 55;

// Static catalog display multiplier (UZS default; clearly NOT live FX conversion)
export const UZS_STATIC_REFERENCE_RATE = 12800;

export function getDeliveryFee(method: DeliveryMethod | undefined, subtotalAfterPromo: number): number {
  if (method === 'express') return EXPRESS_SHIPPING_FEE;
  if (method === 'same-day') return SAME_DAY_SHIPPING_FEE;
  return subtotalAfterPromo >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
}

export async function hashPassword(password: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const encoded = new TextEncoder().encode(`luxora_salt_2026::${password}`);
    const buffer = await crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(buffer))
      .map((byte) => byte.toString(16).padStart(2, '0'))
      .join('');
  }
  let hash = 0;
  const raw = `luxora_salt_2026::${password}`;
  for (let i = 0; i < raw.length; i += 1) {
    hash = (hash << 5) - hash + raw.charCodeAt(i);
    hash |= 0;
  }
  return `fb_${Math.abs(hash).toString(16)}`;
}

export const DEFAULT_ADMIN_EMAIL = 'admin@luxora.store';
export const DEFAULT_ADMIN_PREVIEW_PASS = 'LuxoraAdmin2026!';

async function createSeedUsers(): Promise<UserAccount[]> {
  const adminHash = await hashPassword(DEFAULT_ADMIN_PREVIEW_PASS);
  const memberHash = await hashPassword('MemberPass2026!');
  return [
    {
      id: 'user-admin',
      fullName: 'LUXORA Store Director',
      email: DEFAULT_ADMIN_EMAIL,
      passwordHash: adminHash,
      role: 'admin',
      phone: '+998 71 200 11 00',
      city: 'Tashkent',
      address: 'Amir Temur Avenue 107B',
      savedAddresses: [
        {
          id: 'addr-admin-1',
          label: 'Flagship Studio',
          city: 'Tashkent',
          district: 'Yunusabad',
          address: 'Amir Temur Avenue 107B',
          phone: '+998 71 200 11 00',
        },
      ],
      createdAt: '2026-01-15T09:00:00Z',
    },
    {
      id: 'user-elena',
      fullName: 'Elena Vance',
      email: 'elena.vance@example.com',
      passwordHash: memberHash,
      role: 'customer',
      phone: '+1 212 555 0194',
      city: 'New York',
      address: '418 Mercer St, Suite 7B',
      createdAt: '2026-06-12T10:30:00Z',
    },
    {
      id: 'user-marcus',
      fullName: 'Marcus Reid',
      email: 'marcus.reid@example.com',
      passwordHash: memberHash,
      role: 'customer',
      phone: '+44 20 7946 0821',
      city: 'London',
      address: '29 Mount Street, Mayfair',
      createdAt: '2026-08-04T12:15:00Z',
    },
    {
      id: 'user-claire',
      fullName: 'Claire Moreau',
      email: 'claire.moreau@example.com',
      passwordHash: memberHash,
      role: 'customer',
      phone: '+33 1 42 68 53 00',
      city: 'Paris',
      address: '14 Rue du Faubourg Saint-Honoré',
      createdAt: '2026-09-21T14:40:00Z',
    },
    {
      id: 'user-julian',
      fullName: 'Julian Sterling',
      email: 'julian.sterling@example.com',
      passwordHash: memberHash,
      role: 'customer',
      phone: '+971 4 388 0920',
      city: 'Dubai',
      address: 'Gate Village 4, DIFC',
      createdAt: '2026-10-11T16:00:00Z',
    },
  ];
}

export function getInitialSyncState(): StoreState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem('luxora_platform_state_v1');
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<StoreState>;
      if (parsed && Array.isArray(parsed.products) && Array.isArray(parsed.categories)) {
        // Ensure newly introduced Furniture & Gaming categories exist when migrating v1 -> v2
        const mergedCats = [...parsed.categories];
        for (const seedCat of SEED_CATEGORIES) {
          if (!mergedCats.some((c) => c.slug === seedCat.slug)) {
            mergedCats.push(seedCat);
          }
        }
        const mergedProducts = [...parsed.products];
        for (const seedProd of SEED_PRODUCTS) {
          if (!mergedProducts.some((p) => p.id === seedProd.id)) {
            mergedProducts.push(seedProd);
          }
        }

        return {
          categories: mergedCats,
          products: mergedProducts,
          reviews: parsed.reviews || SEED_REVIEWS,
          orders: parsed.orders || SEED_ORDERS,
          users: parsed.users || [],
          promotions: parsed.promotions || SEED_PROMOTIONS,
          banners: parsed.banners && parsed.banners.length > 0 ? parsed.banners : SEED_BANNERS,
          subscribers: parsed.subscribers || [],
          cart: parsed.cart || [],
          favorites: parsed.favorites || [],
          recentlyViewed: parsed.recentlyViewed || [],
          searchHistory: parsed.searchHistory || [],
          appliedPromoCode: parsed.appliedPromoCode || null,
          currentUserId: parsed.currentUserId || null,
          locale: parsed.locale || 'en',
          currency: parsed.currency || 'UZS',
        };
      }
    }
  } catch {
    // Fall through to clean seed state
  }

  return {
    categories: SEED_CATEGORIES,
    products: SEED_PRODUCTS,
    reviews: SEED_REVIEWS,
    orders: SEED_ORDERS,
    users: [],
    promotions: SEED_PROMOTIONS,
    banners: SEED_BANNERS,
    subscribers: [],
    cart: [],
    favorites: ['prod-aurora-watch', 'prod-ambre-parfum'],
    recentlyViewed: ['prod-aurora-watch', 'prod-aether-headphones'],
    searchHistory: ['Automatic Watch', 'Laptop', 'Parfum'],
    appliedPromoCode: null,
    currentUserId: null,
    locale: 'en',
    currency: 'UZS',
  };
}

export async function ensureSeedUsers(state: StoreState): Promise<StoreState> {
  if (state.users.some((u) => u.email.toLowerCase() === DEFAULT_ADMIN_EMAIL)) {
    return state;
  }
  const seedUsers = await createSeedUsers();
  const merged = [...state.users];
  for (const seedUser of seedUsers) {
    if (!merged.some((u) => u.email.toLowerCase() === seedUser.email.toLowerCase())) {
      merged.push(seedUser);
    }
  }
  const next = { ...state, users: merged };
  persistState(next);
  return next;
}

export function persistState(state: StoreState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.warn('LUXORA storage quota notice:', err);
  }
}

export function resetStateToDefaults(seedUsers: UserAccount[]): StoreState {
  const next: StoreState = {
    categories: SEED_CATEGORIES,
    products: SEED_PRODUCTS,
    reviews: SEED_REVIEWS,
    orders: SEED_ORDERS,
    users: seedUsers,
    promotions: SEED_PROMOTIONS,
    banners: SEED_BANNERS,
    subscribers: [],
    cart: [],
    favorites: [],
    recentlyViewed: [],
    searchHistory: [],
    appliedPromoCode: null,
    currentUserId: null,
    locale: 'en',
    currency: 'UZS',
  };
  persistState(next);
  return next;
}

export function formatCurrency(
  amountUsd: number,
  currency: CurrencyCode = 'UZS',
  locale: Locale = 'en'
): string {
  if (currency === 'UZS') {
    const rounded = Math.round((amountUsd * UZS_STATIC_REFERENCE_RATE) / 1000) * 1000;
    const formatted = new Intl.NumberFormat(locale === 'ru' ? 'ru-RU' : 'en-US').format(rounded);
    return `${formatted.replace(/,/g, ' ')} so'm`;
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: amountUsd % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amountUsd);
}

export function calculateDiscountPercent(price: number, oldPrice?: number): number {
  if (!oldPrice || oldPrice <= price) return 0;
  return Math.round(((oldPrice - price) / oldPrice) * 100);
}

export function calculateCartSummary(
  cart: CartItem[],
  products: Product[],
  promotions: Promotion[],
  promoCode: string | null,
  deliveryMethod: DeliveryMethod = 'standard'
) {
  let subtotal = 0;
  let savingsFromSale = 0;
  let itemCount = 0;

  const detailedItems = cart
    .map((item) => {
      const product = products.find((p) => p.id === item.productId);
      if (!product) return null;
      const lineTotal = product.price * item.quantity;
      subtotal += lineTotal;
      itemCount += item.quantity;
      if (product.oldPrice && product.oldPrice > product.price) {
        savingsFromSale += (product.oldPrice - product.price) * item.quantity;
      }
      return { ...item, product, lineTotal };
    })
    .filter((entry): entry is NonNullable<typeof entry> => Boolean(entry));

  let promoDiscount = 0;
  let appliedPromo: Promotion | null = null;
  let promoError: string | null = null;

  if (promoCode) {
    const found = promotions.find(
      (p) => p.code.toUpperCase() === promoCode.trim().toUpperCase() && p.active
    );
    if (!found) {
      promoError = 'Promo code is invalid or inactive.';
    } else if (new Date(found.expiresAt).getTime() < Date.now()) {
      promoError = 'This promo code has expired.';
    } else if (subtotal < found.minOrder) {
      promoError = `Requires a minimum order value of $${found.minOrder}.`;
    } else {
      appliedPromo = found;
      promoDiscount =
        found.type === 'percent'
          ? Math.round(((subtotal * found.value) / 100) * 100) / 100
          : Math.min(found.value, subtotal);
    }
  }

  const afterPromo = Math.max(0, subtotal - promoDiscount);
  const shippingFee = detailedItems.length === 0 ? 0 : getDeliveryFee(deliveryMethod, afterPromo);
  const total = Math.round((afterPromo + shippingFee) * 100) / 100;

  return {
    detailedItems,
    itemCount,
    subtotal,
    savingsFromSale,
    promoDiscount,
    appliedPromo,
    promoError,
    shippingFee,
    total,
    remainingForFreeShipping: Math.max(0, FREE_SHIPPING_THRESHOLD - afterPromo),
  };
}

export function generateOrderNumber(): string {
  const year = new Date().getFullYear();
  const suffix = Math.floor(10000 + Math.random() * 89999);
  return `LX-${year}-${suffix}`;
}

export function createOrderRecord(
  state: StoreState,
  shipping: ShippingInfo,
  user: UserAccount | null
): { order: Order; nextState: StoreState } {
  const summary = calculateCartSummary(
    state.cart,
    state.products,
    state.promotions,
    state.appliedPromoCode,
    shipping.deliveryMethod || 'standard'
  );

  const now = new Date().toISOString();
  const order: Order = {
    id: `ord-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    orderNumber: generateOrderNumber(),
    userId: user?.id,
    customerEmail: user?.email || shipping.email?.trim() || 'guest@luxora.store',
    shipping: {
      fullName: shipping.fullName.trim(),
      phone: shipping.phone.trim(),
      city: shipping.city.trim(),
      district: shipping.district?.trim(),
      address: shipping.address.trim(),
      instructions: shipping.instructions.trim(),
      email: shipping.email?.trim(),
      deliveryMethod: shipping.deliveryMethod || 'standard',
    },
    items: summary.detailedItems.map((entry) => ({
      productId: entry.productId,
      name: entry.product.name,
      brand: entry.product.brand,
      variant: entry.variant,
      price: entry.product.price,
      quantity: entry.quantity,
      image: entry.product.image,
      artworkKey: entry.product.artworkKey,
    })),
    subtotal: summary.subtotal,
    discount: summary.promoDiscount,
    promoCode: summary.appliedPromo?.code,
    shippingFee: summary.shippingFee,
    total: summary.total,
    paymentMethod: 'COD',
    paymentStatus: 'Pending on Delivery',
    status: 'Confirmed',
    createdAt: now,
    updatedAt: now,
  };

  const updatedProducts = state.products.map((product) => {
    const orderedQty = summary.detailedItems
      .filter((i) => i.productId === product.id)
      .reduce((acc, i) => acc + i.quantity, 0);
    if (orderedQty === 0) return product;
    return {
      ...product,
      stock: Math.max(0, product.stock - orderedQty),
      popularity: product.popularity + orderedQty * 2,
    };
  });

  const nextState: StoreState = {
    ...state,
    products: updatedProducts,
    orders: [order, ...state.orders],
    cart: [],
    appliedPromoCode: null,
  };

  return { order, nextState };
}

export function recomputeProductRatings(products: Product[], reviews: Review[]): Product[] {
  return products.map((product) => {
    const productReviews = reviews.filter((r) => r.productId === product.id);
    if (productReviews.length === 0) {
      return { ...product, reviewCount: 0, rating: 5.0 };
    }
    const avg =
      productReviews.reduce((sum, r) => sum + r.rating, 0) / productReviews.length;
    return {
      ...product,
      rating: Math.round(avg * 10) / 10,
      reviewCount: productReviews.length,
    };
  });
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function getOrderStatusBadgeClasses(status: OrderStatus): string {
  switch (status) {
    case 'Delivered':
      return 'text-emerald-400';
    case 'Shipped':
      return 'text-sky-400';
    case 'Processing':
      return 'text-amber-300';
    case 'Confirmed':
      return 'text-[#d4af37]';
    case 'Cancelled':
      return 'text-rose-400';
    default:
      return 'text-[#9e998e]';
  }
}

export function exportStoreSnapshot(state: StoreState): void {
  const sanitized = {
    exportedAt: new Date().toISOString(),
    categories: state.categories,
    products: state.products,
    reviews: state.reviews,
    promotions: state.promotions,
    banners: state.banners,
    orders: state.orders,
    subscribers: state.subscribers,
    users: state.users.map(({ passwordHash: _omit, ...rest }) => rest),
  };
  const blob = new Blob([JSON.stringify(sanitized, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `luxora-infinity-backup-${new Date().toISOString().slice(0, 10)}.json`;
  link.click();
  URL.revokeObjectURL(url);
}

/**
 * Parse CSV rows matching columns: sku,name,brand,categorySlug,price,oldPrice,stock,description,variants
 */
export function parseProductsCsv(csvText: string, existingCategories: Category[]): {
  products: Product[];
  errors: string[];
} {
  const lines = csvText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length < 2) {
    return { products: [], errors: ['CSV must include a header row and at least one product row.'] };
  }

  const validSlugs = new Set(existingCategories.map((c) => c.slug));
  const products: Product[] = [];
  const errors: string[] = [];

  for (let i = 1; i < lines.length; i += 1) {
    const cols = lines[i].split(',').map((c) => c.trim().replace(/^"|"$/g, ''));
    const [sku, name, brand, categorySlug, priceStr, oldPriceStr, stockStr, description, variantsStr] = cols;
    const price = Number(priceStr);
    const oldPrice = oldPriceStr ? Number(oldPriceStr) : undefined;
    const stock = stockStr ? Math.max(0, Math.floor(Number(stockStr))) : 10;

    if (!name || !brand || Number.isNaN(price) || price <= 0) {
      errors.push(`Row ${i + 1}: missing valid name, brand, or positive price.`);
      continue;
    }

    const safeCat = validSlugs.has(categorySlug) ? categorySlug : existingCategories[0]?.slug || 'other-products';

    products.push({
      id: `prod-csv-${slugify(name)}-${Date.now().toString(36).slice(-4)}-${i}`,
      sku: sku || `LX-CSV-${1000 + i}`,
      name,
      brand,
      categorySlug: safeCat,
      price,
      oldPrice: oldPrice && oldPrice > price ? oldPrice : undefined,
      shortNote: (description || name).slice(0, 72),
      description: description || `${name} by ${brand}.`,
      artworkKey: 'watch' as ArtworkVariant,
      variants: variantsStr ? variantsStr.split('|').map((v) => v.trim()).filter(Boolean) : ['Standard'],
      stock,
      rating: 5.0,
      reviewCount: 0,
      popularity: 55,
      isNew: true,
      specs: [{ label: 'Source', value: 'CSV Catalog Import' }],
      createdAt: new Date().toISOString(),
    });
  }

  return { products, errors };
}

export function downloadCsvTemplate(): void {
  const header = 'sku,name,brand,categorySlug,price,oldPrice,stock,description,variants';
  const sample = 'LX-DEMO-01,Noir Desk Organizer,Studio Travertine,home-living,145,180,15,Honed black marble modular tray,Matte Black|Brass Trim';
  const blob = new Blob([`${header}\n${sample}\n`], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'luxora-products-template.csv';
  link.click();
  URL.revokeObjectURL(url);
}

export type { Category };
