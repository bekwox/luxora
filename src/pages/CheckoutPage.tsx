import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Banknote,
  Check,
  CheckCircle2,
  CreditCard,
  Lock,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { isCardPaymentsConfigured } from '../services/firebaseConfig';
import { calculateCartSummary, getDeliveryFee } from '../services/storeEngine';
import { DeliveryMethod } from '../types/store';
import { ProductArtwork } from '../components/ProductArtwork';

export const CheckoutPage: React.FC = () => {
  const { state, currentUser, placeOrder, navigate, formatPrice, t } = useStore();

  const [step, setStep] = useState(1);
  const [fullName, setFullName] = useState(currentUser?.fullName || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [city, setCity] = useState(currentUser?.city || 'Tashkent');
  const [district, setDistrict] = useState('');
  const [address, setAddress] = useState(currentUser?.address || '');
  const [instructions, setInstructions] = useState('');
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>('standard');
  const [paymentChoice, setPaymentChoice] = useState<'COD' | 'CARD'>('COD');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const summary = useMemo(
    () =>
      calculateCartSummary(
        state.cart,
        state.products,
        state.promotions,
        state.appliedPromoCode,
        deliveryMethod
      ),
    [state.cart, state.products, state.promotions, state.appliedPromoCode, deliveryMethod]
  );

  if (summary.detailedItems.length === 0) {
    return (
      <div className="bg-[#090909] min-h-[60vh] flex flex-col items-center justify-center px-6 py-20 text-center">
        <h1 className="font-display text-[36px] text-[#f5f2ea]">No Items to Checkout</h1>
        <p className="text-[14px] text-[#9e998e] mt-2">Add pieces to your bag before proceeding to delivery.</p>
        <button
          type="button"
          onClick={() => navigate({ page: 'shop' })}
          className="mt-6 px-7 py-3 rounded-[4px] gold-gradient-bg text-[#090909] text-[12px] font-semibold tracking-[0.1em] uppercase cursor-pointer"
        >
          Browse Catalog
        </button>
      </div>
    );
  }

  const steps = [
    { id: 1, label: t.checkout.stepCustomer },
    { id: 2, label: t.checkout.stepAddress },
    { id: 3, label: t.checkout.stepDelivery },
    { id: 4, label: t.checkout.stepPayment },
    { id: 5, label: t.checkout.stepConfirm },
  ];

  const afterPromo = Math.max(0, summary.subtotal - summary.promoDiscount);

  const handleNext = () => {
    setError(null);
    if (step === 1) {
      if (!fullName.trim() || !phone.trim()) {
        setError('Full name and phone number are required.');
        return;
      }
    }
    if (step === 2) {
      if (!city.trim() || !address.trim()) {
        setError('City and street delivery address are required.');
        return;
      }
    }
    if (step === 4 && paymentChoice === 'CARD' && !isCardPaymentsConfigured) {
      setError(t.checkout.cardUnavailable);
      return;
    }
    setStep((s) => Math.min(5, s + 1));
  };

  const handleConfirm = () => {
    if (isSubmitting) return;
    if (paymentChoice === 'CARD' && !isCardPaymentsConfigured) {
      setError(t.checkout.cardUnavailable);
      return;
    }
    setIsSubmitting(true);
    setError(null);

    const res = placeOrder({
      fullName,
      email,
      phone,
      city,
      district,
      address,
      instructions,
      deliveryMethod,
    });

    if (!res.ok || !res.order) {
      setIsSubmitting(false);
      setError(res.error || 'Could not place order. Please review your bag.');
      return;
    }

    navigate({ page: 'order-confirmation', orderNumber: res.order.orderNumber });
  };

  return (
    <div className="bg-[#090909] min-h-screen py-10 sm:py-14">
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="pb-6 border-b border-white/[0.07] mb-8">
          <p className="text-[12px] text-[#d4af37] tracking-[0.16em] uppercase mb-1">
            Step {step} of 5
          </p>
          <h1 className="font-display text-[38px] sm:text-[44px] font-semibold text-[#f5f2ea] leading-none">
            {t.checkout.title}
          </h1>

          {/* Progress Stepper */}
          <div className="mt-7 grid grid-cols-5 gap-2">
            {steps.map((s) => {
              const done = s.id < step;
              const active = s.id === step;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => s.id < step && setStep(s.id)}
                  className={`flex flex-col gap-2 text-left transition-colors ${
                    s.id < step ? 'cursor-pointer' : 'cursor-default'
                  }`}
                >
                  <div
                    className={`h-[2px] w-full transition-colors ${
                      done || active ? 'bg-[#d4af37]' : 'bg-white/10'
                    }`}
                  />
                  <span
                    className={`text-[11px] uppercase tracking-[0.1em] flex items-center gap-1.5 ${
                      active
                        ? 'text-[#f3d98b] font-semibold'
                        : done
                        ? 'text-[#d4af37]'
                        : 'text-[#6f6b63]'
                    }`}
                  >
                    {done && <Check className="w-3 h-3 shrink-0" />}
                    <span className="truncate">{s.label}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Active Step Card */}
          <div className="lg:col-span-7 space-y-6">
            <div className="p-6 sm:p-8 rounded-[6px] bg-[#141414] border border-white/[0.08] space-y-5">
              {step === 1 && (
                <>
                  <h2 className="font-display text-[26px] font-semibold text-[#f5f2ea]">
                    {t.checkout.stepCustomer}
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[12px] text-[#9e998e] mb-1.5">Full Name *</label>
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Dilshod Karimov"
                        className="w-full h-11 px-3.5 rounded-[4px] bg-[#0e0e0e] border border-white/10 focus:border-[#d4af37]/60 text-[13px] text-[#f5f2ea] outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[12px] text-[#9e998e] mb-1.5">Phone Number *</label>
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+998 90 123 45 67"
                        className="w-full h-11 px-3.5 rounded-[4px] bg-[#0e0e0e] border border-white/10 focus:border-[#d4af37]/60 text-[13px] text-[#f5f2ea] outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[12px] text-[#9e998e] mb-1.5">Email Address (Optional)</label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="For order receipt"
                      className="w-full h-11 px-3.5 rounded-[4px] bg-[#0e0e0e] border border-white/10 focus:border-[#d4af37]/60 text-[13px] text-[#f5f2ea] outline-none"
                    />
                  </div>
                </>
              )}

              {step === 2 && (
                <>
                  <h2 className="font-display text-[26px] font-semibold text-[#f5f2ea]">
                    {t.checkout.stepAddress}
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[12px] text-[#9e998e] mb-1.5">City *</label>
                      <input
                        type="text"
                        required
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="Tashkent"
                        className="w-full h-11 px-3.5 rounded-[4px] bg-[#0e0e0e] border border-white/10 focus:border-[#d4af37]/60 text-[13px] text-[#f5f2ea] outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[12px] text-[#9e998e] mb-1.5">District / Region</label>
                      <input
                        type="text"
                        value={district}
                        onChange={(e) => setDistrict(e.target.value)}
                        placeholder="e.g., Yunusabad, Mirzo Ulugbek"
                        className="w-full h-11 px-3.5 rounded-[4px] bg-[#0e0e0e] border border-white/10 focus:border-[#d4af37]/60 text-[13px] text-[#f5f2ea] outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[12px] text-[#9e998e] mb-1.5">Street Address / Apartment *</label>
                    <input
                      type="text"
                      required
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Street, building, entrance, apartment"
                      className="w-full h-11 px-3.5 rounded-[4px] bg-[#0e0e0e] border border-white/10 focus:border-[#d4af37]/60 text-[13px] text-[#f5f2ea] outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[12px] text-[#9e998e] mb-1.5">Delivery Notes</label>
                    <textarea
                      rows={3}
                      value={instructions}
                      onChange={(e) => setInstructions(e.target.value)}
                      placeholder="Preferred delivery window or gate code..."
                      className="w-full p-3.5 rounded-[4px] bg-[#0e0e0e] border border-white/10 focus:border-[#d4af37]/60 text-[13px] text-[#f5f2ea] outline-none resize-none"
                    />
                  </div>
                </>
              )}

              {step === 3 && (
                <>
                  <h2 className="font-display text-[26px] font-semibold text-[#f5f2ea]">
                    {t.checkout.stepDelivery}
                  </h2>
                  <div className="space-y-3">
                    {([
                      { id: 'standard' as const, label: t.checkout.deliveryStandard },
                      { id: 'express' as const, label: t.checkout.deliveryExpress },
                      { id: 'same-day' as const, label: t.checkout.deliverySameDay },
                    ]).map((opt) => {
                      const fee = getDeliveryFee(opt.id, afterPromo);
                      const active = deliveryMethod === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setDeliveryMethod(opt.id)}
                          className={`w-full p-4 rounded-[6px] border text-left flex items-center justify-between gap-4 transition-colors cursor-pointer ${
                            active
                              ? 'border-[#d4af37] bg-[#d4af37]/[0.08]'
                              : 'border-white/10 bg-[#0e0e0e] hover:border-white/25'
                          }`}
                        >
                          <div className="flex items-center gap-3.5">
                            <Truck className={`w-5 h-5 shrink-0 ${active ? 'text-[#d4af37]' : 'text-[#8d887e]'}`} />
                            <span className="text-[14px] font-medium text-[#f5f2ea]">{opt.label}</span>
                          </div>
                          <span className="font-mono text-[13px] text-[#f3d98b] tabular-nums shrink-0">
                            {fee === 0 ? t.common.free : formatPrice(fee)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </>
              )}

              {step === 4 && (
                <>
                  <h2 className="font-display text-[26px] font-semibold text-[#f5f2ea]">
                    {t.checkout.stepPayment}
                  </h2>
                  <button
                    type="button"
                    onClick={() => {
                      setPaymentChoice('COD');
                      setError(null);
                    }}
                    className={`w-full p-4 rounded-[6px] border text-left flex items-start gap-4 transition-colors cursor-pointer ${
                      paymentChoice === 'COD'
                        ? 'border-[#d4af37] bg-[#d4af37]/[0.08]'
                        : 'border-white/10 bg-[#0e0e0e] hover:border-white/25'
                    }`}
                  >
                    <Banknote className="w-5 h-5 text-[#d4af37] shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <span className="text-[14px] font-semibold text-[#f5f2ea]">{t.checkout.codTitle}</span>
                        {paymentChoice === 'COD' && <CheckCircle2 className="w-4 h-4 text-[#d4af37]" />}
                      </div>
                      <p className="text-[12px] text-[#a39e93] mt-1">{t.checkout.codDesc}</p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPaymentChoice('CARD')}
                    className={`w-full p-4 rounded-[6px] border text-left flex items-start gap-4 transition-colors cursor-pointer ${
                      paymentChoice === 'CARD'
                        ? 'border-amber-400/60 bg-amber-500/[0.06]'
                        : 'border-white/10 bg-[#0e0e0e] opacity-80 hover:opacity-100'
                    }`}
                  >
                    <CreditCard className="w-5 h-5 text-[#9e998e] shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[14px] font-semibold text-[#d8d3c8]">{t.checkout.cardTitle}</span>
                        <span className="text-[11px] text-[#9e998e] inline-flex items-center gap-1">
                          <Lock className="w-3 h-3" />
                          {isCardPaymentsConfigured ? 'Ready' : 'Not Configured'}
                        </span>
                      </div>
                      <p className="text-[12px] text-[#8d887e] mt-1">
                        {isCardPaymentsConfigured ? 'Encrypted card processing enabled.' : t.checkout.cardUnavailable}
                      </p>
                    </div>
                  </button>
                </>
              )}

              {step === 5 && (
                <>
                  <h2 className="font-display text-[26px] font-semibold text-[#f5f2ea]">
                    {t.checkout.stepConfirm}
                  </h2>
                  <div className="grid sm:grid-cols-2 gap-4 text-[13px]">
                    <div className="p-4 bg-[#0e0e0e] border border-white/10 space-y-1">
                      <p className="text-[10px] uppercase tracking-[0.16em] text-[#d4af37]">Recipient</p>
                      <p className="text-[#f5f2ea] font-medium">{fullName}</p>
                      <p className="text-[#a39e93]">{phone}</p>
                      {email && <p className="text-[#8d887e]">{email}</p>}
                    </div>
                    <div className="p-4 bg-[#0e0e0e] border border-white/10 space-y-1">
                      <p className="text-[10px] uppercase tracking-[0.16em] text-[#d4af37]">Destination</p>
                      <p className="text-[#f5f2ea] font-medium">
                        {city}{district ? `, ${district}` : ''}
                      </p>
                      <p className="text-[#a39e93]">{address}</p>
                      {instructions && <p className="text-[#8d887e] italic">{instructions}</p>}
                    </div>
                    <div className="p-4 bg-[#0e0e0e] border border-white/10 space-y-1">
                      <p className="text-[10px] uppercase tracking-[0.16em] text-[#d4af37]">Shipping Tier</p>
                      <p className="text-[#f5f2ea] capitalize">{deliveryMethod} Courier</p>
                    </div>
                    <div className="p-4 bg-[#0e0e0e] border border-white/10 space-y-1">
                      <p className="text-[10px] uppercase tracking-[0.16em] text-[#d4af37]">Payment</p>
                      <p className="text-[#f5f2ea]">{t.checkout.codTitle}</p>
                    </div>
                  </div>
                </>
              )}

              {error && (
                <div className="p-3.5 rounded-[4px] bg-rose-500/10 border border-rose-500/30 text-[13px] text-rose-300">
                  {error}
                </div>
              )}

              {/* Navigation Buttons */}
              <div className="pt-4 border-t border-white/[0.08] flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => (step === 1 ? navigate({ page: 'cart' }) : setStep((s) => s - 1))}
                  className="inline-flex items-center gap-2 h-11 px-5 rounded-[4px] border border-white/15 text-[#c9c4b8] text-[12px] uppercase tracking-[0.1em] hover:border-[#d4af37]/60 hover:text-[#f5f2ea] cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  {t.checkout.back}
                </button>

                {step < 5 ? (
                  <button
                    type="button"
                    onClick={handleNext}
                    className="inline-flex items-center gap-2 h-11 px-7 rounded-[4px] gold-gradient-bg text-[#090909] text-[12px] font-semibold uppercase tracking-[0.12em] hover:brightness-105 cursor-pointer"
                  >
                    {t.checkout.next}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={handleConfirm}
                    className="inline-flex items-center gap-2 h-11 px-7 rounded-[4px] gold-gradient-bg text-[#090909] text-[12px] font-semibold uppercase tracking-[0.12em] hover:brightness-105 disabled:opacity-40 cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    {isSubmitting ? 'Confirming...' : t.checkout.confirmOrder}
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Right Order Summary */}
          <aside className="lg:col-span-5 lg:sticky lg:top-[108px] p-6 sm:p-7 rounded-[6px] bg-[#141414] border border-white/[0.08] space-y-5">
            <h2 className="font-display text-[26px] font-semibold text-[#f5f2ea]">Order Summary</h2>
            <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
              {summary.detailedItems.map((entry) => (
                <div key={`${entry.productId}-${entry.variant}`} className="flex items-center gap-3.5">
                  <div className="w-14 h-14 rounded-[4px] overflow-hidden shrink-0">
                    <ProductArtwork
                      image={entry.product.image}
                      artworkKey={entry.product.artworkKey}
                      alt={entry.product.name}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] font-medium text-[#f5f2ea] truncate">{entry.product.name}</p>
                    <p className="text-[12px] text-[#8d887e]">
                      {entry.variant} · Qty {entry.quantity}
                    </p>
                  </div>
                  <span className="font-mono text-[13px] font-medium text-[#f5f2ea] tabular-nums">
                    {formatPrice(entry.lineTotal)}
                  </span>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-white/[0.08] space-y-2 text-[14px]">
              <div className="flex justify-between text-[#a39e93]">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums text-[#f5f2ea]">{formatPrice(summary.subtotal)}</span>
              </div>
              {summary.promoDiscount > 0 && (
                <div className="flex justify-between text-emerald-400">
                  <span>Promo ({summary.appliedPromo?.code})</span>
                  <span className="font-mono tabular-nums">−{formatPrice(summary.promoDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#a39e93]">
                <span>Delivery ({deliveryMethod})</span>
                <span className="font-mono tabular-nums text-[#f5f2ea]">
                  {summary.shippingFee === 0 ? t.common.free : formatPrice(summary.shippingFee)}
                </span>
              </div>
            </div>

            <div className="pt-4 border-t border-white/[0.08] flex items-baseline justify-between">
              <span className="text-[15px] font-medium text-[#f5f2ea]">Total Due</span>
              <span className="font-mono text-[22px] font-semibold text-[#d4af37] tabular-nums">
                {formatPrice(summary.total)}
              </span>
            </div>

            <p className="flex items-center justify-center gap-1.5 text-[12px] text-[#8d887e]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#d4af37]" />
              Unique order reference issued immediately
            </p>
          </aside>
        </div>
      </div>
    </div>
  );
};
