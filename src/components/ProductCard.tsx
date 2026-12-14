import React from 'react';
import { Product } from '../types/store';
import { ProductVisual } from './ProductVisual';

interface ProductCardProps {
  product: Product;
  onQuickView: (product: Product) => void;
  onBuyNow: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onQuickView, onBuyNow }) => {
  return (
    <article className="group flex flex-col bg-white">
      <button
        type="button"
        onClick={() => onQuickView(product)}
        className="relative w-full aspect-[4/3.6] border border-[#E5E5E5] bg-white overflow-hidden cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--brand-primary)]"
      >
        {product.discountLabel && (
          <span className="absolute top-0 left-0 z-10 bg-[var(--brand-primary)] text-white text-[10px] font-bold px-2 py-0.5 leading-tight">
            {product.discountLabel}
          </span>
        )}
        <ProductVisual
          kind={product.visual}
          customImageUrl={product.customImageUrl}
          alt={product.title}
        />
      </button>

      <div className="pt-2.5 pb-2 flex-1 flex flex-col">
        <button
          type="button"
          onClick={() => onQuickView(product)}
          className="text-left text-[10.5px] sm:text-[11px] font-bold uppercase tracking-tight text-[#222222] hover:text-[var(--brand-primary)] transition-colors truncate cursor-pointer"
          title={product.title}
        >
          {product.title}
        </button>

        <div className="mt-1 flex items-baseline gap-2 tabular-nums">
          <span
            className={`text-[13.5px] font-extrabold ${
              product.originalPrice ? 'text-[var(--brand-primary)]' : 'text-[#1A1A1A]'
            }`}
          >
            Tk {product.price.toLocaleString()}
          </span>
          {product.originalPrice && (
            <span className="text-[11px] text-neutral-400 line-through">
              Tk {product.originalPrice.toLocaleString()}
            </span>
          )}
        </div>
      </div>

      <button
        type="button"
        onClick={() => onBuyNow(product)}
        disabled={!product.inStock}
        className={`w-full text-white text-[10.5px] font-bold uppercase tracking-wider py-2 transition-all ${
          product.inStock
            ? 'bg-[var(--brand-primary)] hover:brightness-90 active:scale-[0.99] cursor-pointer'
            : 'bg-neutral-400 cursor-not-allowed'
        }`}
      >
        {product.inStock ? 'BUY NOW' : 'OUT OF STOCK'}
      </button>
    </article>
  );
};
