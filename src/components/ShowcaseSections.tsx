import React from 'react';
import { FORMAL_SHOES_IMAGE } from '../data/catalog';
import { Product, SiteConfig } from '../types/store';
import { ProductCard } from './ProductCard';
import { ProductVisual } from './ProductVisual';

interface ShowcaseSectionsProps {
  siteConfig: SiteConfig;
  products: Product[];
  onQuickView: (product: Product) => void;
  onBuyNow: (product: Product) => void;
  onSelectFilter: (filter: { type: 'category' | 'collection'; value: string }) => void;
}

interface SectionHeaderProps {
  title: string;
  onViewAll: () => void;
}

const SectionHeader: React.FC<SectionHeaderProps> = ({ title, onViewAll }) => (
  <div className="flex items-center justify-between mb-4">
    <h2 className="text-[15px] sm:text-[16px] font-extrabold tracking-wide uppercase text-[#1A1A1A]">
      {title}
    </h2>
    <button
      type="button"
      onClick={onViewAll}
      className="text-[11.5px] font-semibold text-neutral-600 hover:text-[var(--brand-primary)] transition-colors cursor-pointer"
    >
      View all
    </button>
  </div>
);

export const ShowcaseSections: React.FC<ShowcaseSectionsProps> = ({
  siteConfig,
  products,
  onQuickView,
  onBuyNow,
  onSelectFilter,
}) => {
  const ladiesFashion = products.filter((p) => p.section === 'ladies-fashion');
  const mensSandal = products.filter((p) => p.section === 'mens-sandal');
  const belts = products.filter((p) => p.section === 'belt');
  const giftVouchers = products.filter((p) => p.section === 'gift-voucher');
  const bestSellers = products.filter((p) => p.section === 'best-seller');

  return (
    <div className="space-y-10 pb-10">
      {/* 1. LADIES FASHION */}
      {siteConfig.sectionVisibility.ladiesFashion && ladiesFashion.length > 0 && (
        <section className="max-w-[1160px] mx-auto px-4 pt-8">
          <SectionHeader
            title={siteConfig.sectionTitles.ladiesFashion}
            onViewAll={() => onSelectFilter({ type: 'category', value: 'Ladies Fashion' })}
          />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {ladiesFashion.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onQuickView={onQuickView}
                onBuyNow={onBuyNow}
              />
            ))}
          </div>
        </section>
      )}

      {/* 2. 5-Tile Asymmetric Lifestyle Bento Grid */}
      {siteConfig.sectionVisibility.bentoGrid && (
        <section className="max-w-[1160px] mx-auto px-4 pt-2">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="flex flex-col gap-3">
              <button
                type="button"
                onClick={() => onSelectFilter({ type: 'category', value: 'Men Formal Shoe' })}
                className="group relative h-[155px] overflow-hidden bg-neutral-800 text-left cursor-pointer"
              >
                <img
                  src={FORMAL_SHOES_IMAGE}
                  alt={siteConfig.bentoTitles.mensFormal}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/15 to-black/40" />
                <span className="absolute top-3 left-3 text-[13px] font-extrabold tracking-wide uppercase text-white">
                  {siteConfig.bentoTitles.mensFormal}
                </span>
                <span className="absolute bottom-3 right-3 bg-[var(--brand-primary)] group-hover:brightness-90 text-white text-[9px] font-bold uppercase tracking-wider px-2.5 py-1">
                  VIEW MORE
                </span>
              </button>

              <button
                type="button"
                onClick={() => onSelectFilter({ type: 'category', value: 'Gents Bag' })}
                className="group relative h-[155px] overflow-hidden bg-[#EBE7E1] text-left cursor-pointer"
              >
                <div className="w-full h-full p-4">
                  <ProductVisual kind="svg-executive-bag" alt={siteConfig.bentoTitles.executiveBag} />
                </div>
                <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-transparent to-black/25" />
                <span className="absolute top-3 left-3 text-[13px] font-extrabold tracking-wide uppercase text-white drop-shadow">
                  {siteConfig.bentoTitles.executiveBag}
                </span>
                <span className="absolute bottom-3 right-3 bg-[var(--brand-primary)] group-hover:brightness-90 text-white text-[9px] font-bold uppercase tracking-wider px-2.5 py-1">
                  VIEW MORE
                </span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => onSelectFilter({ type: 'category', value: 'Ladies Bag' })}
              className="group relative min-h-[260px] md:h-[322px] overflow-hidden bg-[#D4D6D8] flex flex-col items-center justify-between p-4 cursor-pointer"
            >
              <div className="w-full bg-gradient-to-b from-black/40 to-transparent absolute top-0 left-0 h-16 pointer-events-none" />
              <span className="relative z-10 text-[15px] font-extrabold tracking-wider uppercase text-white drop-shadow">
                {siteConfig.bentoTitles.ladiesBag}
              </span>
              <div className="w-full h-[200px] my-auto">
                <ProductVisual kind="svg-ladies-bag" alt={siteConfig.bentoTitles.ladiesBag} />
              </div>
              <span className="relative z-10 bg-[var(--brand-primary)] group-hover:brightness-90 text-white text-[10px] font-bold uppercase tracking-wider px-5 py-1.5 shadow-sm">
                VIEW MORE
              </span>
            </button>

            <div className="flex flex-col gap-3">
              <button
                type="button"
                onClick={() => onSelectFilter({ type: 'category', value: 'Belt' })}
                className="group relative h-[155px] overflow-hidden bg-[#C7D6E4] text-left cursor-pointer"
              >
                <div className="w-full h-full p-3">
                  <ProductVisual kind="photo-black-belt" alt={siteConfig.bentoTitles.formalBelt} />
                </div>
                <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-transparent to-black/25" />
                <span className="absolute top-3 left-3 text-[13px] font-extrabold tracking-wide uppercase text-white drop-shadow">
                  {siteConfig.bentoTitles.formalBelt}
                </span>
                <span className="absolute bottom-3 right-3 bg-[var(--brand-primary)] group-hover:brightness-90 text-white text-[9px] font-bold uppercase tracking-wider px-2.5 py-1">
                  VIEW MORE
                </span>
              </button>

              <button
                type="button"
                onClick={() => onSelectFilter({ type: 'category', value: 'Ladies Fashion' })}
                className="group relative h-[155px] overflow-hidden bg-[#F1ECE6] text-left cursor-pointer"
              >
                <div className="w-full h-full p-3">
                  <ProductVisual kind="photo-black-heel" alt={siteConfig.bentoTitles.womensFormal} />
                </div>
                <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-transparent to-black/25" />
                <span className="absolute top-3 left-3 text-[13px] font-extrabold tracking-wide uppercase text-white drop-shadow">
                  {siteConfig.bentoTitles.womensFormal}
                </span>
                <span className="absolute bottom-3 right-3 bg-[var(--brand-primary)] group-hover:brightness-90 text-white text-[9px] font-bold uppercase tracking-wider px-2.5 py-1">
                  VIEW MORE
                </span>
              </button>
            </div>
          </div>
        </section>
      )}

      {/* 3. MENS SANDAL */}
      {siteConfig.sectionVisibility.mensSandal && mensSandal.length > 0 && (
        <section className="max-w-[1160px] mx-auto px-4">
          <SectionHeader
            title={siteConfig.sectionTitles.mensSandal}
            onViewAll={() => onSelectFilter({ type: 'category', value: 'Mens Sandal' })}
          />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {mensSandal.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onQuickView={onQuickView}
                onBuyNow={onBuyNow}
              />
            ))}
          </div>
        </section>
      )}

      {/* 4. BELT */}
      {siteConfig.sectionVisibility.belt && belts.length > 0 && (
        <section className="max-w-[1160px] mx-auto px-4">
          <SectionHeader
            title={siteConfig.sectionTitles.belt}
            onViewAll={() => onSelectFilter({ type: 'category', value: 'Belt' })}
          />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {belts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onQuickView={onQuickView}
                onBuyNow={onBuyNow}
              />
            ))}
          </div>
        </section>
      )}

      {/* 5. GIFT VOUCHER PROMO + CARDS */}
      {siteConfig.sectionVisibility.giftVoucher && giftVouchers.length > 0 && (
        <section className="max-w-[1160px] mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
            <div className="lg:col-span-4 border border-[#EAEAEA] bg-gradient-to-b from-[#FFFFFF] to-[#F7F5F2] p-5 flex flex-col justify-between items-center text-center">
              <div className="relative w-full h-[145px] flex items-center justify-center">
                <div className="relative w-52 h-32 flex items-center justify-center">
                  <div className="absolute -left-2 top-3 w-28 h-20 rounded-md bg-[var(--brand-primary)] text-white p-2 -rotate-12 shadow-md flex flex-col justify-between">
                    <span className="font-[var(--font-script)] text-xs">{siteConfig.brandName}</span>
                    <span className="text-sm font-black tabular-nums">৳10,000</span>
                  </div>
                  <div className="relative z-10 w-32 h-22 rounded-md bg-[var(--brand-primary)] text-white p-2.5 shadow-lg flex flex-col justify-between">
                    <span className="font-[var(--font-script)] text-sm">{siteConfig.brandName}</span>
                    <span className="text-base font-black tabular-nums">৳25,000</span>
                  </div>
                  <div className="absolute -right-2 top-3 w-28 h-20 rounded-md bg-[var(--brand-primary)] text-white p-2 rotate-12 shadow-md flex flex-col justify-between">
                    <span className="font-[var(--font-script)] text-xs">{siteConfig.brandName}</span>
                    <span className="text-sm font-black tabular-nums">৳5000</span>
                  </div>
                </div>
              </div>

              <div className="mt-2">
                <div className="text-[20px] font-black tracking-tight text-[#1A1A1A] leading-tight uppercase">
                  {siteConfig.giftPromo.headlinePrefix}{' '}
                  <span className="text-[var(--brand-primary)]">
                    {siteConfig.giftPromo.headlineHighlight}
                  </span>
                </div>
                <div className="text-[12px] font-semibold tracking-wide text-neutral-700 uppercase mt-0.5">
                  {siteConfig.giftPromo.subtitle}
                </div>
                <button
                  type="button"
                  onClick={() => onSelectFilter({ type: 'category', value: 'Gift Voucher' })}
                  className="mt-3 inline-flex items-center gap-2 border border-neutral-300 bg-white hover:border-[var(--brand-primary)] px-3 py-1 text-[10px] font-bold text-[#222222] transition-colors cursor-pointer"
                >
                  <span className="bg-[var(--brand-primary)] text-white px-1.5 py-0.5 uppercase">
                    View More
                  </span>
                  <span>{siteConfig.giftPromo.ctaText}</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-3">
              {giftVouchers.map((voucher) => (
                <ProductCard
                  key={voucher.id}
                  product={voucher}
                  onQuickView={onQuickView}
                  onBuyNow={onBuyNow}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 6. BEST SELLER */}
      {siteConfig.sectionVisibility.bestSeller && bestSellers.length > 0 && (
        <section className="max-w-[1160px] mx-auto px-4">
          <SectionHeader
            title={siteConfig.sectionTitles.bestSeller}
            onViewAll={() => onSelectFilter({ type: 'category', value: 'Best Seller' })}
          />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {bestSellers.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onQuickView={onQuickView}
                onBuyNow={onBuyNow}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
