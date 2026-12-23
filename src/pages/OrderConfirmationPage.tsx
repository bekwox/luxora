import React from 'react';
import { CheckCircle2, Printer } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductArtwork } from '../components/ProductArtwork';

interface OrderConfirmationPageProps {
  orderNumber: string;
}

export const OrderConfirmationPage: React.FC<OrderConfirmationPageProps> = ({ orderNumber }) => {
  const { state, navigate, formatPrice, t } = useStore();
  const order = state.orders.find((o) => o.orderNumber === orderNumber);

  if (!order) {
    return (
      <div className="bg-[#090909] min-h-[65vh] flex flex-col items-center justify-center px-6 py-20 text-center">
        <h1 className="font-display text-[36px] text-[#f5f2ea]">Order Reference Not Found</h1>
        <p className="text-[14px] text-[#9e998e] mt-2">Check your order history inside your account.</p>
        <button
          type="button"
          onClick={() => navigate({ page: 'shop' })}
          className="mt-6 px-7 py-3 rounded-[4px] gold-gradient-bg text-[#090909] text-[12px] font-semibold tracking-[0.1em] uppercase cursor-pointer"
        >
          Continue Shopping
        </button>
      </div>
    );
  }

  return (
    <div className="bg-[#090909] min-h-screen py-12 sm:py-16">
      <div className="max-w-[820px] mx-auto px-4 sm:px-6">
        <div className="p-7 sm:p-10 rounded-[8px] bg-[#141414] border border-[#d4af37]/30 space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/[0.08]">
            <div>
              <div className="inline-flex items-center gap-2 text-[#d4af37] text-[12px] tracking-[0.14em] uppercase mb-2">
                <CheckCircle2 className="w-4 h-4" />
                Order Confirmed
              </div>
              <h1 className="font-display text-[34px] sm:text-[42px] font-semibold text-[#f5f2ea] leading-tight">
                Thank You, {order.shipping.fullName.split(' ')[0]}
              </h1>
              <p className="text-[13px] text-[#9e998e] mt-1">
                Order Reference{' '}
                <span className="font-mono text-[#d4af37]">{order.orderNumber}</span> ·{' '}
                {new Date(order.createdAt).toLocaleDateString()}
              </p>
            </div>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 h-10 px-4 rounded-[4px] border border-white/15 text-[#f5f2ea] text-[12px] hover:border-[#d4af37]/60 cursor-pointer self-start"
            >
              <Printer className="w-4 h-4" />
              Print Receipt
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-[13px]">
            <div>
              <h2 className="text-[11px] uppercase tracking-[0.14em] text-[#d4af37] mb-2">
                Delivery Address
              </h2>
              <p className="text-[#f5f2ea] font-medium">{order.shipping.fullName}</p>
              <p className="text-[#a39e93] mt-0.5">{order.shipping.address}</p>
              <p className="text-[#a39e93]">
                {order.shipping.city}{order.shipping.district ? `, ${order.shipping.district}` : ''}
              </p>
              <p className="text-[#a39e93] mt-1 tabular-nums">{order.shipping.phone}</p>
              {order.shipping.instructions && (
                <p className="text-[#8d887e] mt-2 italic">“{order.shipping.instructions}”</p>
              )}
            </div>
            <div>
              <h2 className="text-[11px] uppercase tracking-[0.14em] text-[#d4af37] mb-2">
                Payment & Status
              </h2>
              <p className="text-[#f5f2ea] font-medium">Cash on Delivery (COD)</p>
              <p className="text-[#a39e93] mt-0.5 capitalize">
                Delivery Tier: {order.shipping.deliveryMethod || 'standard'}
              </p>
              <p className="text-[#a39e93] mt-0.5">Payment Status: {order.paymentStatus}</p>
              <p className="text-[#a39e93] mt-0.5">Fulfillment Status: {order.status}</p>
            </div>
          </div>

          <div className="pt-6 border-t border-white/[0.08] space-y-4">
            <h2 className="text-[11px] uppercase tracking-[0.14em] text-[#d4af37]">Items Ordered</h2>
            {order.items.map((item, idx) => (
              <div key={`${item.productId}-${idx}`} className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-[4px] overflow-hidden shrink-0">
                  <ProductArtwork image={item.image} artworkKey={item.artworkKey} alt={item.name} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[14px] font-medium text-[#f5f2ea] truncate">{item.name}</p>
                  <p className="text-[12px] text-[#8d887e]">
                    {item.variant} · Qty {item.quantity}
                  </p>
                </div>
                <span className="font-mono text-[14px] font-medium text-[#f5f2ea] tabular-nums">
                  {formatPrice(item.price * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="pt-6 border-t border-white/[0.08] space-y-2 text-[14px]">
            <div className="flex justify-between text-[#a39e93]">
              <span>Subtotal</span>
              <span className="font-mono tabular-nums text-[#f5f2ea]">{formatPrice(order.subtotal)}</span>
            </div>
            {order.discount > 0 && (
              <div className="flex justify-between text-emerald-400">
                <span>Discount {order.promoCode ? `(${order.promoCode})` : ''}</span>
                <span className="font-mono tabular-nums">−{formatPrice(order.discount)}</span>
              </div>
            )}
            <div className="flex justify-between text-[#a39e93]">
              <span>Delivery</span>
              <span className="font-mono tabular-nums text-[#f5f2ea]">
                {order.shippingFee === 0 ? t.common.free : formatPrice(order.shippingFee)}
              </span>
            </div>
            <div className="pt-3 border-t border-white/[0.08] flex justify-between items-baseline">
              <span className="text-[15px] font-medium text-[#f5f2ea]">Total Due on Delivery</span>
              <span className="font-mono text-[22px] font-semibold text-[#d4af37] tabular-nums">
                {formatPrice(order.total)}
              </span>
            </div>
          </div>

          <div className="pt-4 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => navigate({ page: 'shop' })}
              className="px-7 py-3 rounded-[4px] gold-gradient-bg text-[#090909] text-[12px] font-semibold tracking-[0.1em] uppercase cursor-pointer"
            >
              Continue Shopping
            </button>
            <button
              type="button"
              onClick={() => navigate({ page: 'account', tab: 'orders' })}
              className="px-7 py-3 rounded-[4px] border border-white/15 text-[#f5f2ea] text-[12px] font-semibold tracking-[0.1em] uppercase hover:border-[#d4af37]/60 cursor-pointer"
            >
              View Order History
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
