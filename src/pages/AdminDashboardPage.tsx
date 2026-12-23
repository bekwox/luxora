import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpRight,
  Box,
  Download,
  FileSpreadsheet,
  FolderTree,
  Image as ImageIcon,
  LayoutDashboard,
  Lock,
  LogOut,
  Menu,
  MessageSquare,
  Package,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Settings,
  ShoppingCart,
  Star,
  Tag,
  Trash2,
  Upload,
  Users,
  X,
} from 'lucide-react';
import {
  REVENUE_SERIES_SEED,
  STUDIO_IMAGE_PRESETS,
  WEEKLY_ACTIVITY_SEED,
} from '../data/seedCatalog';
import { ArtworkVariant, Banner, Category, OrderStatus, Product, Promotion } from '../types/store';
import { useStore } from '../context/StoreContext';
import { FIRESTORE_COLLECTIONS_SCHEMA, isFirebaseConfigured } from '../services/firebaseConfig';
import {
  DEFAULT_ADMIN_EMAIL,
  DEFAULT_ADMIN_PREVIEW_PASS,
  downloadCsvTemplate,
  exportStoreSnapshot,
  getOrderStatusBadgeClasses,
} from '../services/storeEngine';
import { BrandMark } from '../components/BrandMark';
import { ProductArtwork } from '../components/ProductArtwork';
import { RevenueAreaChart, WeeklyActivityBarChart } from '../components/AdminCharts';

type AdminTab =
  | 'overview'
  | 'products'
  | 'categories'
  | 'orders'
  | 'customers'
  | 'promotions'
  | 'banners'
  | 'reviews'
  | 'settings';

const ARTWORK_OPTIONS: ArtworkVariant[] = [
  'watch',
  'headphones',
  'smartphone',
  'fragrance',
  'sneaker',
  'laptop',
  'keyboard',
  'camera',
  'speaker',
  'blazer',
  'clutch',
  'heel',
  'serum',
  'lamp',
  'vase',
  'dumbbell',
  'chess',
  'drone',
  'sunglasses',
  'bracelet',
  'scarf',
  'pen',
  'travelcase',
  'smartring',
  'chair',
  'console',
];

const ORDER_STATUSES: OrderStatus[] = [
  'Pending',
  'Confirmed',
  'Processing',
  'Shipped',
  'Delivered',
  'Cancelled',
];

interface AdminDashboardPageProps {
  initialTab?: AdminTab;
}

