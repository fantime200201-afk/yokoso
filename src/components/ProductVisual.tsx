import React, { useState } from 'react';
import { VisualKind } from '../types/store';

interface ProductVisualProps {
  kind: VisualKind;
  alt: string;
  customImageUrl?: string;
  className?: string;
}

const PHOTO_MAP: Partial<Record<VisualKind, string>> = {
  'photo-black-heel': '/src/assets/images/product_ladies_block_heel_1797219203471.jpg',
  'photo-red-wedge': '/src/assets/images/product_ladies_red_wedge_1797219203562.jpg',
  'photo-tan-sandal': '/src/assets/images/product_mens_leather_sandal_1797219202687.jpg',
  'photo-black-belt': '/src/assets/images/product_mens_leather_belt_1797219204587.jpg',
  'photo-formal-shoes': '/src/assets/images/product_mens_formal_shoes_1797219201858.jpg',
};

function GiftVoucherGraphic({ amount }: { amount: string }) {
  return (
    <div className="relative w-full h-full flex items-center justify-center p-2.5 bg-white select-none">
      <div className="relative w-full h-full rounded-sm overflow-hidden bg-gradient-to-br from-[#F10D2B] via-[#C80019] to-[#8F0010] text-white flex flex-col justify-between p-3 shadow-sm">
        <div className="flex items-center justify-between">
          <span className="font-[var(--font-script)] text-base leading-none text-white/95">
            Vibrant
          </span>
          <span className="text-[8px] font-semibold tracking-wider uppercase text-white/80">
            E-Voucher
          </span>
        </div>

        <div className="flex flex-col items-center justify-center my-auto">
          <div className="flex items-center gap-1.5 mb-1">
            <span className="inline-flex items-center justify-center w-6 h-6 rounded bg-[#F6B72B] text-[#8F0010] font-extrabold text-[10px] shadow-sm">
              GIFT
            </span>
            <span className="text-[9px] font-bold tracking-widest uppercase text-[#FFE082]">
              GIFT VOUCHER
            </span>
          </div>
          <div className="text-2xl sm:text-[26px] font-extrabold tracking-tight tabular-nums leading-none">
            ৳{amount}
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-white/20 pt-1.5 text-[7px] tracking-wider uppercase text-white/85">
          <span>Redeem Online &amp; In-Store</span>
          <span>vibrantbd.com</span>
        </div>
      </div>
    </div>
  );
}

