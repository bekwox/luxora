import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, Loader2, Send, ShoppingBag, Sparkles, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductArtwork } from './ProductArtwork';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'error';
  text: string;
  recommendedIds?: string[];
}

export const AssistantDrawer: React.FC = () => {
  const {
    state,
    isAssistantOpen,
    setAssistantOpen,
    addToCart,
    navigate,
    formatPrice,
    t,
  } = useStore();

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [statusError, setStatusError] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isAssistantOpen) return;
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading, isAssistantOpen]);

  useEffect(() => {
    if (!isAssistantOpen) return;
    fetch('/api/assistant/status')
      .then(async (res) => {
        if (!res.ok) throw new Error('Status unavailable');
        return (await res.json()) as { available?: boolean; configured?: boolean };
      })
      .then((data) => {
        const isReady = Boolean(data.available ?? data.configured);
        if (!isReady) {
          setStatusError(
            'Live AI Concierge requires GEMINI_API_KEY configured on the server. No simulated replies are shown.'
          );
        } else {
          setStatusError(null);
        }
      })
      .catch(() => {
        setStatusError('Unable to reach the assistant service right now.');
      });
  }, [isAssistantOpen]);

  if (!isAssistantOpen) return null;

  const sendMessage = async (rawQuery: string) => {
    const query = rawQuery.trim();
    if (!query || loading) return;
    setInput('');
    const userMsg: ChatMessage = { id: `u-${Date.now()}`, role: 'user', text: query };
    setMessages((prev) => [...prev, userMsg]);
    setLoading(true);

    try {
      const catalog = state.products.map((p) => ({
        id: p.id,
        name: p.name,
        brand: p.brand,
        category: p.categorySlug,
        priceUsd: p.price,
        oldPriceUsd: p.oldPrice,
        stock: p.stock,
        rating: p.rating,
        description: p.description || p.shortNote,
        specs: (p.specs || []).map((s) => `${s.label}: ${s.value}`).join(', '),
      }));

      const history = messages
        .filter((m) => m.role !== 'error')
        .slice(-6)
        .map((m) => ({ role: m.role === 'user' ? 'user' : 'assistant', text: m.text }));

      const res = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: query,
          language: state.locale,
          currency: state.currency,
          history,
          catalog,
        }),
      });

      const contentType = res.headers.get('content-type') || '';
      const data = contentType.includes('application/json') ? await res.json() : {};
      if (!res.ok) {
        setMessages((prev) => [
          ...prev,
          {
            id: `e-${Date.now()}`,
            role: 'error',
            text: data.error || t.assistant.unavailableTitle,
          },
        ]);
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: data.reply || '',
          recommendedIds: Array.isArray(data.recommendedProductIds)
            ? data.recommendedProductIds
            : [],
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'error',
          text: 'Network error while contacting the concierge service.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-xs"
      onClick={() => setAssistantOpen(false)}
    >
      <aside
        role="dialog"
        aria-label={t.assistant.title}
        className="w-full max-w-md h-full bg-[#0e0e0e] border-l border-[#d4af37]/25 flex flex-col shadow-[0_0_80px_rgba(0,0,0,0.85)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 border-b border-white/10 flex items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-[#d4af37]">
              <Sparkles className="h-4 w-4" />
              <h2 className="font-display text-2xl text-[#f5f2ea]">{t.assistant.title}</h2>
            </div>
            <p className="text-xs text-[#9e998e]">{t.assistant.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={() => setAssistantOpen(false)}
            aria-label={t.common.close}
            className="h-9 w-9 flex items-center justify-center border border-white/15 text-[#c8c2b7] hover:border-[#d4af37] hover:text-[#d4af37] transition-colors cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Status Warning when unconfigured */}
        {statusError && (
          <div className="mx-5 mt-4 p-3.5 bg-amber-500/10 border border-amber-400/30 flex items-start gap-2.5 text-xs text-amber-200">
            <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-amber-400" />
            <span>{statusError}</span>
          </div>
        )}

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-5 py-5 space-y-4">
          <div className="p-4 bg-[#161616] border border-white/10 text-sm text-[#cfc9be] leading-relaxed">
            {t.assistant.welcome}
          </div>

          {messages.length === 0 && (
            <div className="space-y-2">
              {[t.assistant.suggestion1, t.assistant.suggestion2, t.assistant.suggestion3].map(
                (prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => sendMessage(prompt)}
                    className="w-full text-left px-4 py-2.5 bg-[#141414] border border-white/10 text-xs text-[#d4af37] hover:border-[#d4af37]/60 hover:bg-[#d4af37]/5 transition-colors cursor-pointer"
                  >
                    {prompt}
                  </button>
                )
              )}
            </div>
          )}

          {messages.map((msg) => (
            <div key={msg.id} className="space-y-2.5">
              <div
                className={`p-3.5 text-sm leading-relaxed ${
                  msg.role === 'user'
                    ? 'ml-8 bg-[#d4af37]/15 border border-[#d4af37]/30 text-[#f5f2ea]'
                    : msg.role === 'error'
                    ? 'bg-rose-500/10 border border-rose-400/30 text-rose-200'
                    : 'mr-4 bg-[#161616] border border-white/10 text-[#dfd9ce]'
                }`}
              >
                {msg.text}
              </div>

              {msg.recommendedIds && msg.recommendedIds.length > 0 && (
                <div className="space-y-2 mr-2">
                  {msg.recommendedIds.map((id) => {
                    const product = state.products.find((p) => p.id === id);
                    if (!product) return null;
                    return (
                      <div
                        key={id}
                        className="flex items-center gap-3 p-2.5 bg-[#141414] border border-[#d4af37]/20 hover:border-[#d4af37]/50 transition-colors"
                      >
                        <div className="h-14 w-14 shrink-0 overflow-hidden bg-[#090909]">
                          <ProductArtwork
                            image={product.image}
                            artworkKey={product.artworkKey}
                            alt={product.name}
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-medium text-[#f5f2ea] truncate">
                            {product.name}
                          </p>
                          <p className="text-[11px] font-mono text-[#f3d98b] tabular-nums">
                            {formatPrice(product.price)}
                          </p>
                          <div className="flex items-center gap-3 mt-1">
                            <button
                              type="button"
                              onClick={() => {
                                setAssistantOpen(false);
                                navigate({ page: 'product', id: product.id });
                              }}
                              className="text-[10px] uppercase tracking-[0.16em] text-[#b4aea2] hover:text-[#d4af37] cursor-pointer"
                            >
                              {t.assistant.viewItem}
                            </button>
                            <button
                              type="button"
                              disabled={product.stock <= 0}
                              onClick={() => addToCart(product.id, product.variants[0], 1, true)}
                              className="text-[10px] uppercase tracking-[0.16em] text-[#d4af37] hover:text-[#f3d98b] flex items-center gap-1 disabled:opacity-40 cursor-pointer"
                            >
                              <ShoppingBag className="h-3 w-3" />
                              {t.common.addToBag}
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="flex items-center gap-2 text-xs text-[#9e998e] px-2">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-[#d4af37]" />
              {t.assistant.thinking}
            </div>
          )}
          <div ref={endRef} />
        </div>

        {/* Input */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage(input);
          }}
          className="p-4 border-t border-white/10 bg-[#0b0b0b] flex gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t.assistant.placeholder}
            className="flex-1 bg-[#141414] border border-white/15 px-3.5 py-2.5 text-sm text-[#f5f2ea] placeholder:text-[#706c64] focus:outline-none focus:border-[#d4af37]"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            aria-label={t.assistant.send}
            className="px-4 bg-[#d4af37] text-[#090909] hover:bg-[#f3d98b] transition-colors disabled:opacity-40 cursor-pointer flex items-center justify-center"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </aside>
    </div>
  );
};