export const AdminDashboardPage: React.FC<AdminDashboardPageProps> = ({
  initialTab = 'overview',
}) => {
  const {
    state,
    currentUser,
    isAdmin,
    navigate,
    notify,
    loginUser,
    logoutUser,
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
    formatPrice,
  } = useStore();

  const [tab, setTab] = useState<AdminTab>(initialTab);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Admin Login Gate state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [loginError, setLoginError] = useState<string | null>(null);

  // Product search / filter / modal
  const [prodQuery, setProdQuery] = useState('');
  const [prodCatFilter, setProdCatFilter] = useState('all');
  const [editingProduct, setEditingProduct] = useState<Product | 'new' | null>(null);
  const [pForm, setPForm] = useState({
    sku: '',
    name: '',
    brand: '',
    categorySlug: 'watches',
    price: 250,
    oldPrice: '',
    shortNote: '',
    description: '',
    image: '',
    artworkKey: 'watch' as ArtworkVariant,
    variantsText: 'Standard',
    stock: 10,
    featured: false,
    trending: false,
    isNew: true,
    isBestSeller: false,
  });

  // CSV Import feedback
  const [csvReport, setCsvReport] = useState<{ added: number; errors: string[] } | null>(null);

  // Order filter & search
  const [orderStatusFilter, setOrderStatusFilter] = useState<OrderStatus | 'All'>('All');
  const [orderQuery, setOrderQuery] = useState('');

  // Banner editing state
  const activeBanner = state.banners[0] || {
    id: 'banner-hero-1',
    kicker: 'LUXORA · The World Within Your Reach',
    headline: 'Discover more.',
    headlineAccent: 'Live better.',
    subtitle: 'Everything you love, thoughtfully brought together in one destination.',
    ctaLabel: 'Explore the Store',
    active: true,
  };
  const [bForm, setBForm] = useState<Banner>(activeBanner);

  // Category form
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [catName, setCatName] = useState('');
  const [catDesc, setCatDesc] = useState('');
  const [catIcon, setCatIcon] = useState('package');
  const [catFeatured, setCatFeatured] = useState(false);
  const [catError, setCatError] = useState<string | null>(null);

  // Promotion form
  const [promoCode, setPromoCode] = useState('');
  const [promoTitle, setPromoTitle] = useState('');
  const [promoDesc, setPromoDesc] = useState('');
  const [promoType, setPromoType] = useState<'percent' | 'fixed'>('percent');
  const [promoValue, setPromoValue] = useState(10);
  const [promoMinOrder, setPromoMinOrder] = useState(0);
  const [promoExpires, setPromoExpires] = useState('2027-12-31');
  const [promoError, setPromoError] = useState<string | null>(null);

  // Live Store Analytics
  const metrics = useMemo(() => {
    const validOrders = state.orders.filter((o) => o.status !== 'Cancelled');
    const totalRevenue = validOrders.reduce((sum, o) => sum + o.total, 0);
    const lowStockCount = state.products.filter((p) => p.stock > 0 && p.stock <= 5).length;
    const outOfStockCount = state.products.filter((p) => p.stock === 0).length;
    const customerUsers = state.users.filter((u) => u.role === 'customer');
    return {
      totalRevenue,
      totalOrders: state.orders.length,
      totalProducts: state.products.length,
      totalCustomers: customerUsers.length,
      lowStockCount,
      outOfStockCount,
    };
  }, [state.orders, state.products, state.users]);

  const topCategories = useMemo(() => {
    const counts = state.categories.map((cat) => ({
      name: cat.name,
      count: state.products.filter((p) => p.categorySlug === cat.slug).length,
    }));
    const max = Math.max(...counts.map((c) => c.count), 1);
    return counts
      .sort((a, b) => b.count - a.count)
      .slice(0, 5)
      .map((c) => ({ ...c, pct: Math.round((c.count / max) * 100) }));
  }, [state.categories, state.products]);

  const filteredProducts = useMemo(() => {
    const q = prodQuery.trim().toLowerCase();
    return state.products.filter((p) => {
      if (prodCatFilter !== 'all' && p.categorySlug !== prodCatFilter) return false;
      if (q && !p.name.toLowerCase().includes(q) && !p.brand.toLowerCase().includes(q) && !p.sku.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [state.products, prodQuery, prodCatFilter]);

  const filteredOrders = useMemo(() => {
    const q = orderQuery.trim().toLowerCase();
    return state.orders.filter((o) => {
      if (orderStatusFilter !== 'All' && o.status !== orderStatusFilter) return false;
      if (
        q &&
        !o.orderNumber.toLowerCase().includes(q) &&
        !o.shipping.fullName.toLowerCase().includes(q) &&
        !o.shipping.city.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [state.orders, orderStatusFilter, orderQuery]);

  const openNewProductModal = () => {
    setEditingProduct('new');
    setPForm({
      sku: `LX-${Math.floor(1000 + Math.random() * 8999)}`,
      name: '',
      brand: '',
      categorySlug: state.categories[0]?.slug || 'watches',
      price: 290,
      oldPrice: '',
      shortNote: '',
      description: '',
      image: '',
      artworkKey: 'watch',
      variantsText: 'Obsidian, Champagne Gold',
      stock: 10,
      featured: false,
      trending: false,
      isNew: true,
      isBestSeller: false,
    });
  };

  const openEditProductModal = (product: Product) => {
    setEditingProduct(product);
    setPForm({
      sku: product.sku,
      name: product.name,
      brand: product.brand,
      categorySlug: product.categorySlug,
      price: product.price,
      oldPrice: product.oldPrice ? String(product.oldPrice) : '',
      shortNote: product.shortNote,
      description: product.description,
      image: product.image || '',
      artworkKey: product.artworkKey,
      variantsText: product.variants.join(', '),
      stock: product.stock,
      featured: Boolean(product.featured),
      trending: Boolean(product.trending),
      isNew: Boolean(product.isNew),
      isBestSeller: Boolean(product.isBestSeller),
    });
  };

  const handleCsvUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const result = importProductsCsv(reader.result);
        setCsvReport({ added: result.added, errors: result.errors });
      }
    };
    reader.readAsText(file);
    event.target.value = '';
  };

  const handleImageFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 1_500_000) {
      notify('Please select an image under 1.5 MB for local browser storage.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPForm((prev) => ({ ...prev, image: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleProductSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const res = saveProduct({
      id: editingProduct && editingProduct !== 'new' ? editingProduct.id : undefined,
      sku: pForm.sku.trim() || `LX-${Date.now().toString().slice(-4)}`,
      name: pForm.name.trim(),
      brand: pForm.brand.trim(),
      categorySlug: pForm.categorySlug,
      price: Number(pForm.price),
      oldPrice: pForm.oldPrice ? Number(pForm.oldPrice) : undefined,
      shortNote: pForm.shortNote.trim() || pForm.description.slice(0, 72),
      description: pForm.description.trim() || 'Crafted for modern luxury living.',
      image: pForm.image.trim() || undefined,
      artworkKey: pForm.artworkKey,
      variants: pForm.variantsText
        .split(',')
        .map((v) => v.trim())
        .filter(Boolean),
      stock: Math.max(0, Math.floor(Number(pForm.stock))),
      featured: pForm.featured,
      trending: pForm.trending,
      isNew: pForm.isNew,
      isBestSeller: pForm.isBestSeller,
      specs:
        editingProduct && editingProduct !== 'new'
          ? editingProduct.specs
          : [{ label: 'Origin', value: 'LUXORA Curated Edition' }],
    });
    if (res.ok) setEditingProduct(null);
  };

  const handleCategorySubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const res = saveCategory({
      id: editingCategory?.id,
      name: catName,
      description: catDesc,
      iconKey: catIcon,
      featured: catFeatured,
    });
    if (!res.ok) {
      setCatError(res.error || 'Could not save category.');
      return;
    }
    setCatError(null);
    setEditingCategory(null);
    setCatName('');
    setCatDesc('');
    setCatIcon('package');
    setCatFeatured(false);
  };

  const handlePromoSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const payload: Omit<Promotion, 'id'> = {
      code: promoCode,
      title: promoTitle.trim() || 'Seasonal Offer',
      description: promoDesc.trim() || 'Exclusive savings across LUXORA.',
      type: promoType,
      value: Number(promoValue),
      minOrder: Math.max(0, Number(promoMinOrder)),
      active: true,
      expiresAt: promoExpires,
    };
    const res = savePromotion(payload);
    if (!res.ok) {
      setPromoError(res.error || 'Could not create promotion.');
      return;
    }
    setPromoError(null);
    setPromoCode('');
    setPromoTitle('');
    setPromoDesc('');
    setPromoValue(10);
    setPromoMinOrder(0);
  };

  const handleAdminLogin = async (event: React.FormEvent) => {
    event.preventDefault();
    setLoginError(null);
    const res = await loginUser(loginEmail, loginPass);
    if (!res.ok) {
      setLoginError(res.error || 'Invalid credentials.');
      return;
    }
    if (res.user?.role !== 'admin') {
      setLoginError('This account does not have administrator privileges.');
    }
  };

  // PROTECTED ADMIN ACCESS GATE
  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#090909] flex items-center justify-center p-4">
        <div className="w-full max-w-[460px] p-8 rounded-[8px] bg-[#141414] border border-white/[0.08] space-y-6">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-full bg-[#d4af37]/12 border border-[#d4af37]/35 flex items-center justify-center mx-auto mb-3">
              <Lock className="w-5 h-5 text-[#d4af37]" />
            </div>
            <h1 className="font-display text-[34px] font-semibold text-[#f5f2ea] leading-tight">
              Admin Console
            </h1>
            <p className="text-[13px] text-[#9e998e]">
              Restricted to authorized LUXORA administrators.
            </p>
          </div>

          <form onSubmit={handleAdminLogin} className="space-y-4">
            <div>
              <label className="block text-[12px] text-[#9e998e] mb-1.5">Administrator Email</label>
              <input
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                placeholder={DEFAULT_ADMIN_EMAIL}
                className="w-full h-11 px-3.5 rounded-[4px] bg-[#0e0e0e] border border-white/10 focus:border-[#d4af37]/60 text-[13px] text-[#f5f2ea] outline-none"
              />
            </div>
            <div>
              <label className="block text-[12px] text-[#9e998e] mb-1.5">Password</label>
              <input
                type="password"
                required
                value={loginPass}
                onChange={(e) => setLoginPass(e.target.value)}
                placeholder="Enter administrator password"
                className="w-full h-11 px-3.5 rounded-[4px] bg-[#0e0e0e] border border-white/10 focus:border-[#d4af37]/60 text-[13px] text-[#f5f2ea] outline-none"
              />
            </div>

            {loginError && (
              <p className="text-[12px] text-rose-400 bg-rose-500/10 border border-rose-500/25 px-3 py-2 rounded-[4px]">
                {loginError}
              </p>
            )}

            <button
              type="submit"
              className="w-full h-11 rounded-[4px] gold-gradient-bg text-[#090909] text-[12px] font-semibold tracking-[0.12em] uppercase hover:brightness-105 cursor-pointer"
            >
              Verify & Enter Console
            </button>
          </form>

          {/* Local Preview Configuration Note */}
          <div className="p-4 rounded-[5px] bg-[#0d0d0d] border border-[#d4af37]/20 text-[12px] text-[#9e998e] space-y-1">
            <p className="text-[#d4af37] font-medium">Local Store Administrator Access</p>
            <p>
              Email: <span className="font-mono text-[#f5f2ea]">{DEFAULT_ADMIN_EMAIL}</span>
            </p>
            <p>
              Password: <span className="font-mono text-[#f5f2ea]">{DEFAULT_ADMIN_PREVIEW_PASS}</span>
            </p>
            <p className="text-[11px] text-[#78746c] pt-1">
              In production with Firebase connected, admin privileges are enforced exclusively via server-side Firestore security rules.
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate({ page: 'home' })}
            className="w-full inline-flex items-center justify-center gap-2 text-[13px] text-[#a39e93] hover:text-[#f5f2ea] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Return to Storefront
          </button>
        </div>
      </div>
    );
  }

  const navItems: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'products', label: 'Products', icon: Package },
    { id: 'categories', label: 'Categories', icon: FolderTree },
    { id: 'orders', label: 'Orders', icon: ShoppingCart },
    { id: 'customers', label: 'Customers', icon: Users },
    { id: 'promotions', label: 'Promotions', icon: Tag },
    { id: 'banners', label: 'Banners', icon: ImageIcon },
    { id: 'reviews', label: 'Reviews', icon: MessageSquare },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const sidebarBody = (
    <div className="flex flex-col h-full p-5">
      <div className="pb-6 mb-5 border-b border-white/[0.06] flex items-center justify-between">
        <BrandMark onClick={() => navigate({ page: 'home' })} />
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden text-[#9e998e] hover:text-[#f5f2ea] cursor-pointer"
          aria-label="Close sidebar"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="space-y-1 flex-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setTab(item.id);
                setSidebarOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-[6px] text-[13px] transition-colors cursor-pointer ${
                active
                  ? 'bg-[#d4af37]/14 text-[#d4af37] font-medium border border-[#d4af37]/25'
                  : 'text-[#a39e93] border border-transparent hover:bg-white/[0.04] hover:text-[#f5f2ea]'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="pt-5 border-t border-white/[0.06] space-y-2">
        <button
          type="button"
          onClick={() => navigate({ page: 'home' })}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-[6px] text-[13px] text-[#c9c4b8] hover:bg-white/[0.04] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Storefront
        </button>
        <button
          type="button"
          onClick={() => {
            logoutUser();
            navigate({ page: 'home' });
          }}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-[6px] text-[13px] text-[#9e998e] hover:text-rose-400 hover:bg-rose-500/[0.06] cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#090909] text-[#f5f2ea] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-[250px] shrink-0 bg-[#0e0e0e] border-r border-white/[0.07] sticky top-0 h-screen">
        {sidebarBody}
      </aside>

      {/* Mobile Drawer Sidebar */}
      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="absolute inset-0 bg-black/75" onClick={() => setSidebarOpen(false)} />
          <aside className="relative w-[260px] h-full bg-[#0e0e0e] border-r border-white/[0.08]">
            {sidebarBody}
          </aside>
        </div>
      )}

      {/* Main Content Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 h-[68px] px-4 sm:px-8 bg-[#090909]/92 backdrop-blur-md border-b border-white/[0.07] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
              className="lg:hidden w-10 h-10 rounded-[5px] bg-[#141414] border border-white/10 flex items-center justify-center text-[#f5f2ea] cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="text-[18px] font-semibold text-[#f5f2ea] leading-tight capitalize truncate">
                {tab === 'overview' ? 'Dashboard Overview' : tab}
              </h1>
              <p className="text-[12px] text-[#8d887e] hidden sm:block">
                Signed in as {currentUser?.fullName}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={openNewProductModal}
              className="inline-flex items-center gap-1.5 h-9 px-4 rounded-[4px] gold-gradient-bg text-[#090909] text-[12px] font-semibold hover:brightness-105 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Product
            </button>
          </div>
        </header>

        <main className="p-4 sm:p-8 max-w-[1400px] w-full space-y-8">
          {/* 1. OVERVIEW */}
          {tab === 'overview' && (
            <>
              {/* 4 KPI Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                {[
                  {
                    label: 'Total Revenue',
                    value: formatPrice(metrics.totalRevenue),
                    note: 'Active & delivered orders',
                    icon: ArrowUpRight,
                  },
                  {
                    label: 'Total Orders',
                    value: String(metrics.totalOrders),
                    note: `${state.orders.filter((o) => o.status === 'Confirmed' || o.status === 'Pending').length} awaiting dispatch`,
                    icon: ShoppingCart,
                  },
                  {
                    label: 'Active Products',
                    value: String(metrics.totalProducts),
                    note: `${metrics.lowStockCount} low stock · ${metrics.outOfStockCount} out`,
                    icon: Box,
                  },
                  {
                    label: 'Customers',
                    value: String(metrics.totalCustomers),
                    note: `${state.subscribers.length} newsletter subscribers`,
                    icon: Users,
                  },
                ].map((kpi) => {
                  const Icon = kpi.icon;
                  return (
                    <div
                      key={kpi.label}
                      className="p-5 rounded-[8px] bg-[#141414] border border-white/[0.07] space-y-3"
                    >
                      <div className="flex items-center justify-between text-[#9e998e] text-[13px]">
                        <span>{kpi.label}</span>
                        <Icon className="w-4 h-4 text-[#d4af37]" />
                      </div>
                      <p className="text-[28px] font-semibold text-[#f5f2ea] tabular-nums leading-none">
                        {kpi.value}
                      </p>
                      <p className="text-[12px] text-[#8d887e] tabular-nums">{kpi.note}</p>
                    </div>
                  );
                })}
              </div>

              {/* Charts Row */}
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                <div className="xl:col-span-7 p-6 rounded-[8px] bg-[#141414] border border-white/[0.07]">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h2 className="text-[16px] font-semibold text-[#f5f2ea]">Revenue Trajectory</h2>
                      <p className="text-[12px] text-[#8d887e]">6-month current vs prior period</p>
                    </div>
                    <div className="flex items-center gap-3 text-[11px] text-[#9e998e]">
                      <span>● Current</span>
                      <span className="text-[#a3be73]">● Prior</span>
                    </div>
                  </div>
                  <RevenueAreaChart data={REVENUE_SERIES_SEED} />
                </div>

                <div className="xl:col-span-5 p-6 rounded-[8px] bg-[#141414] border border-white/[0.07]">
                  <div className="mb-2">
                    <h2 className="text-[16px] font-semibold text-[#f5f2ea]">Weekly Orders</h2>
                    <p className="text-[12px] text-[#8d887e]">This week vs prior week</p>
                  </div>
                  <WeeklyActivityBarChart data={WEEKLY_ACTIVITY_SEED} />
                </div>
              </div>

              {/* Top Products & Categories */}
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                <div className="xl:col-span-8 p-6 rounded-[8px] bg-[#141414] border border-white/[0.07] overflow-x-auto">
                  <div className="flex items-center justify-between mb-5">
                    <h2 className="text-[16px] font-semibold text-[#f5f2ea]">Top Performing Products</h2>
                    <button
                      type="button"
                      onClick={() => setTab('products')}
                      className="text-[12px] text-[#d4af37] hover:text-[#f3dc8a] cursor-pointer"
                    >
                      Manage all
                    </button>
                  </div>
                  <table className="w-full text-left text-[13px] min-w-[520px]">
                    <thead>
                      <tr className="text-[#8d887e] border-b border-white/[0.06]">
                        <th className="pb-3 font-medium">Product</th>
                        <th className="pb-3 font-medium">SKU</th>
                        <th className="pb-3 font-medium text-right">Price</th>
                        <th className="pb-3 font-medium text-right">Stock</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.05]">
                      {[...state.products]
                        .sort((a, b) => b.popularity - a.popularity)
                        .slice(0, 5)
                        .map((product) => (
                          <tr key={product.id} className="hover:bg-white/[0.02]">
                            <td className="py-3 pr-4">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-[4px] overflow-hidden shrink-0">
                                  <ProductArtwork
                                    image={product.image}
                                    artworkKey={product.artworkKey}
                                    alt={product.name}
                                  />
                                </div>
                                <div>
                                  <p className="font-medium text-[#f5f2ea]">{product.name}</p>
                                  <p className="text-[11px] text-[#8d887e]">{product.brand}</p>
                                </div>
                              </div>
                            </td>
                            <td className="py-3 text-[#9e998e] font-mono text-[12px]">{product.sku}</td>
                            <td className="py-3 text-right font-mono tabular-nums text-[#f5f2ea]">
                              {formatPrice(product.price)}
                            </td>
                            <td
                              className={`py-3 text-right tabular-nums font-medium ${
                                product.stock === 0
                                  ? 'text-rose-400'
                                  : product.stock <= 5
                                  ? 'text-amber-300'
                                  : 'text-emerald-400'
                              }`}
                            >
                              {product.stock}
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>

                <div className="xl:col-span-4 p-6 rounded-[8px] bg-[#141414] border border-white/[0.07] space-y-5">
                  <h2 className="text-[16px] font-semibold text-[#f5f2ea]">Catalog Share</h2>
                  <div className="space-y-4">
                    {topCategories.map((cat) => (
                      <div key={cat.name} className="space-y-1.5">
                        <div className="flex justify-between text-[13px]">
                          <span className="text-[#c9c4b8]">{cat.name}</span>
                          <span className="text-[#8d887e] tabular-nums">{cat.count} items</span>
                        </div>
                        <div className="h-1.5 w-full bg-white/[0.07] rounded-full overflow-hidden">
                          <div
                            className="h-full gold-gradient-bg rounded-full"
                            style={{ width: `${cat.pct}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}

          {/* 2. PRODUCTS & INVENTORY */}
          {tab === 'products' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-[#8d887e] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={prodQuery}
                    onChange={(e) => setProdQuery(e.target.value)}
                    placeholder="Search by product name, brand, or SKU..."
                    className="w-full h-11 pl-10 pr-4 rounded-[5px] bg-[#141414] border border-white/10 focus:border-[#d4af37]/60 text-[13px] text-[#f5f2ea] outline-none"
                  />
                </div>
                <select
                  value={prodCatFilter}
                  onChange={(e) => setProdCatFilter(e.target.value)}
                  className="h-11 px-3.5 rounded-[5px] bg-[#141414] border border-white/10 text-[13px] text-[#f5f2ea] outline-none"
                >
                  <option value="all">All Categories</option>
                  {state.categories.map((c) => (
                    <option key={c.id} value={c.slug}>
                      {c.name}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={downloadCsvTemplate}
                  className="inline-flex items-center justify-center gap-2 h-11 px-4 rounded-[5px] bg-[#141414] border border-white/10 text-[12px] text-[#c9c4b8] hover:border-[#d4af37]/50 cursor-pointer whitespace-nowrap"
                >
                  <Download className="w-4 h-4" />
                  CSV Template
                </button>
                <label className="inline-flex items-center justify-center gap-2 h-11 px-4 rounded-[5px] border border-[#d4af37]/45 text-[#d4af37] text-[12px] font-medium hover:bg-[#d4af37]/10 cursor-pointer whitespace-nowrap">
                  <FileSpreadsheet className="w-4 h-4" />
                  Import CSV
                  <input type="file" accept=".csv,text/csv" onChange={handleCsvUpload} className="hidden" />
                </label>
              </div>

              {csvReport && (
                <div className="p-4 rounded-[6px] bg-[#141414] border border-[#d4af37]/25 text-[12px] space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[#f3d98b] font-medium">
                      CSV Import complete: {csvReport.added} product(s) added.
                    </span>
                    <button
                      type="button"
                      onClick={() => setCsvReport(null)}
                      className="text-[#8d887e] hover:text-[#f5f2ea] cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  {csvReport.errors.length > 0 && (
                    <ul className="text-rose-300 list-disc pl-4 space-y-0.5">
                      {csvReport.errors.map((err) => (
                        <li key={err}>{err}</li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              <div className="rounded-[8px] bg-[#141414] border border-white/[0.07] overflow-x-auto">
                <table className="w-full text-left text-[13px] min-w-[760px]">
                  <thead>
                    <tr className="text-[#8d887e] border-b border-white/[0.07]">
                      <th className="py-3.5 px-5 font-medium">Product</th>
                      <th className="py-3.5 px-4 font-medium">Category</th>
                      <th className="py-3.5 px-4 font-medium text-right">Price</th>
                      <th className="py-3.5 px-4 font-medium text-center">Inventory</th>
                      <th className="py-3.5 px-5 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.05]">
                    {filteredProducts.map((product) => {
                      const cat = state.categories.find((c) => c.slug === product.categorySlug);
                      return (
                        <tr key={product.id} className="hover:bg-white/[0.02]">
                          <td className="py-3.5 px-5">
                            <div className="flex items-center gap-3">
                              <div className="w-11 h-11 rounded-[4px] overflow-hidden shrink-0">
                                <ProductArtwork
                                  image={product.image}
                                  artworkKey={product.artworkKey}
                                  alt={product.name}
                                />
                              </div>
                              <div>
                                <p className="font-medium text-[#f5f2ea]">{product.name}</p>
                                <p className="text-[11px] text-[#8d887e]">
                                  {product.brand} · {product.sku}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="py-3.5 px-4 text-[#a39e93]">{cat?.name || product.categorySlug}</td>
                          <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#f5f2ea]">
                            {formatPrice(product.price)}
                            {product.oldPrice && (
                              <span className="block text-[11px] text-[#78746c] line-through">
                                {formatPrice(product.oldPrice)}
                              </span>
                            )}
                          </td>
                          <td className="py-3.5 px-4 text-center">
                            <input
                              type="number"
                              min={0}
                              value={product.stock}
                              onChange={(e) => adjustStock(product.id, Number(e.target.value))}
                              aria-label={`Stock for ${product.name}`}
                              className={`w-16 h-8 text-center rounded-[4px] bg-[#0e0e0e] border border-white/10 tabular-nums text-[12px] outline-none focus:border-[#d4af37] ${
                                product.stock === 0
                                  ? 'text-rose-400'
                                  : product.stock <= 5
                                  ? 'text-amber-300'
                                  : 'text-emerald-400'
                              }`}
                            />
                          </td>
                          <td className="py-3.5 px-5 text-right">
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => openEditProductModal(product)}
                                aria-label={`Edit ${product.name}`}
                                className="p-2 rounded-[4px] text-[#c9c4b8] hover:text-[#d4af37] hover:bg-white/[0.05] cursor-pointer"
                              >
                                <Pencil className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => deleteProduct(product.id)}
                                aria-label={`Delete ${product.name}`}
                                className="p-2 rounded-[4px] text-[#9e998e] hover:text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 3. CATEGORIES */}
          {tab === 'categories' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7 rounded-[8px] bg-[#141414] border border-white/[0.07] divide-y divide-white/[0.06]">
                {state.categories.map((cat) => {
                  const count = state.products.filter((p) => p.categorySlug === cat.slug).length;
                  return (
                    <div key={cat.id} className="p-4 sm:p-5 flex items-center justify-between gap-4">
                      <div>
                        <h3 className="text-[14px] font-semibold text-[#f5f2ea]">{cat.name}</h3>
                        <p className="text-[12px] text-[#8d887e] mt-0.5">
                          /{cat.slug} · {count} {count === 1 ? 'product' : 'products'}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingCategory(cat);
                            setCatName(cat.name);
                            setCatDesc(cat.description);
                            setCatIcon(cat.iconKey);
                            setCatFeatured(cat.featured);
                            setCatError(null);
                          }}
                          className="p-2 text-[#c9c4b8] hover:text-[#d4af37] cursor-pointer"
                          aria-label={`Edit ${cat.name}`}
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const res = deleteCategory(cat.id);
                            if (!res.ok) setCatError(res.error || 'Cannot delete category.');
                            else setCatError(null);
                          }}
                          className="p-2 text-[#9e998e] hover:text-rose-400 cursor-pointer"
                          aria-label={`Delete ${cat.name}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <form
                onSubmit={handleCategorySubmit}
                className="lg:col-span-5 p-6 rounded-[8px] bg-[#141414] border border-white/[0.07] space-y-4"
              >
                <h2 className="text-[18px] font-semibold text-[#f5f2ea]">
                  {editingCategory ? `Edit ${editingCategory.name}` : 'Add Category'}
                </h2>
                <div>
                  <label className="block text-[12px] text-[#9e998e] mb-1.5">Name</label>
                  <input
                    type="text"
                    required
                    value={catName}
                    onChange={(e) => setCatName(e.target.value)}
                    placeholder="e.g., Travel Luggage"
                    className="w-full h-10 px-3 rounded-[4px] bg-[#0e0e0e] border border-white/10 text-[13px] text-[#f5f2ea] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[12px] text-[#9e998e] mb-1.5">Description</label>
                  <textarea
                    rows={3}
                    value={catDesc}
                    onChange={(e) => setCatDesc(e.target.value)}
                    className="w-full p-3 rounded-[4px] bg-[#0e0e0e] border border-white/10 text-[13px] text-[#f5f2ea] outline-none resize-none"
                  />
                </div>
                <div>
                  <label className="block text-[12px] text-[#9e998e] mb-1.5">Icon</label>
                  <select
                    value={catIcon}
                    onChange={(e) => setCatIcon(e.target.value)}
                    className="w-full h-10 px-3 rounded-[4px] bg-[#0e0e0e] border border-white/10 text-[13px] text-[#f5f2ea]"
                  >
                    {['headphones', 'smartphone', 'laptop', 'shirt', 'footprints', 'watch', 'sparkles', 'lamp', 'dumbbell', 'gamepad', 'gem', 'package'].map((icon) => (
                      <option key={icon} value={icon}>
                        {icon}
                      </option>
                    ))}
                  </select>
                </div>
                {catError && <p className="text-[12px] text-rose-400">{catError}</p>}
                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="flex-1 h-10 rounded-[4px] gold-gradient-bg text-[#090909] text-[12px] font-semibold uppercase tracking-[0.08em] cursor-pointer"
                  >
                    {editingCategory ? 'Update' : 'Create Category'}
                  </button>
                  {editingCategory && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCategory(null);
                        setCatName('');
                        setCatDesc('');
                      }}
                      className="px-4 h-10 rounded-[4px] border border-white/15 text-[12px] text-[#c9c4b8] cursor-pointer"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            </div>
          )}

          {/* 4. ORDERS */}
          {tab === 'orders' && (
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
                <div className="flex flex-wrap gap-1.5">
                  {(['All', ...ORDER_STATUSES] as const).map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setOrderStatusFilter(status)}
                      className={`px-3.5 py-1.5 rounded-[4px] text-[12px] cursor-pointer border transition-colors ${
                        orderStatusFilter === status
                          ? 'bg-[#d4af37] text-[#090909] border-[#d4af37] font-semibold'
                          : 'bg-[#141414] text-[#a39e93] border-white/[0.08] hover:text-[#f5f2ea]'
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>
                <div className="relative w-full sm:w-[240px]">
                  <Search className="w-4 h-4 text-[#8d887e] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={orderQuery}
                    onChange={(e) => setOrderQuery(e.target.value)}
                    placeholder="Search order #, client, city..."
                    className="w-full h-9 pl-9 pr-3 rounded-[4px] bg-[#141414] border border-white/10 text-[12px] text-[#f5f2ea] outline-none"
                  />
                </div>
              </div>

              <div className="rounded-[8px] bg-[#141414] border border-white/[0.07] overflow-x-auto">
                <table className="w-full text-left text-[13px] min-w-[820px]">
                  <thead>
                    <tr className="text-[#8d887e] border-b border-white/[0.07]">
                      <th className="py-3.5 px-5 font-medium">Order</th>
                      <th className="py-3.5 px-4 font-medium">Customer</th>
                      <th className="py-3.5 px-4 font-medium">Items</th>
                      <th className="py-3.5 px-4 font-medium text-right">Total</th>
                      <th className="py-3.5 px-5 font-medium text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.05]">
                    {filteredOrders.map((order) => (
                      <tr key={order.id} className="hover:bg-white/[0.02]">
                        <td className="py-4 px-5">
                          <span className="font-mono text-[#d4af37]">{order.orderNumber}</span>
                          <span className="block text-[11px] text-[#78746c] mt-0.5">
                            {new Date(order.createdAt).toLocaleDateString()}
                          </span>
                        </td>
                        <td className="py-4 px-4">
                          <p className="text-[#f5f2ea] font-medium">{order.shipping.fullName}</p>
                          <p className="text-[11px] text-[#8d887e]">
                            {order.shipping.city} · {order.shipping.phone}
                          </p>
                        </td>
                        <td className="py-4 px-4 text-[#a39e93] max-w-[240px] truncate">
                          {order.items.map((i) => `${i.quantity}× ${i.name}`).join(', ')}
                        </td>
                        <td className="py-4 px-4 text-right font-mono tabular-nums font-medium text-[#f5f2ea]">
                          {formatPrice(order.total)}
                        </td>
                        <td className="py-4 px-5 text-right">
                          <select
                            value={order.status}
                            onChange={(e) => updateOrderStatus(order.id, e.target.value as OrderStatus)}
                            className={`h-8 px-2.5 rounded-[4px] bg-[#0e0e0e] border border-white/12 text-[12px] outline-none cursor-pointer ${getOrderStatusBadgeClasses(order.status)}`}
                          >
                            {ORDER_STATUSES.map((s) => (
                              <option key={s} value={s} className="text-[#f5f2ea] bg-[#141414]">
                                {s}
                              </option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 5. CUSTOMERS */}
          {tab === 'customers' && (
            <div className="rounded-[8px] bg-[#141414] border border-white/[0.07] overflow-x-auto">
              <table className="w-full text-left text-[13px] min-w-[680px]">
                <thead>
                  <tr className="text-[#8d887e] border-b border-white/[0.07]">
                    <th className="py-3.5 px-5 font-medium">Customer</th>
                    <th className="py-3.5 px-4 font-medium">City</th>
                    <th className="py-3.5 px-4 font-medium">Role</th>
                    <th className="py-3.5 px-4 font-medium text-right">Orders</th>
                    <th className="py-3.5 px-5 font-medium text-right">Lifetime Spend</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.05]">
                  {state.users.map((u) => {
                    const userOrders = state.orders.filter(
                      (o) =>
                        o.userId === u.id ||
                        o.customerEmail.toLowerCase() === u.email.toLowerCase()
                    );
                    const spend = userOrders
                      .filter((o) => o.status !== 'Cancelled')
                      .reduce((sum, o) => sum + o.total, 0);
                    return (
                      <tr key={u.id} className="hover:bg-white/[0.02]">
                        <td className="py-3.5 px-5">
                          <p className="font-medium text-[#f5f2ea]">{u.fullName}</p>
                          <p className="text-[11px] text-[#8d887e]">{u.email}</p>
                        </td>
                        <td className="py-3.5 px-4 text-[#a39e93]">{u.city || '—'}</td>
                        <td className="py-3.5 px-4">
                          <span className={u.role === 'admin' ? 'text-[#d4af37]' : 'text-[#a39e93]'}>
                            {u.role}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right tabular-nums text-[#f5f2ea]">
                          {userOrders.length}
                        </td>
                        <td className="py-3.5 px-5 text-right font-mono tabular-nums text-[#d4af37] font-medium">
                          {formatPrice(spend)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* 6. PROMOTIONS */}
          {tab === 'promotions' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7 space-y-3">
                {state.promotions.map((promo) => (
                  <div
                    key={promo.id}
                    className="p-5 rounded-[8px] bg-[#141414] border border-white/[0.07] flex flex-wrap items-center justify-between gap-4"
                  >
                    <div>
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-[14px] text-[#d4af37] font-medium">
                          {promo.code}
                        </span>
                        <span className={`text-[11px] ${promo.active ? 'text-emerald-400' : 'text-[#78746c]'}`}>
                          {promo.active ? 'Active' : 'Paused'}
                        </span>
                      </div>
                      <p className="text-[13px] text-[#f5f2ea] mt-1">{promo.title}</p>
                      <p className="text-[12px] text-[#8d887e]">
                        {promo.type === 'percent' ? `${promo.value}% off` : `${formatPrice(promo.value)} off`} · Min{' '}
                        {formatPrice(promo.minOrder)} · Exp {promo.expiresAt}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => togglePromotion(promo.id)}
                        className="px-3 py-1.5 rounded-[4px] border border-white/12 text-[12px] text-[#c9c4b8] hover:border-[#d4af37]/50 cursor-pointer"
                      >
                        {promo.active ? 'Pause' : 'Activate'}
                      </button>
                      <button
                        type="button"
                        onClick={() => deletePromotion(promo.id)}
                        aria-label={`Delete ${promo.code}`}
                        className="p-2 text-[#8d887e] hover:text-rose-400 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <form
                onSubmit={handlePromoSubmit}
                className="lg:col-span-5 p-6 rounded-[8px] bg-[#141414] border border-white/[0.07] space-y-4"
              >
                <h2 className="text-[18px] font-semibold text-[#f5f2ea]">Create Promotion</h2>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[12px] text-[#9e998e] mb-1">Code</label>
                    <input
                      type="text"
                      required
                      value={promoCode}
                      onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                      placeholder="WINTER20"
                      className="w-full h-10 px-3 rounded-[4px] bg-[#0e0e0e] border border-white/10 font-mono text-[13px] text-[#f5f2ea] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] text-[#9e998e] mb-1">Type</label>
                    <select
                      value={promoType}
                      onChange={(e) => setPromoType(e.target.value as 'percent' | 'fixed')}
                      className="w-full h-10 px-3 rounded-[4px] bg-[#0e0e0e] border border-white/10 text-[13px] text-[#f5f2ea]"
                    >
                      <option value="percent">Percentage (%)</option>
                      <option value="fixed">Fixed ($)</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-[12px] text-[#9e998e] mb-1">Campaign Title</label>
                  <input
                    type="text"
                    required
                    value={promoTitle}
                    onChange={(e) => setPromoTitle(e.target.value)}
                    placeholder="Private Winter Event"
                    className="w-full h-10 px-3 rounded-[4px] bg-[#0e0e0e] border border-white/10 text-[13px] text-[#f5f2ea] outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[12px] text-[#9e998e] mb-1">Discount Value</label>
                    <input
                      type="number"
                      min={1}
                      required
                      value={promoValue}
                      onChange={(e) => setPromoValue(Number(e.target.value))}
                      className="w-full h-10 px-3 rounded-[4px] bg-[#0e0e0e] border border-white/10 text-[13px] text-[#f5f2ea] tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] text-[#9e998e] mb-1">Min Order ($)</label>
                    <input
                      type="number"
                      min={0}
                      value={promoMinOrder}
                      onChange={(e) => setPromoMinOrder(Number(e.target.value))}
                      className="w-full h-10 px-3 rounded-[4px] bg-[#0e0e0e] border border-white/10 text-[13px] text-[#f5f2ea] tabular-nums"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[12px] text-[#9e998e] mb-1">Expiration Date</label>
                  <input
                    type="date"
                    value={promoExpires}
                    onChange={(e) => setPromoExpires(e.target.value)}
                    className="w-full h-10 px-3 rounded-[4px] bg-[#0e0e0e] border border-white/10 text-[13px] text-[#f5f2ea]"
                  />
                </div>
                {promoError && <p className="text-[12px] text-rose-400">{promoError}</p>}
                <button
                  type="submit"
                  className="w-full h-10 rounded-[4px] gold-gradient-bg text-[#090909] text-[12px] font-semibold uppercase tracking-[0.08em] cursor-pointer"
                >
                  Save Promotion
                </button>
              </form>
            </div>
          )}

          {/* 6b. HERO BANNERS MANAGEMENT */}
          {tab === 'banners' && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                saveBanner(bForm);
              }}
              className="max-w-[720px] p-6 sm:p-8 rounded-[8px] bg-[#141414] border border-white/[0.07] space-y-5"
            >
              <div>
                <h2 className="text-[18px] font-semibold text-[#f5f2ea]">Homepage Hero Banner</h2>
                <p className="text-[12px] text-[#8d887e] mt-1">
                  Changes update the storefront hero immediately.
                </p>
              </div>
              <div>
                <label className="block text-[12px] text-[#9e998e] mb-1.5">Eyebrow / Kicker</label>
                <input
                  type="text"
                  value={bForm.kicker}
                  onChange={(e) => setBForm((p) => ({ ...p, kicker: e.target.value }))}
                  className="w-full h-10 px-3 rounded-[4px] bg-[#0e0e0e] border border-white/10 text-[13px] text-[#f5f2ea] outline-none"
                />
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[12px] text-[#9e998e] mb-1.5">Primary Headline</label>
                  <input
                    type="text"
                    required
                    value={bForm.headline}
                    onChange={(e) => setBForm((p) => ({ ...p, headline: e.target.value }))}
                    className="w-full h-10 px-3 rounded-[4px] bg-[#0e0e0e] border border-white/10 text-[13px] text-[#f5f2ea] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[12px] text-[#9e998e] mb-1.5">Italic Gold Accent</label>
                  <input
                    type="text"
                    value={bForm.headlineAccent}
                    onChange={(e) => setBForm((p) => ({ ...p, headlineAccent: e.target.value }))}
                    className="w-full h-10 px-3 rounded-[4px] bg-[#0e0e0e] border border-white/10 text-[13px] text-[#f3d98b] outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[12px] text-[#9e998e] mb-1.5">Subtitle</label>
                <textarea
                  rows={2}
                  value={bForm.subtitle}
                  onChange={(e) => setBForm((p) => ({ ...p, subtitle: e.target.value }))}
                  className="w-full p-3 rounded-[4px] bg-[#0e0e0e] border border-white/10 text-[13px] text-[#f5f2ea] outline-none resize-none"
                />
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[12px] text-[#9e998e] mb-1.5">CTA Button Label</label>
                  <input
                    type="text"
                    value={bForm.ctaLabel}
                    onChange={(e) => setBForm((p) => ({ ...p, ctaLabel: e.target.value }))}
                    className="w-full h-10 px-3 rounded-[4px] bg-[#0e0e0e] border border-white/10 text-[13px] text-[#f5f2ea] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[12px] text-[#9e998e] mb-1.5">Target Department (optional)</label>
                  <select
                    value={bForm.targetCategory || ''}
                    onChange={(e) => setBForm((p) => ({ ...p, targetCategory: e.target.value || undefined }))}
                    className="w-full h-10 px-3 rounded-[4px] bg-[#0e0e0e] border border-white/10 text-[13px] text-[#f5f2ea]"
                  >
                    <option value="">All Products</option>
                    {state.categories.map((c) => (
                      <option key={c.id} value={c.slug}>{c.name}</option>
                    ))}
                  </select>
                </div>
              </div>
              <button
                type="submit"
                className="px-7 h-10 rounded-[4px] gold-gradient-bg text-[#090909] text-[12px] font-semibold uppercase tracking-[0.1em] cursor-pointer"
              >
                Publish Banner
              </button>
            </form>
          )}

          {/* 6c. REVIEWS MODERATION */}
          {tab === 'reviews' && (
            <div className="space-y-4">
              {state.reviews.length === 0 ? (
                <div className="p-12 text-center rounded-[8px] bg-[#141414] border border-white/[0.07] text-[#9e998e]">
                  No client reviews recorded yet.
                </div>
              ) : (
                state.reviews.map((rev) => {
                  const prod = state.products.find((p) => p.id === rev.productId);
                  return (
                    <div
                      key={rev.id}
                      className="p-5 rounded-[8px] bg-[#141414] border border-white/[0.07] flex items-start justify-between gap-4"
                    >
                      <div className="space-y-1.5 min-w-0">
                        <div className="flex flex-wrap items-center gap-2.5 text-[12px]">
                          <span className="inline-flex items-center gap-1 text-[#d4af37]">
                            <Star className="w-3.5 h-3.5 fill-[#d4af37]" />
                            {rev.rating}.0
                          </span>
                          <span className="font-medium text-[#f5f2ea]">{rev.authorName}</span>
                          {prod && <span className="text-[#8d887e]">on {prod.name}</span>}
                          <span className="text-[#6f6b63]">{new Date(rev.createdAt).toLocaleDateString()}</span>
                        </div>
                        <p className="text-[14px] font-medium text-[#f5f2ea]">{rev.title}</p>
                        <p className="text-[13px] text-[#a39e93] leading-relaxed">{rev.comment}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => deleteReview(rev.id)}
                        aria-label={`Delete review by ${rev.authorName}`}
                        className="p-2 text-[#8d887e] hover:text-rose-400 hover:bg-rose-500/10 rounded-[4px] shrink-0 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* 7. SETTINGS & FIREBASE INTEGRATION */}
          {tab === 'settings' && (
            <div className="space-y-6 max-w-[860px]">
              <div className="p-6 rounded-[8px] bg-[#141414] border border-white/[0.07] space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h2 className="text-[18px] font-semibold text-[#f5f2ea]">
                      Backend & Firebase Configuration
                    </h2>
                    <p className="text-[13px] text-[#9e998e] mt-1">
                      {isFirebaseConfigured
                        ? 'Firebase environment variables detected.'
                        : 'Running in persistent browser-storage mode because Firebase setup was declined. Populate VITE_FIREBASE_* keys in .env to connect Cloud Firestore, Auth, and Storage.'}
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-white/[0.06] space-y-2">
                  <p className="text-[12px] uppercase tracking-[0.12em] text-[#d4af37]">
                    Ready Firestore Collection Blueprint
                  </p>
                  <div className="divide-y divide-white/[0.05] text-[13px]">
                    {FIRESTORE_COLLECTIONS_SCHEMA.map((col) => (
                      <div key={col.name} className="py-2.5 flex flex-col sm:flex-row sm:justify-between gap-1">
                        <span className="font-mono text-[#f5f2ea]">{col.name}</span>
                        <span className="text-[#8d887e] sm:text-right">{col.description}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="p-6 rounded-[8px] bg-[#141414] border border-white/[0.07] flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="text-[15px] font-semibold text-[#f5f2ea]">Store Data Tools</h3>
                  <p className="text-[12px] text-[#8d887e] mt-0.5">
                    Download a full JSON snapshot of products, orders, categories, and reviews.
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => exportStoreSnapshot(state)}
                    className="inline-flex items-center gap-2 h-10 px-4 rounded-[4px] border border-[#d4af37]/50 text-[#d4af37] text-[12px] font-semibold hover:bg-[#d4af37]/10 cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    Export JSON
                  </button>
                  <button
                    type="button"
                    onClick={() => resetCatalog()}
                    className="inline-flex items-center gap-2 h-10 px-4 rounded-[4px] border border-white/15 text-[#c9c4b8] text-[12px] hover:border-rose-400/50 hover:text-rose-300 cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    Reset Seed Data
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Add / Edit Product Modal */}
      {editingProduct !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="absolute inset-0 bg-black/75" onClick={() => setEditingProduct(null)} />
          <form
            onSubmit={handleProductSubmit}
            className="relative w-full max-w-[640px] max-h-[90vh] overflow-y-auto p-6 sm:p-8 rounded-[8px] bg-[#141414] border border-white/[0.1] space-y-5"
          >
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
              <h2 className="font-display text-[28px] font-semibold text-[#f5f2ea]">
                {editingProduct === 'new' ? 'Add New Product' : `Edit ${editingProduct.name}`}
              </h2>
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="text-[#9e998e] hover:text-[#f5f2ea] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[12px] text-[#9e998e] mb-1">Product Name *</label>
                <input
                  type="text"
                  required
                  value={pForm.name}
                  onChange={(e) => setPForm((p) => ({ ...p, name: e.target.value }))}
                  className="w-full h-10 px-3 rounded-[4px] bg-[#0e0e0e] border border-white/10 text-[13px] text-[#f5f2ea] outline-none"
                />
              </div>
              <div>
                <label className="block text-[12px] text-[#9e998e] mb-1">Brand / House *</label>
                <input
                  type="text"
                  required
                  value={pForm.brand}
                  onChange={(e) => setPForm((p) => ({ ...p, brand: e.target.value }))}
                  className="w-full h-10 px-3 rounded-[4px] bg-[#0e0e0e] border border-white/10 text-[13px] text-[#f5f2ea] outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-[12px] text-[#9e998e] mb-1">Category</label>
                <select
                  value={pForm.categorySlug}
                  onChange={(e) => setPForm((p) => ({ ...p, categorySlug: e.target.value }))}
                  className="w-full h-10 px-3 rounded-[4px] bg-[#0e0e0e] border border-white/10 text-[13px] text-[#f5f2ea]"
                >
                  {state.categories.map((c) => (
                    <option key={c.id} value={c.slug}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[12px] text-[#9e998e] mb-1">Price ($)*</label>
                <input
                  type="number"
                  min={1}
                  required
                  value={pForm.price}
                  onChange={(e) => setPForm((p) => ({ ...p, price: Number(e.target.value) }))}
                  className="w-full h-10 px-3 rounded-[4px] bg-[#0e0e0e] border border-white/10 text-[13px] text-[#f5f2ea] tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[12px] text-[#9e998e] mb-1">Old Price ($)</label>
                <input
                  type="number"
                  min={0}
                  value={pForm.oldPrice}
                  onChange={(e) => setPForm((p) => ({ ...p, oldPrice: e.target.value }))}
                  placeholder="Optional"
                  className="w-full h-10 px-3 rounded-[4px] bg-[#0e0e0e] border border-white/10 text-[13px] text-[#f5f2ea] tabular-nums"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-[12px] text-[#9e998e] mb-1">Stock Qty</label>
                <input
                  type="number"
                  min={0}
                  value={pForm.stock}
                  onChange={(e) => setPForm((p) => ({ ...p, stock: Number(e.target.value) }))}
                  className="w-full h-10 px-3 rounded-[4px] bg-[#0e0e0e] border border-white/10 text-[13px] text-[#f5f2ea] tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[12px] text-[#9e998e] mb-1">SKU</label>
                <input
                  type="text"
                  value={pForm.sku}
                  onChange={(e) => setPForm((p) => ({ ...p, sku: e.target.value }))}
                  className="w-full h-10 px-3 rounded-[4px] bg-[#0e0e0e] border border-white/10 font-mono text-[13px] text-[#f5f2ea]"
                />
              </div>
              <div>
                <label className="block text-[12px] text-[#9e998e] mb-1">Studio Fallback Icon</label>
                <select
                  value={pForm.artworkKey}
                  onChange={(e) =>
                    setPForm((p) => ({ ...p, artworkKey: e.target.value as ArtworkVariant }))
                  }
                  className="w-full h-10 px-3 rounded-[4px] bg-[#0e0e0e] border border-white/10 text-[13px] text-[#f5f2ea]"
                >
                  {ARTWORK_OPTIONS.map((key) => (
                    <option key={key} value={key}>
                      {key}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Product Image Upload / URL / Studio Preset */}
            <div className="space-y-2">
              <label className="block text-[12px] text-[#9e998e]">Product Image</label>
              <div className="flex flex-wrap gap-2">
                <input
                  type="text"
                  value={pForm.image}
                  onChange={(e) => setPForm((p) => ({ ...p, image: e.target.value }))}
                  placeholder="Paste image URL or upload below"
                  className="flex-1 min-w-[200px] h-10 px-3 rounded-[4px] bg-[#0e0e0e] border border-white/10 text-[13px] text-[#f5f2ea] outline-none"
                />
                <label className="inline-flex items-center gap-2 h-10 px-4 rounded-[4px] border border-[#d4af37]/45 text-[#d4af37] text-[12px] cursor-pointer hover:bg-[#d4af37]/10">
                  <Upload className="w-3.5 h-3.5" />
                  Upload
                  <input type="file" accept="image/*" onChange={handleImageFileUpload} className="hidden" />
                </label>
              </div>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {STUDIO_IMAGE_PRESETS.map((preset) => (
                  <button
                    key={preset.url}
                    type="button"
                    onClick={() => setPForm((p) => ({ ...p, image: preset.url }))}
                    className="text-[11px] px-2.5 py-1 rounded-[3px] bg-[#0e0e0e] border border-white/10 text-[#a39e93] hover:text-[#d4af37] hover:border-[#d4af37]/40 cursor-pointer"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-[12px] text-[#9e998e] mb-1">Variants (comma separated)</label>
              <input
                type="text"
                value={pForm.variantsText}
                onChange={(e) => setPForm((p) => ({ ...p, variantsText: e.target.value }))}
                className="w-full h-10 px-3 rounded-[4px] bg-[#0e0e0e] border border-white/10 text-[13px] text-[#f5f2ea] outline-none"
              />
            </div>

            <div>
              <label className="block text-[12px] text-[#9e998e] mb-1">Description</label>
              <textarea
                rows={3}
                value={pForm.description}
                onChange={(e) => setPForm((p) => ({ ...p, description: e.target.value }))}
                className="w-full p-3 rounded-[4px] bg-[#0e0e0e] border border-white/10 text-[13px] text-[#f5f2ea] outline-none resize-none"
              />
            </div>

            <div className="flex flex-wrap gap-5 text-[13px] text-[#c9c4b8]">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={pForm.featured}
                  onChange={(e) => setPForm((p) => ({ ...p, featured: e.target.checked }))}
                  className="accent-[#d4af37]"
                />
                Featured
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={pForm.trending}
                  onChange={(e) => setPForm((p) => ({ ...p, trending: e.target.checked }))}
                  className="accent-[#d4af37]"
                />
                Trending
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={pForm.isNew}
                  onChange={(e) => setPForm((p) => ({ ...p, isNew: e.target.checked }))}
                  className="accent-[#d4af37]"
                />
                New Arrival
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={pForm.isBestSeller}
                  onChange={(e) => setPForm((p) => ({ ...p, isBestSeller: e.target.checked }))}
                  className="accent-[#d4af37]"
                />
                Best Seller
              </label>
            </div>

            <div className="pt-3 flex gap-3">
              <button
                type="submit"
                className="flex-1 h-11 rounded-[4px] gold-gradient-bg text-[#090909] text-[12px] font-semibold uppercase tracking-[0.1em] cursor-pointer"
              >
                {editingProduct === 'new' ? 'Create Product' : 'Save Changes'}
              </button>
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="px-6 h-11 rounded-[4px] border border-white/15 text-[12px] text-[#c9c4b8] cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
