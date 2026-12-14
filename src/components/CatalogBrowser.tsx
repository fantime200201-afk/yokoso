import React, { useMemo, useState } from 'react';
import { ArrowLeft, SlidersHorizontal } from 'lucide-react';
import { Product } from '../types/store';
import { ProductCard } from './ProductCard';

interface CatalogBrowserProps {
  title: string;
  products: Product[];
  onBackHome: () => void;
  onQuickView: (product: Product) => void;
  onBuyNow: (product: Product) => void;
}

export const CatalogBrowser: React.FC<CatalogBrowserProps> = ({
  title,
  products,
  onBackHome,
  onQuickView,
  onBuyNow,
}) => {
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'discount'>('featured');

  const sortedProducts = useMemo(() => {
    const copy = [...products];
    if (sortBy === 'price-asc') return copy.sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') return copy.sort((a, b) => b.price - a.price);
    if (sortBy === 'discount') {
      return copy.sort((a, b) => {
        const discA = a.originalPrice ? (a.originalPrice - a.price) / a.originalPrice : 0;
        const discB = b.originalPrice ? (b.originalPrice - b.price) / b.originalPrice : 0;
        return discB - discA;
      });
    }
    return copy;
  }, [products, sortBy]);

  return (
    <section className="max-w-[1160px] mx-auto px-4 py-8 min-h-[55vh]">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 mb-6 border-b border-neutral-200">
        <div>
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#C80019] hover:underline mb-2 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Home Showcase</span>
          </button>
          <h1 className="text-[20px] sm:text-[24px] font-extrabold uppercase tracking-wide text-[#1A1A1A]">
            {title}
          </h1>
          <p className="text-[12px] text-neutral-500 mt-0.5 tabular-nums">
            Showing {sortedProducts.length} {sortedProducts.length === 1 ? 'item' : 'items'}
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-end">
          <SlidersHorizontal className="w-4 h-4 text-neutral-500" />
          <label htmlFor="catalog-sort" className="text-[12px] font-medium text-neutral-600">
            Sort:
          </label>
          <select
            id="catalog-sort"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="border border-neutral-300 bg-white px-2.5 py-1.5 text-[12px] font-medium text-[#1A1A1A] focus:outline-none focus:border-[#C80019]"
          >
            <option value="featured">Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="discount">Biggest Savings</option>
          </select>
        </div>
      </div>

      {sortedProducts.length === 0 ? (
        <div className="py-16 text-center border border-dashed border-neutral-300 bg-[#FAFAFA]">
          <p className="text-[15px] font-bold text-[#1A1A1A]">No matching products found</p>
          <p className="text-[13px] text-neutral-500 mt-1">
            Try clearing your search filter or browsing all collections.
          </p>
          <button
            type="button"
            onClick={onBackHome}
            className="mt-4 bg-[#C80019] hover:bg-[#A30014] text-white text-[12px] font-bold uppercase tracking-wider px-5 py-2.5 cursor-pointer"
          >
            View Full Storefront
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {sortedProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onQuickView={onQuickView}
              onBuyNow={onBuyNow}
            />
          ))}
        </div>
      )}
    </section>
  );
};
