import React, { useState } from 'react';
import { ArtworkVariant } from '../types/store';

interface ProductArtworkProps {
  image?: string;
  artworkKey: ArtworkVariant;
  alt: string;
  className?: string;
}

/**
 * Renders the product's studio photograph with graceful fallback to a bespoke
 * brushed-gold architectural line-art studio render for secondary catalog items.
 */
export const ProductArtwork: React.FC<ProductArtworkProps> = ({
  image,
  artworkKey,
  alt,
  className = '',
}) => {
  const [failed, setFailed] = useState(false);

  if (image && !failed) {
    return (
      <div className={`relative w-full h-full bg-[#121212] overflow-hidden ${className}`}>
        <img
          src={image}
          alt={alt}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setFailed(true)}
          className="w-full h-full object-cover object-center transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]"
        />
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent"
          aria-hidden="true"
        />
      </div>
    );
  }

  return (
    <div
      className={`relative w-full h-full flex items-center justify-center overflow-hidden bg-[#121212] ${className}`}
      role="img"
      aria-label={alt}
    >
      {/* Subtle studio overhead spotlight */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 34%, rgba(212,175,55,0.14) 0%, rgba(20,20,20,0.4) 48%, rgba(9,9,9,0.9) 100%)',
        }}
        aria-hidden="true"
      />
      {/* Hairline pedestal */}
      <div
        className="pointer-events-none absolute bottom-[18%] left-1/2 -translate-x-1/2 w-[54%] h-[1px] bg-gradient-to-r from-transparent via-[#d4af37]/35 to-transparent"
        aria-hidden="true"
      />
      <svg
        viewBox="0 0 180 180"
        fill="none"
        className="relative w-[68%] h-[68%] transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06]"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id={`g-${artworkKey}`} x1="20" y1="20" x2="160" y2="160" gradientUnits="userSpaceOnUse">
            <stop stopColor="#F3DC8A" />
            <stop offset="0.55" stopColor="#D4AF37" />
            <stop offset="1" stopColor="#8F6E1B" />
          </linearGradient>
        </defs>
        {renderSilhouette(artworkKey, `url(#g-${artworkKey})`)}
      </svg>
    </div>
  );
};

