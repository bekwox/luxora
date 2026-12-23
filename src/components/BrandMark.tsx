import React from 'react';

interface BrandMarkProps {
  compact?: boolean;
  onClick?: () => void;
}

export const BrandMark: React.FC<BrandMarkProps> = ({ compact = false, onClick }) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-[#d4af37]"
      aria-label="LUXORA Home"
    >
      <svg
        width="26"
        height="26"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 transition-transform duration-300 group-hover:scale-105"
        aria-hidden="true"
      >
        <path
          d="M16 2.5L29.5 16L16 29.5L2.5 16L16 2.5Z"
          stroke="#D4AF37"
          strokeWidth="1.25"
        />
        <path
          d="M16 7.5L24.5 16L16 24.5L7.5 16L16 7.5Z"
          stroke="#D4AF37"
          strokeWidth="0.75"
          strokeOpacity="0.45"
        />
        <path d="M12.5 11.5V20.5H20" stroke="#F5F2EA" strokeWidth="1.4" strokeLinecap="square" />
      </svg>
      {!compact && (
        <span className="font-display text-[22px] font-semibold tracking-[0.22em] text-[#f5f2ea] leading-none">
          LUXORA
        </span>
      )}
    </button>
  );
};
