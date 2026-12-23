import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { isFirebaseConfigured } from '../services/firebaseConfig';
import { FREE_SHIPPING_THRESHOLD } from '../services/storeEngine';
import { BrandMark } from './BrandMark';

export const Footer: React.FC = () => {
  const { state, route, navigate, subscribeNewsletter, t, formatPrice } = useStore();
  const [email, setEmail] = useState('');
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null);

  if (route.page === 'admin') {
    return null;
  }

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const res = subscribeNewsletter(email);
    setFeedback(res);
    if (res.ok) setEmail('');
  };

  return (
    <footer className="bg-[#070707] border-t border-white/[0.07] pt-16 pb-24 lg:pb-12">
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-14 border-b border-white/[0.06]">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-4">
            <BrandMark onClick={() => navigate({ page: 'home' })} />
            <p className="text-[14px] text-[#9e998e] leading-relaxed max-w-[320px]">
              {t.footer.tagline}
            </p>
            <p className="text-[12px] text-[#78746c]">
              {isFirebaseConfigured
                ? 'Connected to Cloud Firestore.'
                : 'Local store mode active · Firebase configuration ready in Admin Settings.'}
            </p>
          </div>

          {/* Collections */}
          <div className="lg:col-span-3">
            <h3 className="text-[12px] font-semibold tracking-[0.14em] text-[#d4af37] uppercase mb-4">
              {t.footer.departments}
            </h3>
            <ul className="grid grid-cols-2 gap-y-2.5 gap-x-4 text-[13px] text-[#a39e93]">
              {state.categories.slice(0, 10).map((cat) => (
                <li key={cat.id}>
                  <button
                    type="button"
                    onClick={() => navigate({ page: 'category', slug: cat.slug })}
                    className="hover:text-[#f5f2ea] transition-colors text-left cursor-pointer"
                  >
                    {cat.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Client Care */}
          <div className="lg:col-span-2">
            <h3 className="text-[12px] font-semibold tracking-[0.14em] text-[#d4af37] uppercase mb-4">
              {t.footer.clientCare}
            </h3>
            <ul className="space-y-2.5 text-[13px] text-[#a39e93]">
              <li>
                <button type="button" onClick={() => navigate({ page: 'shop' })} className="hover:text-[#f5f2ea] cursor-pointer">
                  All Products
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate({ page: 'shop', tab: 'offers' })} className="hover:text-[#f5f2ea] cursor-pointer">
                  Special Offers
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate({ page: 'account', tab: 'orders' })} className="hover:text-[#f5f2ea] cursor-pointer">
                  Order History
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate({ page: 'account', tab: 'favorites' })} className="hover:text-[#f5f2ea] cursor-pointer">
                  Saved Favorites
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate({ page: 'admin' })} className="hover:text-[#f5f2ea] cursor-pointer">
                  Admin Console
                </button>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div className="lg:col-span-3">
            <h3 className="text-[12px] font-semibold tracking-[0.14em] text-[#d4af37] uppercase mb-4">
              {t.footer.newsletterTitle}
            </h3>
            <p className="text-[13px] text-[#9e998e] mb-4">
              {t.footer.newsletterDesc}
            </p>
            <form onSubmit={handleSubmit} className="flex gap-2">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t.footer.emailPlaceholder}
                className="flex-1 min-w-0 h-11 px-3.5 rounded-[4px] bg-[#141414] border border-white/10 focus:border-[#d4af37]/60 text-[13px] text-[#f5f2ea] placeholder:text-[#78746c] outline-none"
              />
              <button
                type="submit"
                aria-label="Subscribe to newsletter"
                className="w-11 h-11 shrink-0 rounded-[4px] gold-gradient-bg text-[#090909] flex items-center justify-center hover:brightness-105 cursor-pointer"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
            {feedback && (
              <p className={`text-[12px] mt-2 ${feedback.ok ? 'text-[#d4af37]' : 'text-rose-400'}`}>
                {feedback.message}
              </p>
            )}
          </div>
        </div>

        <div className="pt-7 flex flex-col sm:flex-row items-center justify-between gap-3 text-[12px] text-[#78746c]">
          <p>© {new Date().getFullYear()} LUXORA. {t.footer.rights}</p>
          <p>{t.home.trust4Title} · {t.home.trust5Title} ({formatPrice(FREE_SHIPPING_THRESHOLD)}+)</p>
        </div>
      </div>
    </footer>
  );
};