export const ProductVisual: React.FC<ProductVisualProps> = ({
  kind,
  alt,
  customImageUrl,
  className = '',
}) => {
  const [imgError, setImgError] = useState(false);
  const photoSrc = customImageUrl?.trim() ? customImageUrl.trim() : PHOTO_MAP[kind];

  if (photoSrc && !imgError) {
    return (
      <div className={`w-full h-full flex items-center justify-center bg-white overflow-hidden ${className}`}>
        <img
          src={photoSrc}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="w-full h-full object-contain p-2 transition-transform duration-300 group-hover:scale-105"
        />
      </div>
    );
  }

  if (kind === 'svg-voucher-2000') return <GiftVoucherGraphic amount="2000" />;
  if (kind === 'svg-voucher-3000') return <GiftVoucherGraphic amount="3000" />;
  if (kind === 'svg-voucher-5000') return <GiftVoucherGraphic amount="5000" />;
  if (kind === 'svg-voucher-7500') return <GiftVoucherGraphic amount="7500" />;

  return (
    <div className={`w-full h-full flex items-center justify-center bg-white p-3 ${className}`}>
      <svg
        viewBox="0 0 280 200"
        className="w-full h-full max-h-full object-contain transition-transform duration-300 group-hover:scale-105"
        role="img"
        aria-label={alt}
      >
        <defs>
          <radialGradient id={`shadow-${kind}`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#000000" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
        </defs>

        <ellipse cx="140" cy="168" rx="95" ry="12" fill={`url(#shadow-${kind})`} />

        {kind === 'svg-blush-heel' && (
          <g>
            <path
              d="M42 136 C68 136, 98 128, 128 112 C154 98, 184 82, 206 72 L222 76 C225 96, 224 128, 224 152 L192 152 L188 114 C162 126, 134 146, 95 152 C68 156, 46 150, 38 143 C36 140, 38 136, 42 136 Z"
              fill="#E5B7B3"
              stroke="#C99793"
              strokeWidth="1.5"
            />
            <path d="M98 118 C122 104, 152 94, 178 96 L154 120 C128 132, 108 134, 98 118 Z" fill="#D49E9A" />
            <path d="M188 76 L192 48 L216 48 L218 76" fill="none" stroke="#D7A19D" strokeWidth="5" strokeLinecap="round" />
            <path d="M188 49 L222 49" stroke="#C7928E" strokeWidth="4" strokeLinecap="round" />
            <path d="M40 144 C78 156, 128 150, 176 126" fill="none" stroke="#8D6E63" strokeWidth="2.5" />
            <rect x="192" y="150" width="32" height="5" rx="1" fill="#4A3B38" />
          </g>
        )}

        {kind === 'svg-ivory-heel' && (
          <g>
            <path
              d="M46 135 C75 137, 105 129, 140 116 C172 104, 198 98, 218 104 L218 148 L200 148 L196 122 C164 129, 134 146, 94 150 C64 152, 46 145, 44 139 Z"
              fill="#F3EFE6"
              stroke="#D5CFC3"
              strokeWidth="1.5"
            />
            <path d="M84 114 C105 104, 132 105, 146 121 L120 132 C102 134, 88 128, 84 114 Z" fill="#EAE4D7" stroke="#CFC7B8" strokeWidth="1.2" />
            <path d="M95 110 L132 126 M106 107 L140 122 M100 128 L130 110" stroke="#C5BDB0" strokeWidth="1.2" />
            <rect x="199" y="146" width="19" height="4" fill="#5D534B" />
          </g>
        )}

        {(kind === 'svg-black-wedge' || kind === 'svg-tan-wedge') && (
          <g>
            <path
              d="M42 134 C82 134, 118 126, 152 106 L198 84 L220 92 L212 148 C154 153, 86 154, 42 145 Z"
              fill={kind === 'svg-black-wedge' ? '#232326' : '#A97852'}
            />
            <path
              d="M44 143 C96 151, 156 150, 212 145 L216 122 C164 135, 102 142, 44 138 Z"
              fill={kind === 'svg-black-wedge' ? '#18181A' : '#C2966E'}
            />
            <path d="M180 92 L226 68 C232 66, 234 72, 228 77 L206 94" fill="none" stroke={kind === 'svg-black-wedge' ? '#2B2B2E' : '#9B6B46'} strokeWidth="6" strokeLinecap="round" />
            <rect x="218" y="69" width="8" height="6" rx="1" fill="#D4AF37" />
          </g>
        )}

        {kind === 'svg-green-mule' && (
          <g>
            <path
              d="M46 132 C84 136, 128 128, 178 118 C198 114, 218 118, 224 128 L224 150 L200 150 L196 134 C150 144, 96 150, 48 144 C42 142, 42 135, 46 132 Z"
              fill="#114B35"
            />
            <path d="M52 128 C78 106, 122 102, 150 120 L142 134 C104 140, 70 138, 52 128 Z" fill="#0B3B28" />
            <path d="M74 122 Q95 110 116 122 Q100 130 74 122 Z" fill="none" stroke="#E0B654" strokeWidth="2" />
            <circle cx="95" cy="119" r="3" fill="#E0B654" />
            <circle cx="110" cy="121" r="2.2" fill="#E0B654" />
            <circle cx="80" cy="121" r="2.2" fill="#E0B654" />
            <rect x="200" y="148" width="24" height="4" fill="#2A231E" />
          </g>
        )}

        {(kind === 'svg-brown-double-sandal' || kind === 'svg-black-cross-sandal' || kind === 'svg-black-buckle-sandal') && (
          <g>
            <path
              d="M36 132 C74 142, 174 144, 236 128 C244 126, 246 138, 236 144 C172 160, 74 158, 36 146 C30 143, 30 130, 36 132 Z"
              fill={kind === 'svg-brown-double-sandal' ? '#3B281E' : '#1E1E22'}
            />
            <path
              d="M40 128 C78 136, 172 138, 232 123 C220 116, 165 118, 92 118 C65 118, 48 122, 40 128 Z"
              fill={kind === 'svg-brown-double-sandal' ? '#6B4834' : '#303036'}
            />
            {kind === 'svg-black-cross-sandal' ? (
              <g>
                <path d="M84 126 L146 92 L166 98 L108 132 Z" fill="#18181B" stroke="#3F3F46" strokeWidth="1" />
                <path d="M112 96 L178 126 L158 132 L92 102 Z" fill="#242429" stroke="#3F3F46" strokeWidth="1" />
              </g>
            ) : (
              <g>
                <path d="M78 128 C84 96, 114 90, 128 118 L112 132 Z" fill={kind === 'svg-brown-double-sandal' ? '#5C3A28' : '#252529'} />
                <path d="M124 126 C130 92, 162 88, 178 116 L160 130 Z" fill={kind === 'svg-brown-double-sandal' ? '#4F3020' : '#1B1B1F'} />
                <rect x="96" y="100" width="12" height="9" rx="2" fill="#A1A1AA" />
                <rect x="144" y="98" width="12" height="9" rx="2" fill="#A1A1AA" />
              </g>
            )}
          </g>
        )}

        {(kind === 'svg-black-patent-belt' || kind === 'svg-coffee-belt' || kind === 'svg-black-textured-belt') && (
          <g>
            <ellipse cx="142" cy="126" rx="86" ry="34" fill="none" stroke={kind === 'svg-coffee-belt' ? '#4B3226' : '#18181B'} strokeWidth="22" />
            <ellipse cx="142" cy="108" rx="80" ry="30" fill="none" stroke={kind === 'svg-coffee-belt' ? '#604031' : '#26262A'} strokeWidth="20" />
            <ellipse cx="142" cy="108" rx="70" ry="24" fill="none" stroke={kind === 'svg-coffee-belt' ? '#7D5745' : '#3B3B42'} strokeWidth="1.2" strokeDasharray="3 3" />
            <path d="M84 82 L212 82 L226 95 L212 108 L84 108 Z" fill={kind === 'svg-coffee-belt' ? '#54382A' : '#1F1F23'} stroke={kind === 'svg-coffee-belt' ? '#3B251B' : '#09090B'} strokeWidth="1.5" />
            <rect x="82" y="77" width="44" height="36" rx="5" fill="none" stroke="#9CA3AF" strokeWidth="6" />
            <rect x="134" y="80" width="9" height="30" rx="2" fill={kind === 'svg-coffee-belt' ? '#40291E' : '#111114'} />
            <circle cx="176" cy="95" r="2.5" fill="#09090B" />
            <circle cx="192" cy="95" r="2.5" fill="#09090B" />
          </g>
        )}

        {(kind === 'svg-gents-bag' || kind === 'svg-executive-bag') && (
          <g>
            <path d="M112 52 C112 38, 168 38, 168 52" fill="none" stroke="#3D261C" strokeWidth="7" strokeLinecap="round" />
            <rect x="54" y="54" width="172" height="108" rx="8" fill={kind === 'svg-gents-bag' ? '#6D432D' : '#3A261E'} />
            <path d="M54 62 C54 56, 60 54, 66 54 L214 54 C220 54, 226 56, 226 62 L226 108 C184 118, 96 118, 54 108 Z" fill={kind === 'svg-gents-bag' ? '#7E4F36' : '#4A3127'} />
            <rect x="92" y="96" width="12" height="22" rx="2" fill="#D4AF37" />
            <rect x="176" y="96" width="12" height="22" rx="2" fill="#D4AF37" />
            <line x1="60" y1="154" x2="220" y2="154" stroke="#2D1B14" strokeWidth="2" />
          </g>
        )}

        {kind === 'svg-ladies-bag' && (
          <g>
            <path d="M108 58 C108 32, 172 32, 172 58" fill="none" stroke="#8C6444" strokeWidth="6" />
            <path d="M68 58 L212 58 L224 156 L56 156 Z" fill="#C49E76" stroke="#9B7550" strokeWidth="2" />
            <path d="M84 58 L196 58 L202 140 L78 140 Z" fill="#B28A62" opacity="0.5" />
            <rect x="132" y="96" width="16" height="14" rx="2" fill="#D4AF37" />
          </g>
        )}

        {kind === 'svg-casual-shoe' && (
          <g>
            <path d="M46 132 C84 134, 118 118, 146 98 L196 98 L216 138 C162 146, 98 148, 46 140 Z" fill="#1F2024" />
            <path d="M46 140 C98 148, 162 146, 218 138 L220 148 C164 156, 96 156, 44 146 Z" fill="#2E2F34" />
            <path d="M126 102 C142 112, 166 112, 184 102" fill="none" stroke="#52525B" strokeWidth="3" />
          </g>
        )}

        {kind === 'svg-school-shoe' && (
          <g>
            <path d="M44 130 C82 130, 112 114, 142 94 L198 96 L218 136 C162 144, 98 144, 44 136 Z" fill="#F4F4F5" stroke="#D4D4D8" strokeWidth="1.5" />
            <path d="M42 136 C98 146, 162 146, 222 136 L222 148 C164 156, 96 156, 42 146 Z" fill="#E4E4E7" stroke="#CBD5E1" strokeWidth="1" />
            <line x1="126" y1="100" x2="146" y2="108" stroke="#A1A1AA" strokeWidth="3" strokeLinecap="round" />
            <line x1="116" y1="108" x2="136" y2="116" stroke="#A1A1AA" strokeWidth="3" strokeLinecap="round" />
          </g>
        )}

        {kind === 'svg-shirt' && (
          <g>
            <path d="M96 42 L184 42 L222 68 L198 92 L184 82 L184 162 L96 162 L96 82 L82 92 L58 68 Z" fill="#4B4B52" />
            <path d="M118 42 L140 66 L162 42 Z" fill="#2C2C32" />
            <line x1="140" y1="66" x2="140" y2="162" stroke="#323238" strokeWidth="2" />
            <circle cx="140" cy="84" r="2.2" fill="#D4D4D8" />
            <circle cx="140" cy="104" r="2.2" fill="#D4D4D8" />
            <circle cx="140" cy="124" r="2.2" fill="#D4D4D8" />
          </g>
        )}
      </svg>
    </div>
  );
};
