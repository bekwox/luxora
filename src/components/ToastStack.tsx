import React from 'react';
import { Check, Info, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const ToastStack: React.FC = () => {
  const { toasts, dismissToast } = useStore();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-20 lg:bottom-6 right-4 sm:right-6 z-50 flex flex-col gap-2 max-w-[340px] w-[calc(100vw-2rem)] pointer-events-none"
      aria-live="polite"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-[6px] bg-[#141414]/96 backdrop-blur-md border border-[#d4af37]/35 shadow-2xl animate-toast-in"
        >
          <span
            className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 ${
              toast.tone === 'error'
                ? 'bg-rose-500/20 text-rose-400'
                : toast.tone === 'success'
                ? 'bg-emerald-500/20 text-emerald-400'
                : 'bg-[#d4af37]/15 text-[#d4af37]'
            }`}
          >
            {toast.tone === 'success' ? (
              <Check className="w-3.5 h-3.5" />
            ) : (
              <Info className="w-3.5 h-3.5" />
            )}
          </span>
          <p className="text-[13px] text-[#f5f2ea] flex-1 leading-snug">{toast.message}</p>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            aria-label="Dismiss notification"
            className="text-[#78746c] hover:text-[#f5f2ea] cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
};