function renderSilhouette(key: ArtworkVariant, stroke: string) {
  switch (key) {
    case 'laptop':
      return (
        <>
          <rect x="34" y="48" width="112" height="72" rx="6" fill="#0d0d0d" stroke={stroke} strokeWidth="2.2" />
          <rect x="41" y="55" width="98" height="58" rx="2" fill="#171717" stroke="#d4af37" strokeOpacity="0.28" strokeWidth="1" />
          <path d="M20 128H160L152 138H28L20 128Z" fill="#161616" stroke={stroke} strokeWidth="2" />
          <rect x="74" y="128" width="32" height="4" rx="2" fill="#d4af37" fillOpacity="0.5" />
          <circle cx="90" cy="51.5" r="1.4" fill="#d4af37" />
        </>
      );
    case 'keyboard':
      return (
        <>
          <rect x="24" y="64" width="132" height="56" rx="7" fill="#0e0e0e" stroke={stroke} strokeWidth="2.2" />
          {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <rect key={`r1-${i}`} x={33 + i * 13} y="73" width="9" height="9" rx="1.5" fill="#1c1c1c" stroke="#d4af37" strokeOpacity="0.45" strokeWidth="0.9" />
          ))}
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
            <rect key={`r2-${i}`} x={37 + i * 13.5} y="86" width="9.5" height="9" rx="1.5" fill="#1c1c1c" stroke="#d4af37" strokeOpacity="0.45" strokeWidth="0.9" />
          ))}
          <rect x="52" y="99" width="76" height="9" rx="2" fill="#1a1a1a" stroke={stroke} strokeWidth="1.2" />
          <circle cx="144" cy="77" r="4" fill="#d4af37" fillOpacity="0.7" />
        </>
      );
    case 'speaker':
      return (
        <>
          <ellipse cx="90" cy="94" rx="46" ry="44" fill="#101010" stroke={stroke} strokeWidth="2.2" />
          <ellipse cx="90" cy="94" rx="34" ry="32" fill="#151515" stroke="#d4af37" strokeOpacity="0.35" strokeWidth="1.2" />
          <circle cx="90" cy="94" r="14" fill="#0b0b0b" stroke={stroke} strokeWidth="1.8" />
          <circle cx="90" cy="94" r="4" fill="#d4af37" />
          <path d="M58 136L52 146M122 136L128 146" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" />
        </>
      );
    case 'camera':
      return (
        <>
          <rect x="28" y="60" width="124" height="74" rx="10" fill="#101010" stroke={stroke} strokeWidth="2.2" />
          <path d="M58 60L64 47H102L108 60" fill="#161616" stroke={stroke} strokeWidth="2" />
          <rect x="38" y="51" width="16" height="9" rx="2" fill="#d4af37" fillOpacity="0.65" />
          <circle cx="94" cy="97" r="28" fill="#0a0a0a" stroke={stroke} strokeWidth="2.2" />
          <circle cx="94" cy="97" r="19" fill="#141414" stroke="#d4af37" strokeOpacity="0.5" strokeWidth="1.2" />
          <circle cx="94" cy="97" r="10" fill="#090909" stroke="#d4af37" strokeOpacity="0.3" strokeWidth="1" />
          <circle cx="88" cy="91" r="2.5" fill="#f3dc8a" fillOpacity="0.5" />
          <rect x="128" y="72" width="12" height="8" rx="1.5" stroke="#d4af37" strokeWidth="1.2" />
        </>
      );
    case 'blazer':
      return (
        <>
          <path d="M62 42L90 54L118 42L142 62L134 140H46L38 62L62 42Z" fill="#111111" stroke={stroke} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M62 42L90 98L118 42" stroke={stroke} strokeWidth="2" strokeLinejoin="round" />
          <path d="M62 42L75 74L90 66M118 42L105 74L90 66" stroke="#d4af37" strokeOpacity="0.55" strokeWidth="1.4" />
          <circle cx="83" cy="108" r="2.6" fill="#d4af37" />
          <circle cx="97" cy="108" r="2.6" fill="#d4af37" />
          <circle cx="83" cy="122" r="2.6" fill="#d4af37" />
          <circle cx="97" cy="122" r="2.6" fill="#d4af37" />
        </>
      );
    case 'clutch':
      return (
        <>
          <rect x="30" y="66" width="120" height="66" rx="8" fill="#101010" stroke={stroke} strokeWidth="2.2" />
          <path d="M30 76L90 108L150 76" stroke={stroke} strokeWidth="2" strokeLinejoin="round" />
          <rect x="81" y="99" width="18" height="12" rx="2" fill="#d4af37" fillOpacity="0.85" />
          <path d="M50 66C50 48 130 48 130 66" stroke="#d4af37" strokeOpacity="0.4" strokeWidth="1.4" strokeDasharray="3 3" />
        </>
      );
    case 'heel':
      return (
        <>
          <path d="M34 128C48 128 60 112 74 96C84 85 96 68 104 60L116 66C106 86 98 112 96 128H34Z" fill="#121212" stroke={stroke} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M96 128L128 128C144 128 150 120 144 114L114 100" fill="#121212" stroke={stroke} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M40 128V142M54 128V142" stroke={stroke} strokeWidth="3" strokeLinecap="round" />
          <rect x="34" y="138" width="114" height="2" rx="1" fill="#d4af37" fillOpacity="0.45" />
        </>
      );
    case 'serum':
      return (
        <>
          <rect x="64" y="76" width="52" height="68" rx="10" fill="#121212" stroke={stroke} strokeWidth="2.2" />
          <rect x="74" y="92" width="32" height="36" rx="3" fill="#d4af37" fillOpacity="0.12" stroke="#d4af37" strokeOpacity="0.45" strokeWidth="1" />
          <rect x="76" y="60" width="28" height="16" rx="2" fill="#1a1a1a" stroke={stroke} strokeWidth="2" />
          <path d="M82 60V46C82 39 98 39 98 46V60" fill="#0d0d0d" stroke={stroke} strokeWidth="2" />
          <line x1="80" y1="108" x2="100" y2="108" stroke="#d4af37" strokeOpacity="0.7" strokeWidth="1.2" />
          <line x1="84" y1="115" x2="96" y2="115" stroke="#d4af37" strokeOpacity="0.4" strokeWidth="1" />
        </>
      );
    case 'lamp':
      return (
        <>
          <path d="M44 76C44 48 136 48 136 76H44Z" fill="#141414" stroke={stroke} strokeWidth="2.2" />
          <ellipse cx="90" cy="76" rx="46" ry="6" fill="#d4af37" fillOpacity="0.18" />
          <path d="M90 76V128" stroke={stroke} strokeWidth="2.4" />
          <path d="M62 138H118L114 128H66L62 138Z" fill="#101010" stroke={stroke} strokeWidth="2" />
          <circle cx="90" cy="133" r="2.2" fill="#d4af37" />
        </>
      );
    case 'vase':
      return (
        <>
          <path d="M74 44H106C106 60 124 72 122 104C120 126 108 140 90 140C72 140 60 126 58 104C56 72 74 60 74 44Z" fill="#121212" stroke={stroke} strokeWidth="2.2" />
          <ellipse cx="90" cy="44" rx="16" ry="4" fill="#181818" stroke={stroke} strokeWidth="2" />
          <path d="M66 96C80 102 100 102 114 96" stroke="#d4af37" strokeOpacity="0.45" strokeWidth="1.4" />
        </>
      );
    case 'dumbbell':
      return (
        <>
          <rect x="64" y="84" width="52" height="12" rx="4" fill="#181818" stroke={stroke} strokeWidth="2" />
          <polygon points="32,74 46,60 64,74 64,106 46,120 32,106" fill="#101010" stroke={stroke} strokeWidth="2.2" strokeLinejoin="round" />
          <polygon points="116,74 134,60 148,74 148,106 134,120 116,106" fill="#101010" stroke={stroke} strokeWidth="2.2" strokeLinejoin="round" />
          <line x1="76" y1="84" x2="76" y2="96" stroke="#d4af37" strokeOpacity="0.45" strokeWidth="1" />
          <line x1="104" y1="84" x2="104" y2="96" stroke="#d4af37" strokeOpacity="0.45" strokeWidth="1" />
        </>
      );
    case 'chess':
      return (
        <>
          <path d="M36 130L90 106L144 130L90 150L36 130Z" fill="#111111" stroke={stroke} strokeWidth="2" />
          <path d="M78 122H102L96 86L100 72H80L84 86L78 122Z" fill="#151515" stroke={stroke} strokeWidth="2.2" strokeLinejoin="round" />
          <circle cx="90" cy="60" r="8" fill="#151515" stroke={stroke} strokeWidth="2.2" />
          <path d="M90 43V52M85.5 47.5H94.5" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
        </>
      );
    case 'drone':
      return (
        <>
          <ellipse cx="90" cy="92" rx="18" ry="12" fill="#151515" stroke={stroke} strokeWidth="2.2" />
          <path d="M76 86L44 66M104 86L136 66M76 98L44 118M104 98L136 118" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" />
          <ellipse cx="44" cy="66" rx="18" ry="5" stroke="#d4af37" strokeOpacity="0.7" strokeWidth="1.4" />
          <ellipse cx="136" cy="66" rx="18" ry="5" stroke="#d4af37" strokeOpacity="0.7" strokeWidth="1.4" />
          <ellipse cx="44" cy="118" rx="18" ry="5" stroke="#d4af37" strokeOpacity="0.7" strokeWidth="1.4" />
          <ellipse cx="136" cy="118" rx="18" ry="5" stroke="#d4af37" strokeOpacity="0.7" strokeWidth="1.4" />
          <circle cx="90" cy="92" r="5" fill="#d4af37" />
        </>
      );
    case 'sunglasses':
      return (
        <>
          <rect x="28" y="72" width="52" height="36" rx="12" fill="#111111" stroke={stroke} strokeWidth="2.4" />
          <rect x="100" y="72" width="52" height="36" rx="12" fill="#111111" stroke={stroke} strokeWidth="2.4" />
          <path d="M80 86C85 80 95 80 100 86" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" />
          <path d="M38 80L64 102M110 80L136 102" stroke="#d4af37" strokeOpacity="0.35" strokeWidth="1.4" />
        </>
      );
    case 'bracelet':
      return (
        <>
          <path d="M126 70C140 82 140 108 122 122C102 138 64 136 48 118C34 102 36 78 52 66C66 56 88 54 106 60" stroke={stroke} strokeWidth="10" strokeLinecap="round" />
          <path d="M126 70C140 82 140 108 122 122C102 138 64 136 48 118C34 102 36 78 52 66C66 56 88 54 106 60" stroke="#090909" strokeWidth="3.5" strokeLinecap="round" strokeOpacity="0.25" />
        </>
      );
    case 'scarf':
      return (
        <>
          <path d="M46 56C68 38 112 38 134 56C148 74 128 112 90 132C52 112 32 74 46 56Z" fill="#121212" stroke={stroke} strokeWidth="2.2" />
          <path d="M62 66C76 54 104 54 118 66C124 80 112 100 90 114C68 100 56 80 62 66Z" stroke="#d4af37" strokeOpacity="0.45" strokeWidth="1.4" />
          <path d="M62 120L52 144M118 120L128 144" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
        </>
      );
    case 'pen':
      return (
        <>
          <path d="M128 42L138 52L76 114L52 128L66 104L128 42Z" fill="#131313" stroke={stroke} strokeWidth="2.2" strokeLinejoin="round" />
          <line x1="112" y1="58" x2="122" y2="68" stroke={stroke} strokeWidth="1.8" />
          <line x1="52" y1="128" x2="64" y2="116" stroke="#d4af37" strokeWidth="1.4" />
          <circle cx="66" cy="114" r="1.8" fill="#d4af37" />
        </>
      );
    case 'travelcase':
      return (
        <>
          <rect x="52" y="54" width="76" height="84" rx="10" fill="#111111" stroke={stroke} strokeWidth="2.2" />
          <path d="M74 54V38C74 34 106 34 106 38V54" stroke={stroke} strokeWidth="2" />
          <line x1="68" y1="64" x2="68" y2="128" stroke="#d4af37" strokeOpacity="0.35" strokeWidth="1.4" />
          <line x1="90" y1="64" x2="90" y2="128" stroke="#d4af37" strokeOpacity="0.35" strokeWidth="1.4" />
          <line x1="112" y1="64" x2="112" y2="128" stroke="#d4af37" strokeOpacity="0.35" strokeWidth="1.4" />
          <circle cx="66" cy="144" r="4.5" fill="#181818" stroke={stroke} strokeWidth="1.8" />
          <circle cx="114" cy="144" r="4.5" fill="#181818" stroke={stroke} strokeWidth="1.8" />
        </>
      );
    case 'smartring':
      return (
        <>
          <ellipse cx="90" cy="92" rx="40" ry="38" fill="none" stroke={stroke} strokeWidth="10" />
          <ellipse cx="90" cy="92" rx="40" ry="38" fill="none" stroke="#f3dc8a" strokeWidth="1" strokeOpacity="0.55" />
          <circle cx="90" cy="128" r="2.2" fill="#d4af37" />
        </>
      );
    case 'smartphone':
      return (
        <>
          <rect x="58" y="34" width="64" height="114" rx="11" fill="#101010" stroke={stroke} strokeWidth="2.4" />
          <rect x="64" y="42" width="52" height="98" rx="6" fill="#161616" stroke="#d4af37" strokeOpacity="0.28" strokeWidth="1" />
          <rect x="69" y="48" width="22" height="32" rx="6" fill="#0d0d0d" stroke={stroke} strokeWidth="1.4" />
          <circle cx="80" cy="56" r="3.5" fill="#d4af37" fillOpacity="0.7" />
          <circle cx="80" cy="68" r="3.5" fill="#d4af37" fillOpacity="0.7" />
        </>
      );
    case 'headphones':
      return (
        <>
          <path d="M44 96C44 58 136 58 136 96" stroke={stroke} strokeWidth="6" strokeLinecap="round" />
          <rect x="34" y="88" width="22" height="44" rx="10" fill="#121212" stroke={stroke} strokeWidth="2.2" />
          <rect x="124" y="88" width="22" height="44" rx="10" fill="#121212" stroke={stroke} strokeWidth="2.2" />
        </>
      );
    case 'watch':
      return (
        <>
          <rect x="76" y="28" width="28" height="28" rx="4" fill="#141414" stroke={stroke} strokeWidth="1.8" />
          <rect x="76" y="124" width="28" height="28" rx="4" fill="#141414" stroke={stroke} strokeWidth="1.8" />
          <circle cx="90" cy="90" r="36" fill="#101010" stroke={stroke} strokeWidth="2.8" />
          <path d="M90 90V70M90 90L106 98" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="90" cy="90" r="3" fill="#d4af37" />
        </>
      );
    case 'chair':
      return (
        <>
          <path d="M56 54C56 44 124 44 124 54L130 98H50L56 54Z" fill="#131313" stroke={stroke} strokeWidth="2.2" strokeLinejoin="round" />
          <rect x="44" y="96" width="92" height="16" rx="5" fill="#181818" stroke={stroke} strokeWidth="2.2" />
          <path d="M58 112L46 146M122 112L134 146M66 112L64 134M114 112L116 134" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" />
        </>
      );
    case 'console':
      return (
        <>
          <path d="M48 92C48 76 62 66 78 66H102C118 66 132 76 132 92L138 122C140 134 126 140 116 130L106 116H74L64 130C54 140 40 134 42 122L48 92Z" fill="#121212" stroke={stroke} strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M72 86V102M64 94H80" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
          <circle cx="110" cy="87" r="3" fill="#d4af37" />
          <circle cx="118" cy="94" r="3" fill="#f3dc8a" />
          <circle cx="110" cy="101" r="3" fill="#d4af37" />
          <circle cx="102" cy="94" r="3" fill="#f3dc8a" />
        </>
      );
    default:
      return (
        <>
          <rect x="46" y="50" width="88" height="88" rx="12" fill="#121212" stroke={stroke} strokeWidth="2" />
          <path d="M90 70L110 94L90 118L70 94L90 70Z" stroke={stroke} strokeWidth="1.8" />
        </>
      );
  }
}
