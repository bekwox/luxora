import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  AppRoute,
  Banner,
  Category,
  Order,
  OrderStatus,
  Product,
  Promotion,
  Review,
  SavedAddress,
  ShippingInfo,
  StoreState,
  ToastMessage,
  UserAccount,
} from '../types/store';
import { CurrencyCode, Locale, TRANSLATIONS, Translations } from '../i18n/translations';
import {
  calculateCartSummary,
  createOrderRecord,
  ensureSeedUsers,
  formatCurrency,
  getInitialSyncState,
  hashPassword,
  parseProductsCsv,
  persistState,
  recomputeProductRatings,
  resetStateToDefaults,
  slugify,
} from '../services/storeEngine';

function parseHashRoute(): AppRoute {
  const raw = window.location.hash.replace(/^#/, '') || '/';
  const [pathPart, queryPart] = raw.split('?');
  const params = new URLSearchParams(queryPart || '');
  const segments = pathPart.split('/').filter(Boolean);

  if (segments.length === 0) return { page: 'home' };
  if (segments[0] === 'shop') {
    return {
      page: 'shop',
      query: params.get('q') || undefined,
      tab: params.get('tab') || undefined,
    };
  }
  if (segments[0] === 'category' && segments[1]) {
    return { page: 'category', slug: decodeURIComponent(segments[1]) };
  }
  if (segments[0] === 'product' && segments[1]) {
    return { page: 'product', id: decodeURIComponent(segments[1]) };
  }
  if (segments[0] === 'cart') return { page: 'cart' };
  if (segments[0] === 'checkout') return { page: 'checkout' };
  if (segments[0] === 'order' && segments[1]) {
    return { page: 'order-confirmation', orderNumber: decodeURIComponent(segments[1]) };
  }
  if (segments[0] === 'account') {
    const tab = params.get('tab') as 'profile' | 'orders' | 'favorites' | 'settings' | null;
    return { page: 'account', tab: tab || 'profile' };
  }
  if (segments[0] === 'admin') {
    const tab = params.get('tab') as
      | 'overview'
      | 'products'
      | 'categories'
      | 'orders'
      | 'customers'
      | 'promotions'
      | 'banners'
      | 'reviews'
      | 'settings'
      | null;
    return { page: 'admin', tab: tab || 'overview' };
  }
  return { page: 'home' };
}

function serializeRoute(route: AppRoute): string {
  switch (route.page) {
    case 'home':
      return '#/';
    case 'shop': {
      const params = new URLSearchParams();
      if (route.query) params.set('q', route.query);
      if (route.tab) params.set('tab', route.tab);
      const q = params.toString();
      return q ? `#/shop?${q}` : '#/shop';
    }
    case 'category':
      return `#/category/${encodeURIComponent(route.slug)}`;
    case 'product':
      return `#/product/${encodeURIComponent(route.id)}`;
    case 'cart':
      return '#/cart';
    case 'checkout':
      return '#/checkout';
    case 'order-confirmation':
      return `#/order/${encodeURIComponent(route.orderNumber)}`;
    case 'account':
      return route.tab && route.tab !== 'profile' ? `#/account?tab=${route.tab}` : '#/account';
    case 'admin':
      return route.tab && route.tab !== 'overview' ? `#/admin?tab=${route.tab}` : '#/admin';
  }
}

interface StoreContextValue {
  state: StoreState;
  route: AppRoute;
  currentUser: UserAccount | null;
  isAdmin: boolean;
  t: Translations;
  formatPrice: (amountUsd: number) => string;
  cartSummary: ReturnType<typeof calculateCartSummary>;
  isCartDrawerOpen: boolean;
  isSearchOpen: boolean;
  quickViewProductId: string | null;
  isAssistantOpen: boolean;
  cartPulseKey: number;
  toasts: ToastMessage[];
  setCartDrawerOpen: (open: boolean) => void;
  setSearchOpen: (open: boolean) => void;
  setQuickViewProductId: (id: string | null) => void;
  setAssistantOpen: (open: boolean) => void;
  setLocale: (locale: Locale) => void;
  setCurrency: (currency: CurrencyCode) => void;
  addSearchHistory: (query: string) => void;
  clearSearchHistory: () => void;
  navigate: (route: AppRoute) => void;
  notify: (message: string, tone?: ToastMessage['tone']) => void;
  dismissToast: (id: string) => void;

  // Cart & wishlist
  addToCart: (productId: string, variant?: string, quantity?: number, openDrawer?: boolean) => void;
  updateCartQty: (productId: string, variant: string, quantity: number) => void;
  removeFromCart: (productId: string, variant: string) => void;
  clearCart: () => void;
  toggleFavorite: (productId: string) => void;
  markRecentlyViewed: (productId: string) => void;
  applyPromoCode: (code: string) => { ok: boolean; message: string };
  removePromoCode: () => void;

  // Checkout & orders
  placeOrder: (shipping: ShippingInfo) => { ok: boolean; order?: Order; error?: string };
  cancelOrder: (orderId: string) => void;

  // Reviews & newsletter
  submitReview: (input: {
    productId: string;
    authorName: string;
    rating: number;
    title: string;
    comment: string;
  }) => { ok: boolean; error?: string };
  subscribeNewsletter: (email: string) => { ok: boolean; message: string };

  // Auth & profile
  registerUser: (input: {
    fullName: string;
    email: string;
    password: string;
    phone?: string;
    city?: string;
    address?: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  loginUser: (email: string, password: string) => Promise<{ ok: boolean; error?: string; user?: UserAccount }>;
  logoutUser: () => void;
  updateProfile: (patch: { fullName: string; phone: string; city: string; address: string }) => void;
  addSavedAddress: (addr: Omit<SavedAddress, 'id'>) => void;
  removeSavedAddress: (id: string) => void;
  changePassword: (currentPassword: string, nextPassword: string) => Promise<{ ok: boolean; message: string }>;

  // Admin actions
  saveProduct: (product: Omit<Product, 'id' | 'rating' | 'reviewCount' | 'popularity' | 'createdAt'> & { id?: string }) => {
    ok: boolean;
    error?: string;
  };
  deleteProduct: (productId: string) => void;
  adjustStock: (productId: string, nextStock: number) => void;
  importProductsCsv: (csvText: string) => { ok: boolean; added: number; errors: string[] };
  saveCategory: (cat: { id?: string; name: string; description: string; iconKey: string; featured: boolean }) => {
    ok: boolean;
    error?: string;
  };
  deleteCategory: (categoryId: string) => { ok: boolean; error?: string };
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  savePromotion: (promo: Omit<Promotion, 'id'> & { id?: string }) => { ok: boolean; error?: string };
  togglePromotion: (promoId: string) => void;
  deletePromotion: (promoId: string) => void;
  saveBanner: (banner: Banner) => { ok: boolean; error?: string };
  deleteReview: (reviewId: string) => void;
  resetCatalog: () => Promise<void>;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<StoreState>(() => getInitialSyncState());
  const [route, setRoute] = useState<AppRoute>(() => parseHashRoute());
  const [isCartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [isSearchOpen, setSearchOpen] = useState(false);
  const [quickViewProductId, setQuickViewProductId] = useState<string | null>(null);
  const [isAssistantOpen, setAssistantOpen] = useState(false);
  const [cartPulseKey, setCartPulseKey] = useState(0);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    ensureSeedUsers(state).then((updated) => {
      if (mountedRef.current && updated !== state) {
        setState(updated);
      }
    });
    return () => {
      mountedRef.current = false;
    };
    // Run only once on boot to initialize seeded hashed user accounts
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    persistState(state);
  }, [state]);

  useEffect(() => {
    const handleHashChange = () => {
      setRoute(parseHashRoute());
      setSearchOpen(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Global keyboard shortcut `/` for instant search and `Escape` to close overlays
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isTyping =
        target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT');
      if (event.key === '/' && !isTyping) {
        event.preventDefault();
        setSearchOpen(true);
      } else if (event.key === 'Escape') {
        setSearchOpen(false);
        setCartDrawerOpen(false);
        setQuickViewProductId(null);
        setAssistantOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback((message: string, tone: ToastMessage['tone'] = 'gold') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const navigate = useCallback((nextRoute: AppRoute) => {
    const targetHash = serializeRoute(nextRoute);
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    } else {
      setRoute(nextRoute);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    setSearchOpen(false);
    setCartDrawerOpen(false);
  }, []);

  const currentUser = useMemo(
    () => state.users.find((u) => u.id === state.currentUserId) || null,
    [state.users, state.currentUserId]
  );

  const isAdmin = currentUser?.role === 'admin';

  const t = useMemo(() => TRANSLATIONS[state.locale] || TRANSLATIONS.en, [state.locale]);

  const formatPrice = useCallback(
    (amountUsd: number) => formatCurrency(amountUsd, state.currency, state.locale),
    [state.currency, state.locale]
  );

  const setLocale = useCallback((locale: Locale) => {
    setState((prev) => ({ ...prev, locale }));
  }, []);

  const setCurrency = useCallback((currency: CurrencyCode) => {
    setState((prev) => ({ ...prev, currency }));
  }, []);

  const addSearchHistory = useCallback((query: string) => {
    const trimmed = query.trim();
    if (!trimmed || trimmed.length < 2) return;
    setState((prev) => ({
      ...prev,
      searchHistory: [
        trimmed,
        ...prev.searchHistory.filter((item) => item.toLowerCase() !== trimmed.toLowerCase()),
      ].slice(0, 8),
    }));
  }, []);

  const clearSearchHistory = useCallback(() => {
    setState((prev) => ({ ...prev, searchHistory: [] }));
  }, []);

  const cartSummary = useMemo(
    () =>
      calculateCartSummary(state.cart, state.products, state.promotions, state.appliedPromoCode),
    [state.cart, state.products, state.promotions, state.appliedPromoCode]
  );

  const addToCart = useCallback(
    (productId: string, variant?: string, quantity = 1, openDrawer = false) => {
      const product = state.products.find((p) => p.id === productId);
      if (!product) return;
      if (product.stock <= 0) {
        notify(`${product.name} is currently out of stock.`, 'error');
        return;
      }
      const chosenVariant = variant || product.variants[0] || 'Standard';

      setState((prev) => {
        const existingIndex = prev.cart.findIndex(
          (i) => i.productId === productId && i.variant === chosenVariant
        );
        const nextCart = [...prev.cart];
        if (existingIndex >= 0) {
          const capped = Math.min(product.stock, nextCart[existingIndex].quantity + quantity);
          nextCart[existingIndex] = { ...nextCart[existingIndex], quantity: capped };
        } else {
          nextCart.push({
            productId,
            variant: chosenVariant,
            quantity: Math.min(product.stock, quantity),
          });
        }
        return { ...prev, cart: nextCart };
      });
      setCartPulseKey((k) => k + 1);
      notify(`Added ${product.name} to your bag.`, 'gold');
      if (openDrawer) setCartDrawerOpen(true);
    },
    [state.products, notify]
  );

  const updateCartQty = useCallback(
    (productId: string, variant: string, quantity: number) => {
      const product = state.products.find((p) => p.id === productId);
      if (quantity <= 0) {
        setState((prev) => ({
          ...prev,
          cart: prev.cart.filter((i) => !(i.productId === productId && i.variant === variant)),
        }));
        return;
      }
      const maxStock = product ? product.stock : quantity;
      setState((prev) => ({
        ...prev,
        cart: prev.cart.map((i) =>
          i.productId === productId && i.variant === variant
            ? { ...i, quantity: Math.min(maxStock, quantity) }
            : i
        ),
      }));
    },
    [state.products]
  );

  const removeFromCart = useCallback(
    (productId: string, variant: string) => {
      setState((prev) => ({
        ...prev,
        cart: prev.cart.filter((i) => !(i.productId === productId && i.variant === variant)),
      }));
      notify('Item removed from bag.', 'info');
    },
    [notify]
  );

  const clearCart = useCallback(() => {
    setState((prev) => ({ ...prev, cart: [], appliedPromoCode: null }));
  }, []);

  const toggleFavorite = useCallback(
    (productId: string) => {
      const product = state.products.find((p) => p.id === productId);
      const isCurrentlyFav = state.favorites.includes(productId);
      setState((prev) => ({
        ...prev,
        favorites: isCurrentlyFav
          ? prev.favorites.filter((id) => id !== productId)
          : [productId, ...prev.favorites],
      }));
      if (product) {
        notify(
          isCurrentlyFav
            ? `Removed ${product.name} from favorites.`
            : `Saved ${product.name} to favorites.`,
          isCurrentlyFav ? 'info' : 'gold'
        );
      }
    },
    [state.products, state.favorites, notify]
  );

  const markRecentlyViewed = useCallback((productId: string) => {
    setState((prev) => {
      if (prev.recentlyViewed[0] === productId) return prev;
      const next = [productId, ...prev.recentlyViewed.filter((id) => id !== productId)].slice(0, 6);
      return { ...prev, recentlyViewed: next };
    });
  }, []);

  const applyPromoCode = useCallback(
    (code: string) => {
      const trimmed = code.trim().toUpperCase();
      if (!trimmed) return { ok: false, message: 'Enter a promo code.' };
      const evaluation = calculateCartSummary(state.cart, state.products, state.promotions, trimmed);
      if (evaluation.promoError) {
        return { ok: false, message: evaluation.promoError };
      }
      setState((prev) => ({ ...prev, appliedPromoCode: trimmed }));
      notify(`Promo code ${trimmed} applied.`, 'success');
      return { ok: true, message: `Saved ${evaluation.appliedPromo?.title || trimmed}.` };
    },
    [state.cart, state.products, state.promotions, notify]
  );

  const removePromoCode = useCallback(() => {
    setState((prev) => ({ ...prev, appliedPromoCode: null }));
    notify('Promo code removed.', 'info');
  }, [notify]);

  const placeOrder = useCallback(
    (shipping: ShippingInfo) => {
      if (state.cart.length === 0) {
        return { ok: false, error: 'Your shopping bag is empty.' };
      }
      // Verify stock availability before confirming
      for (const item of state.cart) {
        const product = state.products.find((p) => p.id === item.productId);
        if (!product || product.stock < item.quantity) {
          return {
            ok: false,
            error: `Insufficient stock for ${product ? product.name : 'a selected item'}.`,
          };
        }
      }
      const { order, nextState } = createOrderRecord(state, shipping, currentUser);
      setState(nextState);
      notify(`Order ${order.orderNumber} confirmed.`, 'success');
      return { ok: true, order };
    },
    [state, currentUser, notify]
  );

  const cancelOrder = useCallback(
    (orderId: string) => {
      setState((prev) => {
        const target = prev.orders.find((o) => o.id === orderId);
        if (!target || target.status === 'Delivered' || target.status === 'Cancelled') return prev;
        // Restore stock when cancelling
        const nextProducts = prev.products.map((p) => {
          const restored = target.items
            .filter((i) => i.productId === p.id)
            .reduce((sum, i) => sum + i.quantity, 0);
          return restored > 0 ? { ...p, stock: p.stock + restored } : p;
        });
        const nextOrders = prev.orders.map((o) =>
          o.id === orderId
            ? {
                ...o,
                status: 'Cancelled' as OrderStatus,
                paymentStatus: 'Voided' as const,
                updatedAt: new Date().toISOString(),
              }
            : o
        );
        return { ...prev, products: nextProducts, orders: nextOrders };
      });
      notify('Order cancelled and stock restored.', 'info');
    },
    [notify]
  );

  const submitReview = useCallback(
    (input: {
      productId: string;
      authorName: string;
      rating: number;
      title: string;
      comment: string;
    }) => {
      if (!input.authorName.trim() || !input.title.trim() || !input.comment.trim()) {
        return { ok: false, error: 'Please complete all review fields.' };
      }
      const hasOrdered = state.orders.some(
        (o) =>
          (currentUser && o.userId === currentUser.id) &&
          o.items.some((i) => i.productId === input.productId)
      );
      const review: Review = {
        id: `rev-${Date.now()}`,
        productId: input.productId,
        userId: currentUser?.id || 'guest',
        authorName: input.authorName.trim(),
        rating: Math.max(1, Math.min(5, Math.round(input.rating))),
        title: input.title.trim(),
        comment: input.comment.trim(),
        verifiedPurchase: hasOrdered,
        createdAt: new Date().toISOString(),
      };
      setState((prev) => {
        const nextReviews = [review, ...prev.reviews];
        return {
          ...prev,
          reviews: nextReviews,
          products: recomputeProductRatings(prev.products, nextReviews),
        };
      });
      notify('Thank you for sharing your review.', 'success');
      return { ok: true };
    },
    [state.orders, currentUser, notify]
  );

  const subscribeNewsletter = useCallback(
    (email: string) => {
      const normalized = email.trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
        return { ok: false, message: 'Please enter a valid email address.' };
      }
      if (state.subscribers.some((s) => s.email === normalized)) {
        return { ok: true, message: 'You are already subscribed to LUXORA dispatches.' };
      }
      setState((prev) => ({
        ...prev,
        subscribers: [{ email: normalized, subscribedAt: new Date().toISOString() }, ...prev.subscribers],
      }));
      notify('Subscribed to LUXORA private dispatches.', 'success');
      return { ok: true, message: 'Welcome to the LUXORA private circle.' };
    },
    [state.subscribers, notify]
  );

  const registerUser = useCallback(
    async (input: {
      fullName: string;
      email: string;
      password: string;
      phone?: string;
      city?: string;
      address?: string;
    }) => {
      const email = input.email.trim().toLowerCase();
      if (!input.fullName.trim()) return { ok: false, error: 'Full name is required.' };
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, error: 'Enter a valid email address.' };
      if (input.password.length < 8) return { ok: false, error: 'Password must be at least 8 characters.' };
      if (state.users.some((u) => u.email.toLowerCase() === email)) {
        return { ok: false, error: 'An account with this email already exists.' };
      }
      const passwordHash = await hashPassword(input.password);
      const user: UserAccount = {
        id: `user-${Date.now()}`,
        fullName: input.fullName.trim(),
        email,
        passwordHash,
        role: 'customer',
        phone: input.phone?.trim() || '',
        city: input.city?.trim() || '',
        address: input.address?.trim() || '',
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        users: [user, ...prev.users],
        currentUserId: user.id,
      }));
      notify(`Welcome to LUXORA, ${user.fullName}.`, 'success');
      return { ok: true };
    },
    [state.users, notify]
  );

  const loginUser = useCallback(
    async (emailInput: string, password: string) => {
      const email = emailInput.trim().toLowerCase();
      const target = state.users.find((u) => u.email.toLowerCase() === email);
      if (!target) {
        return { ok: false, error: 'No account found with that email address.' };
      }
      const incomingHash = await hashPassword(password);
      if (incomingHash !== target.passwordHash) {
        return { ok: false, error: 'Incorrect password. Please try again.' };
      }
      setState((prev) => ({ ...prev, currentUserId: target.id }));
      notify(`Signed in as ${target.fullName}.`, 'success');
      return { ok: true, user: target };
    },
    [state.users, notify]
  );

  const logoutUser = useCallback(() => {
    setState((prev) => ({ ...prev, currentUserId: null }));
    notify('You have been signed out.', 'info');
  }, [notify]);

  const updateProfile = useCallback(
    (patch: { fullName: string; phone: string; city: string; address: string }) => {
      if (!currentUser) return;
      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) =>
          u.id === currentUser.id
            ? {
                ...u,
                fullName: patch.fullName.trim() || u.fullName,
                phone: patch.phone.trim(),
                city: patch.city.trim(),
                address: patch.address.trim(),
              }
            : u
        ),
      }));
      notify('Profile updated.', 'success');
    },
    [currentUser, notify]
  );

  const addSavedAddress = useCallback(
    (addr: Omit<SavedAddress, 'id'>) => {
      if (!currentUser) return;
      const entry: SavedAddress = { ...addr, id: `addr-${Date.now()}` };
      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) =>
          u.id === currentUser.id
            ? { ...u, savedAddresses: [entry, ...(u.savedAddresses || [])] }
            : u
        ),
      }));
      notify('Address saved.', 'success');
    },
    [currentUser, notify]
  );

  const removeSavedAddress = useCallback(
    (id: string) => {
      if (!currentUser) return;
      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) =>
          u.id === currentUser.id
            ? { ...u, savedAddresses: (u.savedAddresses || []).filter((a) => a.id !== id) }
            : u
        ),
      }));
      notify('Address removed.', 'info');
    },
    [currentUser, notify]
  );

  const changePassword = useCallback(
    async (currentPassword: string, nextPassword: string) => {
      if (!currentUser) return { ok: false, message: 'Please sign in first.' };
      if (nextPassword.length < 8) {
        return { ok: false, message: 'New password must be at least 8 characters.' };
      }
      const curHash = await hashPassword(currentPassword);
      if (curHash !== currentUser.passwordHash) {
        return { ok: false, message: 'Current password is incorrect.' };
      }
      const newHash = await hashPassword(nextPassword);
      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) => (u.id === currentUser.id ? { ...u, passwordHash: newHash } : u)),
      }));
      notify('Password updated successfully.', 'success');
      return { ok: true, message: 'Password updated successfully.' };
    },
    [currentUser, notify]
  );

  // Admin Operations (protected by role check)
  const saveProduct = useCallback(
    (
      payload: Omit<Product, 'id' | 'rating' | 'reviewCount' | 'popularity' | 'createdAt'> & {
        id?: string;
      }
    ) => {
      if (!isAdmin) return { ok: false, error: 'Administrator privileges required.' };
      if (!payload.name.trim() || !payload.brand.trim() || payload.price <= 0) {
        return { ok: false, error: 'Name, brand, and a positive price are required.' };
      }
      setState((prev) => {
        if (payload.id) {
          return {
            ...prev,
            products: prev.products.map((p) =>
              p.id === payload.id ? { ...p, ...payload, id: p.id } : p
            ),
          };
        }
        const created: Product = {
          ...payload,
          id: `prod-${slugify(payload.name)}-${Date.now().toString(36).slice(-4)}`,
          rating: 5.0,
          reviewCount: 0,
          popularity: 50,
          createdAt: new Date().toISOString(),
        };
        return { ...prev, products: [created, ...prev.products] };
      });
      notify(payload.id ? 'Product updated.' : 'Product created.', 'success');
      return { ok: true };
    },
    [isAdmin, notify]
  );

  const deleteProduct = useCallback(
    (productId: string) => {
      if (!isAdmin) return;
      setState((prev) => ({
        ...prev,
        products: prev.products.filter((p) => p.id !== productId),
        cart: prev.cart.filter((i) => i.productId !== productId),
        favorites: prev.favorites.filter((id) => id !== productId),
      }));
      notify('Product deleted from catalog.', 'info');
    },
    [isAdmin, notify]
  );

  const adjustStock = useCallback(
    (productId: string, nextStock: number) => {
      if (!isAdmin) return;
      const safeStock = Math.max(0, Math.floor(nextStock));
      setState((prev) => ({
        ...prev,
        products: prev.products.map((p) => (p.id === productId ? { ...p, stock: safeStock } : p)),
      }));
      notify('Inventory updated.', 'success');
    },
    [isAdmin, notify]
  );

  const saveCategory = useCallback(
    (cat: { id?: string; name: string; description: string; iconKey: string; featured: boolean }) => {
      if (!isAdmin) return { ok: false, error: 'Administrator privileges required.' };
      if (!cat.name.trim()) return { ok: false, error: 'Category name is required.' };
      const slug = slugify(cat.name);
      if (!cat.id && state.categories.some((c) => c.slug === slug)) {
        return { ok: false, error: 'A category with that name already exists.' };
      }
      setState((prev) => {
        if (cat.id) {
          return {
            ...prev,
            categories: prev.categories.map((c) =>
              c.id === cat.id
                ? { ...c, name: cat.name.trim(), description: cat.description.trim(), iconKey: cat.iconKey, featured: cat.featured }
                : c
            ),
          };
        }
        const created: Category = {
          id: `cat-${slug}-${Date.now().toString(36).slice(-3)}`,
          slug,
          name: cat.name.trim(),
          description: cat.description.trim() || 'Curated collection across LUXORA.',
          iconKey: cat.iconKey || 'package',
          featured: cat.featured,
        };
        return { ...prev, categories: [...prev.categories, created] };
      });
      notify(cat.id ? 'Category updated.' : 'Category created.', 'success');
      return { ok: true };
    },
    [isAdmin, state.categories, notify]
  );

  const deleteCategory = useCallback(
    (categoryId: string) => {
      if (!isAdmin) return { ok: false, error: 'Administrator privileges required.' };
      const target = state.categories.find((c) => c.id === categoryId);
      if (!target) return { ok: false, error: 'Category not found.' };
      const assigned = state.products.filter((p) => p.categorySlug === target.slug).length;
      if (assigned > 0) {
        return {
          ok: false,
          error: `Move or delete the ${assigned} product(s) inside "${target.name}" first.`,
        };
      }
      setState((prev) => ({
        ...prev,
        categories: prev.categories.filter((c) => c.id !== categoryId),
      }));
      notify(`Category "${target.name}" removed.`, 'info');
      return { ok: true };
    },
    [isAdmin, state.categories, state.products, notify]
  );

  const updateOrderStatus = useCallback(
    (orderId: string, status: OrderStatus) => {
      if (!isAdmin) return;
      setState((prev) => ({
        ...prev,
        orders: prev.orders.map((o) =>
          o.id === orderId
            ? {
                ...o,
                status,
                paymentStatus:
                  status === 'Delivered'
                    ? 'Paid'
                    : status === 'Cancelled'
                    ? 'Voided'
                    : 'Pending on Delivery',
                updatedAt: new Date().toISOString(),
              }
            : o
        ),
      }));
      notify(`Order status changed to ${status}.`, 'success');
    },
    [isAdmin, notify]
  );

  const savePromotion = useCallback(
    (promo: Omit<Promotion, 'id'> & { id?: string }) => {
      if (!isAdmin) return { ok: false, error: 'Administrator privileges required.' };
      const code = promo.code.trim().toUpperCase();
      if (!code || promo.value <= 0) {
        return { ok: false, error: 'Valid code and positive discount value required.' };
      }
      if (!promo.id && state.promotions.some((p) => p.code.toUpperCase() === code)) {
        return { ok: false, error: 'A promotion with this code already exists.' };
      }
      setState((prev) => {
        if (promo.id) {
          return {
            ...prev,
            promotions: prev.promotions.map((p) =>
              p.id === promo.id ? { ...promo, id: p.id, code } : p
            ),
          };
        }
        return {
          ...prev,
          promotions: [{ ...promo, id: `promo-${Date.now()}`, code }, ...prev.promotions],
        };
      });
      notify(promo.id ? 'Promotion updated.' : 'Promotion created.', 'success');
      return { ok: true };
    },
    [isAdmin, state.promotions, notify]
  );

  const togglePromotion = useCallback(
    (promoId: string) => {
      if (!isAdmin) return;
      setState((prev) => ({
        ...prev,
        promotions: prev.promotions.map((p) => (p.id === promoId ? { ...p, active: !p.active } : p)),
      }));
    },
    [isAdmin]
  );

  const deletePromotion = useCallback(
    (promoId: string) => {
      if (!isAdmin) return;
      setState((prev) => ({
        ...prev,
        promotions: prev.promotions.filter((p) => p.id !== promoId),
      }));
      notify('Promotion deleted.', 'info');
    },
    [isAdmin, notify]
  );

  const importProductsCsv = useCallback(
    (csvText: string) => {
      if (!isAdmin) return { ok: false, added: 0, errors: ['Administrator privileges required.'] };
      const { products, errors } = parseProductsCsv(csvText, state.categories);
      if (products.length > 0) {
        setState((prev) => ({
          ...prev,
          products: [...products, ...prev.products],
        }));
        notify(`Imported ${products.length} product(s) from CSV.`, 'success');
      }
      return { ok: products.length > 0, added: products.length, errors };
    },
    [isAdmin, state.categories, notify]
  );

  const saveBanner = useCallback(
    (banner: Banner) => {
      if (!isAdmin) return { ok: false, error: 'Administrator privileges required.' };
      if (!banner.headline.trim()) return { ok: false, error: 'Headline is required.' };
      setState((prev) => {
        const exists = prev.banners.some((b) => b.id === banner.id);
        return {
          ...prev,
          banners: exists
            ? prev.banners.map((b) => (b.id === banner.id ? banner : b))
            : [banner, ...prev.banners],
        };
      });
      notify('Hero banner updated.', 'success');
      return { ok: true };
    },
    [isAdmin, notify]
  );

  const deleteReview = useCallback(
    (reviewId: string) => {
      if (!isAdmin) return;
      setState((prev) => {
        const nextReviews = prev.reviews.filter((r) => r.id !== reviewId);
        return {
          ...prev,
          reviews: nextReviews,
          products: recomputeProductRatings(prev.products, nextReviews),
        };
      });
      notify('Review removed and ratings updated.', 'info');
    },
    [isAdmin, notify]
  );

  const resetCatalog = useCallback(async () => {
    if (!isAdmin) return;
    const next = await ensureSeedUsers(resetStateToDefaults(state.users));
    setState(next);
    notify('Catalog restored to default seed data.', 'info');
  }, [isAdmin, state.users, notify]);

  const value = useMemo<StoreContextValue>(
    () => ({
      state,
      route,
      currentUser,
      isAdmin,
      t,
      formatPrice,
      cartSummary,
      isCartDrawerOpen,
      isSearchOpen,
      quickViewProductId,
      isAssistantOpen,
      cartPulseKey,
      toasts,
      setCartDrawerOpen,
      setSearchOpen,
      setQuickViewProductId,
      setAssistantOpen,
      setLocale,
      setCurrency,
      addSearchHistory,
      clearSearchHistory,
      navigate,
      notify,
      dismissToast,
      addToCart,
      updateCartQty,
      removeFromCart,
      clearCart,
      toggleFavorite,
      markRecentlyViewed,
      applyPromoCode,
      removePromoCode,
      placeOrder,
      cancelOrder,
      submitReview,
      subscribeNewsletter,
      registerUser,
      loginUser,
      logoutUser,
      updateProfile,
      addSavedAddress,
      removeSavedAddress,
      changePassword,
      saveProduct,
      deleteProduct,
      adjustStock,
      importProductsCsv,
      saveCategory,
      deleteCategory,
      updateOrderStatus,
      savePromotion,
      togglePromotion,
      deletePromotion,
      saveBanner,
      deleteReview,
      resetCatalog,
    }),
    [
      state,
      route,
      currentUser,
      isAdmin,
      t,
      formatPrice,
      cartSummary,
      isCartDrawerOpen,
      isSearchOpen,
      quickViewProductId,
      isAssistantOpen,
      cartPulseKey,
      toasts,
      setLocale,
      setCurrency,
      addSearchHistory,
      clearSearchHistory,
      navigate,
      notify,
      dismissToast,
      addToCart,
      updateCartQty,
      removeFromCart,
      clearCart,
      toggleFavorite,
      markRecentlyViewed,
      applyPromoCode,
      removePromoCode,
      placeOrder,
      cancelOrder,
      submitReview,
      subscribeNewsletter,
      registerUser,
      loginUser,
      logoutUser,
      updateProfile,
      addSavedAddress,
      removeSavedAddress,
      changePassword,
      saveProduct,
      deleteProduct,
      adjustStock,
      importProductsCsv,
      saveCategory,
      deleteCategory,
      updateOrderStatus,
      savePromotion,
      togglePromotion,
      deletePromotion,
      saveBanner,
      deleteReview,
      resetCatalog,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
