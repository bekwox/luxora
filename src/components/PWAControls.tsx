import React, { useState } from 'react';
import { Download, WifiOff, X } from 'lucide-react';
import { useOnlineStatus, usePWAInstall } from '../hooks/usePWA';
import { useStore } from '../context/StoreContext';

export const PWAInstallButton: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const { t } = useStore();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className={`inline-flex items-center gap-1.5 rounded-[4px] border border-[#d4af37]/40 text-[#d4af37] hover:bg-[#d4af37]/10 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
          compact ? 'h-8 px-2.5 text-[11px]' : 'h-9 px-3.5 text-[12px]'
        }`}
      >
        <Download className="w-3.5 h-3.5" />
        <span>{t.pwa.installApp}</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={`inline-flex items-center gap-1.5 rounded-[4px] border border-white/15 text-[#c9c4b8] hover:border-[#d4af37]/50 hover:text-[#d4af37] transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
            compact ? 'h-8 px-2.5 text-[11px]' : 'h-9 px-3.5 text-[12px]'
          }`}
        >
          <Download className="w-3.5 h-3.5" />
          <span>{t.pwa.installIos}</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4" role="dialog" aria-modal="true">
            <div className="w-full max-w-[360px] p-6 rounded-[8px] bg-[#141414] border border-[#d4af37]/30 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-[24px] font-semibold text-[#f5f2ea]">
                  {t.pwa.iosTitle}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  className="text-[#9e998e] hover:text-[#f5f2ea] cursor-pointer"
                  aria-label="Close"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-[13px] text-[#c9c4b8] leading-relaxed">{t.pwa.iosSteps}</p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="w-full py-2.5 rounded-[4px] gold-gradient-bg text-[#090909] text-[12px] font-semibold uppercase tracking-[0.08em] cursor-pointer"
              >
                {t.common.close}
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  const { t } = useStore();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-20 lg:bottom-5 left-4 z-50 flex items-center gap-2.5 px-3.5 py-2 rounded-[5px] bg-[#171717] border border-amber-400/50 text-[12px] text-amber-300 shadow-2xl"
    >
      <WifiOff className="w-3.5 h-3.5 shrink-0" />
      <span>{t.pwa.offlineNotice}</span>
    </div>
  );
};
