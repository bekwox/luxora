import React, { useEffect, useMemo, useState } from 'react';
import { Heart, LogOut, Package, Settings, ShieldCheck, User } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { getOrderStatusBadgeClasses } from '../services/storeEngine';
import { Locale } from '../i18n/translations';
import { ProductCard } from '../components/ProductCard';

interface AccountPageProps {
  initialTab?: 'profile' | 'orders' | 'favorites' | 'settings';
}

export const AccountPage: React.FC<AccountPageProps> = ({ initialTab = 'profile' }) => {
  const {
    state,
    currentUser,
    isAdmin,
    navigate,
    loginUser,
    registerUser,
    logoutUser,
    updateProfile,
    changePassword,
    cancelOrder,
    formatPrice,
    setLocale,
    setCurrency,
  } = useStore();

  const [tab, setTab] = useState<'profile' | 'orders' | 'favorites' | 'settings'>(initialTab);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  // Auth inputs
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');

  // Profile editing
  const [pName, setPName] = useState(currentUser?.fullName || '');
  const [pPhone, setPPhone] = useState(currentUser?.phone || '');
  const [pCity, setPCity] = useState(currentUser?.city || '');
  const [pAddress, setPAddress] = useState(currentUser?.address || '');

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (currentUser) {
      setPName(currentUser.fullName);
      setPPhone(currentUser.phone);
      setPCity(currentUser.city);
      setPAddress(currentUser.address);
    }
  }, [currentUser]);

  // Password change
  const [curPass, setCurPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [passMsg, setPassMsg] = useState<{ ok: boolean; message: string } | null>(null);

  const favoriteProducts = useMemo(
    () =>
      state.favorites
        .map((id) => state.products.find((p) => p.id === id))
        .filter((p): p is NonNullable<typeof p> => Boolean(p)),
    [state.favorites, state.products]
  );

  const myOrders = useMemo(() => {
    if (!currentUser) return [];
    return state.orders.filter(
      (o) =>
        o.userId === currentUser.id ||
        o.customerEmail.toLowerCase() === currentUser.email.toLowerCase()
    );
  }, [state.orders, currentUser]);

  const handleAuthSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      if (authMode === 'login') {
        const res = await loginUser(email, password);
        if (!res.ok) setAuthError(res.error || 'Sign in failed.');
      } else {
        const res = await registerUser({ fullName, email, password, phone });
        if (!res.ok) setAuthError(res.error || 'Registration failed.');
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSaveProfile = (event: React.FormEvent) => {
    event.preventDefault();
    updateProfile({ fullName: pName, phone: pPhone, city: pCity, address: pAddress });
  };

  const handlePasswordSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const res = await changePassword(curPass, newPass);
    setPassMsg(res);
    if (res.ok) {
      setCurPass('');
      setNewPass('');
    }
  };

  // Allow guests to view their saved favorites directly
  if (!currentUser && tab === 'favorites') {
    return (
      <div className="bg-[#090909] min-h-screen py-12 sm:py-16">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-white/[0.07] mb-10">
            <div>
              <p className="text-[12px] text-[#d4af37] tracking-[0.16em] uppercase mb-1">Saved Wishlist</p>
              <h1 className="font-display text-[38px] font-semibold text-[#f5f2ea] leading-none">
                Your Favorites
              </h1>
            </div>
            <button
              type="button"
              onClick={() => setTab('profile')}
              className="text-[13px] text-[#d4af37] hover:text-[#f3dc8a] cursor-pointer"
            >
              Sign in to sync orders & profile
            </button>
          </div>
          {favoriteProducts.length === 0 ? (
            <div className="p-14 text-center rounded-[8px] bg-[#141414] border border-white/[0.07]">
              <Heart className="w-7 h-7 text-[#d4af37] mx-auto mb-3" strokeWidth={1.5} />
              <p className="font-display text-[26px] text-[#f5f2ea]">No favorites saved yet</p>
              <button
                type="button"
                onClick={() => navigate({ page: 'shop' })}
                className="mt-5 px-6 py-2.5 rounded-[4px] gold-gradient-bg text-[#090909] text-[12px] font-semibold tracking-[0.1em] uppercase cursor-pointer"
              >
                Explore Catalog
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {favoriteProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  // Unauthenticated Sign-In / Register View
  if (!currentUser) {
    return (
      <div className="bg-[#090909] min-h-[80vh] py-14 sm:py-20 flex items-center justify-center px-4">
        <div className="w-full max-w-[460px] p-7 sm:p-9 rounded-[8px] bg-[#141414] border border-white/[0.08] space-y-6">
          <div className="text-center">
            <p className="text-[12px] text-[#d4af37] tracking-[0.18em] uppercase mb-2">
              LUXORA Client Portal
            </p>
            <h1 className="font-display text-[36px] font-semibold text-[#f5f2ea] leading-tight">
              {authMode === 'login' ? 'Welcome Back' : 'Create Account'}
            </h1>
            <p className="text-[13px] text-[#9e998e] mt-1.5">
              Access orders, saved addresses, and your curated wishlist.
            </p>
          </div>

          <div className="grid grid-cols-2 p-1 rounded-[5px] bg-[#0e0e0e] border border-white/[0.07]">
            <button
              type="button"
              onClick={() => {
                setAuthMode('login');
                setAuthError(null);
              }}
              className={`py-2 text-[12px] font-semibold rounded-[3px] cursor-pointer ${
                authMode === 'login' ? 'bg-[#d4af37] text-[#090909]' : 'text-[#9e998e]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMode('register');
                setAuthError(null);
              }}
              className={`py-2 text-[12px] font-semibold rounded-[3px] cursor-pointer ${
                authMode === 'register' ? 'bg-[#d4af37] text-[#090909]' : 'text-[#9e998e]'
              }`}
            >
              Register
            </button>
          </div>

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            {authMode === 'register' && (
              <>
                <div>
                  <label className="block text-[12px] text-[#9e998e] mb-1.5">Full Name</label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Your full name"
                    className="w-full h-11 px-3.5 rounded-[4px] bg-[#0e0e0e] border border-white/10 focus:border-[#d4af37]/60 text-[13px] text-[#f5f2ea] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[12px] text-[#9e998e] mb-1.5">Phone Number</label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Optional contact number"
                    className="w-full h-11 px-3.5 rounded-[4px] bg-[#0e0e0e] border border-white/10 focus:border-[#d4af37]/60 text-[13px] text-[#f5f2ea] outline-none"
                  />
                </div>
              </>
            )}

            <div>
              <label className="block text-[12px] text-[#9e998e] mb-1.5">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full h-11 px-3.5 rounded-[4px] bg-[#0e0e0e] border border-white/10 focus:border-[#d4af37]/60 text-[13px] text-[#f5f2ea] outline-none"
              />
            </div>

            <div>
              <label className="block text-[12px] text-[#9e998e] mb-1.5">Password</label>
              <input
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 8 characters"
                className="w-full h-11 px-3.5 rounded-[4px] bg-[#0e0e0e] border border-white/10 focus:border-[#d4af37]/60 text-[13px] text-[#f5f2ea] outline-none"
              />
            </div>

            {authError && (
              <p className="text-[12px] text-rose-400 bg-rose-500/10 border border-rose-500/25 px-3 py-2 rounded-[4px]">
                {authError}
              </p>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="w-full h-11 rounded-[4px] gold-gradient-bg text-[#090909] text-[12px] font-semibold tracking-[0.12em] uppercase hover:brightness-105 disabled:opacity-50 cursor-pointer"
            >
              {authLoading ? 'Please wait...' : authMode === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          </form>

          <p className="text-[12px] text-[#78746c] text-center leading-relaxed">
            Passwords are hashed with SHA-256 in browser storage. Connect Firebase Authentication in Admin Settings for cross-device cloud accounts.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#090909] min-h-screen py-10 sm:py-14">
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="pb-6 border-b border-white/[0.07] mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-[12px] text-[#d4af37] tracking-[0.16em] uppercase mb-1">
              {isAdmin ? 'Administrator' : 'Member Account'}
            </p>
            <h1 className="font-display text-[36px] sm:text-[44px] font-semibold text-[#f5f2ea] leading-none">
              {currentUser.fullName}
            </h1>
            <p className="text-[13px] text-[#9e998e] mt-1.5">{currentUser.email}</p>
          </div>
          <div className="flex items-center gap-3">
            {isAdmin && (
              <button
                type="button"
                onClick={() => navigate({ page: 'admin' })}
                className="inline-flex items-center gap-2 h-10 px-4 rounded-[4px] border border-[#d4af37]/50 text-[#d4af37] text-[12px] font-semibold hover:bg-[#d4af37]/10 cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4" />
                Admin Dashboard
              </button>
            )}
            <button
              type="button"
              onClick={logoutUser}
              className="inline-flex items-center gap-2 h-10 px-4 rounded-[4px] border border-white/12 text-[#c9c4b8] text-[12px] hover:border-rose-400/50 hover:text-rose-300 cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Tab Nav */}
          <aside className="lg:col-span-3 flex lg:flex-col gap-1.5 overflow-x-auto no-scrollbar">
            {[
              { id: 'profile' as const, label: 'Profile', icon: User },
              { id: 'orders' as const, label: `Orders (${myOrders.length})`, icon: Package },
              { id: 'favorites' as const, label: `Favorites (${favoriteProducts.length})`, icon: Heart },
              { id: 'settings' as const, label: 'Settings', icon: Settings },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-[5px] text-[13px] whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    tab === item.id
                      ? 'bg-[#141414] border border-[#d4af37]/40 text-[#d4af37] font-medium'
                      : 'text-[#a39e93] border border-transparent hover:bg-white/[0.03] hover:text-[#f5f2ea]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </button>
              );
            })}
          </aside>

          {/* Content Panel */}
          <div className="lg:col-span-9">
            {tab === 'profile' && (
              <form
                onSubmit={handleSaveProfile}
                className="p-6 sm:p-8 rounded-[6px] bg-[#141414] border border-white/[0.08] space-y-5 max-w-[680px]"
              >
                <h2 className="font-display text-[28px] font-semibold text-[#f5f2ea]">
                  Personal Profile
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[12px] text-[#9e998e] mb-1.5">Full Name</label>
                    <input
                      type="text"
                      value={pName}
                      onChange={(e) => setPName(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-[4px] bg-[#0e0e0e] border border-white/10 focus:border-[#d4af37]/60 text-[13px] text-[#f5f2ea] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] text-[#9e998e] mb-1.5">Phone</label>
                    <input
                      type="tel"
                      value={pPhone}
                      onChange={(e) => setPPhone(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-[4px] bg-[#0e0e0e] border border-white/10 focus:border-[#d4af37]/60 text-[13px] text-[#f5f2ea] outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[12px] text-[#9e998e] mb-1.5">City</label>
                  <input
                    type="text"
                    value={pCity}
                    onChange={(e) => setPCity(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-[4px] bg-[#0e0e0e] border border-white/10 focus:border-[#d4af37]/60 text-[13px] text-[#f5f2ea] outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[12px] text-[#9e998e] mb-1.5">Default Delivery Address</label>
                  <input
                    type="text"
                    value={pAddress}
                    onChange={(e) => setPAddress(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-[4px] bg-[#0e0e0e] border border-white/10 focus:border-[#d4af37]/60 text-[13px] text-[#f5f2ea] outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="px-7 py-3 rounded-[4px] gold-gradient-bg text-[#090909] text-[12px] font-semibold tracking-[0.1em] uppercase cursor-pointer"
                >
                  Save Profile
                </button>
              </form>
            )}

            {tab === 'orders' && (
              <div className="space-y-4">
                {myOrders.length === 0 ? (
                  <div className="p-12 text-center rounded-[6px] bg-[#141414] border border-white/[0.08]">
                    <p className="font-display text-[26px] text-[#f5f2ea]">No orders yet</p>
                    <p className="text-[13px] text-[#9e998e] mt-1">Your completed orders will appear here.</p>
                  </div>
                ) : (
                  myOrders.map((order) => (
                    <div
                      key={order.id}
                      className="p-5 sm:p-6 rounded-[6px] bg-[#141414] border border-white/[0.08] space-y-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-white/[0.06]">
                        <div>
                          <span className="font-mono text-[13px] text-[#d4af37]">{order.orderNumber}</span>
                          <span className="text-[12px] text-[#8d887e] ml-3">
                            {new Date(order.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <div className="flex items-center gap-4 text-[13px]">
                          <span className={`font-medium ${getOrderStatusBadgeClasses(order.status)}`}>
                            {order.status}
                          </span>
                          <span className="font-mono font-semibold text-[#f5f2ea] tabular-nums">
                            {formatPrice(order.total)}
                          </span>
                        </div>
                      </div>
                      <p className="text-[13px] text-[#a39e93]">
                        {order.items.map((i) => `${i.quantity}× ${i.name}`).join(' · ')}
                      </p>
                      <div className="flex flex-wrap items-center gap-3">
                        <button
                          type="button"
                          onClick={() =>
                            navigate({ page: 'order-confirmation', orderNumber: order.orderNumber })
                          }
                          className="text-[12px] text-[#d4af37] hover:text-[#f3dc8a] cursor-pointer"
                        >
                          View Receipt
                        </button>
                        {(order.status === 'Pending' || order.status === 'Confirmed') && (
                          <button
                            type="button"
                            onClick={() => cancelOrder(order.id)}
                            className="text-[12px] text-rose-400 hover:text-rose-300 cursor-pointer"
                          >
                            Cancel Order
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {tab === 'favorites' && (
              <div>
                {favoriteProducts.length === 0 ? (
                  <div className="p-12 text-center rounded-[6px] bg-[#141414] border border-white/[0.08]">
                    <p className="font-display text-[26px] text-[#f5f2ea]">No favorites saved</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {favoriteProducts.map((p) => (
                      <ProductCard key={p.id} product={p} />
                    ))}
                  </div>
                )}
              </div>
            )}

            {tab === 'settings' && (
              <div className="space-y-6 max-w-[540px]">
                <div className="p-6 sm:p-8 rounded-[6px] bg-[#141414] border border-white/[0.08] space-y-4">
                  <h2 className="font-display text-[26px] font-semibold text-[#f5f2ea]">
                    Regional Preferences
                  </h2>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[12px] text-[#9e998e] mb-1.5">Language</label>
                      <select
                        value={state.locale}
                        onChange={(e) => setLocale(e.target.value as Locale)}
                        className="w-full h-11 px-3 rounded-[4px] bg-[#0e0e0e] border border-white/10 focus:border-[#d4af37]/60 text-[13px] text-[#f5f2ea] outline-none"
                      >
                        <option value="uz">O‘zbekcha</option>
                        <option value="en">English</option>
                        <option value="ru">Русский</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[12px] text-[#9e998e] mb-1.5">Display Currency</label>
                      <select
                        value={state.currency}
                        onChange={(e) => setCurrency(e.target.value as 'UZS' | 'USD')}
                        className="w-full h-11 px-3 rounded-[4px] bg-[#0e0e0e] border border-white/10 focus:border-[#d4af37]/60 text-[13px] text-[#f5f2ea] outline-none"
                      >
                        <option value="UZS">UZS (so&apos;m)</option>
                        <option value="USD">USD ($)</option>
                      </select>
                    </div>
                  </div>
                </div>

                <form
                  onSubmit={handlePasswordSubmit}
                  className="p-6 sm:p-8 rounded-[6px] bg-[#141414] border border-white/[0.08] space-y-5"
                >
                  <h2 className="font-display text-[26px] font-semibold text-[#f5f2ea]">
                    Security Settings
                  </h2>
                  <div>
                    <label className="block text-[12px] text-[#9e998e] mb-1.5">Current Password</label>
                    <input
                      type="password"
                      required
                      value={curPass}
                      onChange={(e) => setCurPass(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-[4px] bg-[#0e0e0e] border border-white/10 focus:border-[#d4af37]/60 text-[13px] text-[#f5f2ea] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] text-[#9e998e] mb-1.5">New Password</label>
                    <input
                      type="password"
                      required
                      minLength={8}
                      value={newPass}
                      onChange={(e) => setNewPass(e.target.value)}
                      placeholder="At least 8 characters"
                      className="w-full h-11 px-3.5 rounded-[4px] bg-[#0e0e0e] border border-white/10 focus:border-[#d4af37]/60 text-[13px] text-[#f5f2ea] outline-none"
                    />
                  </div>
                  {passMsg && (
                    <p className={`text-[12px] ${passMsg.ok ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {passMsg.message}
                    </p>
                  )}
                  <button
                    type="submit"
                    className="px-7 py-3 rounded-[4px] gold-gradient-bg text-[#090909] text-[12px] font-semibold tracking-[0.1em] uppercase cursor-pointer"
                  >
                    Update Password
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
