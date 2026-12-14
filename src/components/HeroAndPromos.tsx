import React, { useState } from 'react';
import { MousePointer } from 'lucide-react';
import { PRODUCT_CATEGORIES } from '../data/catalog';
import { SiteConfig } from '../types/store';
import { ProductVisual } from './ProductVisual';

interface HeroAndPromosProps {
  siteConfig: SiteConfig;
  onSelectFilter: (filter: { type: 'flash' | 'new' | 'collection' | 'category'; value?: string }) => void;
}

export const HeroAndPromos: React.FC<HeroAndPromosProps> = ({ siteConfig, onSelectFilter }) => {
  const [activeSlide, setActiveSlide] = useState(0);
  const slides = siteConfig.heroSlides.length > 0 ? siteConfig.heroSlides : [];
  const safeIdx = activeSlide < slides.length ? activeSlide : 0;
  const slide = slides[safeIdx];

  return (
    <section>
      {/* Full-Width Hero Banner */}
      {slide && (
        <div
          className="relative w-full overflow-hidden border-b border-[#EFE9DB]"
          style={{ backgroundColor: siteConfig.heroBgColor }}
        >
          <div
            aria-hidden="true"
            className="hidden md:block absolute -left-8 top-12 w-24 h-40 bg-[var(--brand-primary)]/10 rotate-12"
          />
          <div
            aria-hidden="true"
            className="hidden md:block absolute -right-6 bottom-6 w-20 h-32 bg-[var(--brand-primary)]/12 -rotate-12"
          />

          <div className="relative max-w-[1160px] mx-auto px-4 py-7 sm:py-9 grid grid-cols-1 lg:grid-cols-12 items-center gap-6">
            {/* Left Campaign Typography */}
            <div className="lg:col-span-4 flex flex-col items-center lg:items-start text-center lg:text-left">
              <div className="mb-1.5">
                {siteConfig.logoMode === 'image' && siteConfig.logoImageUrl ? (
                  <img
                    src={siteConfig.logoImageUrl}
                    alt={siteConfig.brandName}
                    className="h-8 object-contain"
                  />
                ) : (
                  <div className="font-[var(--font-script)] text-[32px] leading-none text-[var(--brand-primary)]">
                    {siteConfig.brandName}
                  </div>
                )}
                <div className="text-[8px] font-bold tracking-[0.22em] text-[var(--brand-primary)] uppercase mt-0.5">
                  {siteConfig.brandTagline}
                </div>
              </div>

              <div className="inline-block bg-[#F7C927] text-[#1A1A1A] text-[10px] font-extrabold tracking-widest uppercase px-3 py-1 rounded-full mb-2">
                {slide.eyebrow}
              </div>

              <h1 className="leading-[0.9] tracking-tight font-black uppercase select-none">
                <span className="block text-[44px] sm:text-[56px] text-[#9E0014]">
                  {slide.headlineTop}
                </span>
                <span className="block text-[44px] sm:text-[56px] text-[#F59E0B]">
                  {slide.headlineBottom}
                </span>
              </h1>

              <div className="mt-4 flex items-center gap-2 text-[11px] font-semibold text-neutral-700">
                <span>Buy Online</span>
                <button
                  type="button"
                  onClick={() => onSelectFilter({ type: 'flash' })}
                  className="inline-flex items-center gap-1.5 border border-neutral-400 bg-white/80 hover:bg-white px-2.5 py-1 text-[11px] font-bold text-[#1A1A1A] transition-colors cursor-pointer"
                >
                  <span>{siteConfig.giftPromo.ctaText}</span>
                  <MousePointer className="w-3 h-3 text-[var(--brand-primary)]" />
                </button>
              </div>
            </div>

            {/* Center Hero Photography */}
            <div className="lg:col-span-4 flex items-center justify-center">
              <div className="relative w-full max-w-[380px] aspect-[4/3] rounded-md overflow-hidden shadow-[0_10px_28px_rgba(140,80,30,0.12)]">
                <img
                  src={slide.imageUrl}
                  alt={`${siteConfig.brandName} ${slide.headlineTop} ${slide.headlineBottom}`}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center"
                />
              </div>
            </div>

            {/* Right Offer Callout */}
            <div className="lg:col-span-4 flex flex-col items-center lg:items-end text-center lg:text-right">
              <div className="flex items-start gap-1 text-[var(--brand-primary)] leading-none">
                <span className="text-[13px] font-extrabold tracking-wider uppercase mt-2 -rotate-90 origin-center">
                  FLAT
                </span>
                <span className="text-[68px] sm:text-[76px] font-black tracking-tighter tabular-nums">
                  {slide.discountMain}
                </span>
                <span className="text-[20px] font-black uppercase self-end mb-2">OFF</span>
              </div>

              <p className="mt-1 text-[12px] font-bold tracking-wider uppercase text-[#2B2B2B]">
                {slide.discountSub}
              </p>

              <button
                type="button"
                onClick={() => onSelectFilter({ type: 'flash' })}
                className="mt-2.5 bg-[#F7C927] hover:bg-[#eab815] text-[#1A1A1A] text-[10px] font-extrabold tracking-widest uppercase px-6 py-1.5 -skew-x-12 transition-colors cursor-pointer shadow-xs"
              >
                <span className="inline-block skew-x-12">{slide.badgeBottom}</span>
              </button>
            </div>
          </div>

          {slides.length > 1 && (
            <div className="flex items-center justify-center gap-1.5 pb-3">
              {slides.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  aria-label={`Show slide ${idx + 1}`}
                  onClick={() => setActiveSlide(idx)}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    idx === safeIdx
                      ? 'w-5 bg-[var(--brand-primary)]'
                      : 'w-1.5 bg-neutral-400/60 hover:bg-neutral-500'
                  }`}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* 4-Column Collection Promo Strip */}
      {siteConfig.sectionVisibility.collectionPromos && (
        <div className="max-w-[1160px] mx-auto px-4 mt-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {siteConfig.collectionPromos.map((tile) => (
              <button
                key={tile.id}
                type="button"
                onClick={() =>
                  onSelectFilter({ type: tile.filterType, value: tile.filterValue })
                }
                className="group relative h-[96px] bg-[var(--brand-primary)] overflow-hidden flex items-center justify-between pr-3.5 text-left shadow-xs hover:shadow-md transition-shadow cursor-pointer"
              >
                <div className="relative w-[44%] h-full bg-white -ml-3 -skew-x-12 overflow-hidden border-r-4 border-white/30">
                  <div className="w-full h-full skew-x-12 pl-3 flex items-center justify-center">
                    <ProductVisual
                      kind={tile.visual}
                      customImageUrl={tile.customImageUrl}
                      alt={`${tile.title} ${tile.subtitle}`}
                    />
                  </div>
                </div>

                <div className="flex flex-col items-end justify-center text-white pl-2">
                  <span className="text-[15px] font-extrabold leading-tight tracking-tight uppercase">
                    {tile.title}
                  </span>
                  <span className="text-[9.5px] font-semibold tracking-[0.18em] uppercase text-white/90 mb-1.5">
                    {tile.subtitle}
                  </span>
                  <span className="inline-block bg-white text-[var(--brand-primary)] text-[8.5px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full group-hover:bg-[#F7C927] group-hover:text-[#1A1A1A] transition-colors">
                    VIEW MORE
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Full-Width Red Curtain New Arrival Banner */}
      {siteConfig.sectionVisibility.newArrivalBanner && siteConfig.newArrivalBanner.visible && (
        <div className="max-w-[1160px] mx-auto px-4 mt-4">
          <div
            onClick={() => onSelectFilter({ type: 'new' })}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') onSelectFilter({ type: 'new' });
            }}
            className="relative w-full h-[140px] sm:h-[168px] overflow-hidden cursor-pointer group bg-[repeating-linear-gradient(90deg,#59000A_0px,#8D0011_24px,#450007_48px)] flex flex-col items-center justify-center text-center text-white px-4"
          >
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(205,16,38,0.58)_0%,rgba(60,0,7,0.72)_78%)]"
            />

            <div className="relative z-10 flex flex-col items-center">
              <span className="text-[9px] sm:text-[10px] font-semibold tracking-[0.26em] uppercase text-white/85 mb-1">
                {siteConfig.newArrivalBanner.eyebrow}
              </span>
              <h2 className="font-[var(--font-serif)] text-[32px] sm:text-[44px] font-bold leading-[0.95] tracking-tight uppercase">
                {siteConfig.newArrivalBanner.titleLine1}
                <span className="block">{siteConfig.newArrivalBanner.titleLine2}</span>
              </h2>
              <span className="mt-1.5 text-[9px] sm:text-[10px] font-semibold tracking-[0.22em] uppercase text-white/90">
                {siteConfig.newArrivalBanner.subtitle}
              </span>
            </div>

            <span className="relative sm:absolute sm:right-6 sm:bottom-5 z-10 mt-2 sm:mt-0 inline-flex items-center gap-1.5 border border-white/75 px-3.5 py-1 text-[10px] font-semibold tracking-wider uppercase text-white group-hover:bg-white group-hover:text-[#78000E] transition-colors">
              {siteConfig.newArrivalBanner.ctaLabel}
              <MousePointer className="w-3 h-3" />
            </span>
          </div>
        </div>
      )}

      {/* PRODUCTS CATEGORY 6-Column Strip */}
      {siteConfig.sectionVisibility.productsCategory && (
        <div className="max-w-[1160px] mx-auto px-4 mt-8">
          <h2 className="text-[15px] sm:text-[16px] font-extrabold tracking-wide uppercase text-[#1A1A1A] mb-4">
            {siteConfig.sectionTitles.productsCategory}
          </h2>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {PRODUCT_CATEGORIES.map((cat) => (
              <button
                key={cat.label}
                type="button"
                onClick={() => onSelectFilter({ type: 'category', value: cat.category })}
                className="group flex flex-col items-center text-center cursor-pointer"
              >
                <div className="w-full aspect-[4/3] bg-white flex items-center justify-center p-2 transition-transform duration-200 group-hover:-translate-y-1">
                  <ProductVisual kind={cat.visual} alt={cat.label} />
                </div>
                <span className="mt-2 text-[10.5px] font-bold tracking-wide uppercase text-[#222222] group-hover:text-[var(--brand-primary)] transition-colors">
                  {cat.label}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};
