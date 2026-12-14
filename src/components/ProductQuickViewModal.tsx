import React, { useEffect, useState } from 'react';
import { Check, Minus, Plus, RefreshCw, Truck, X } from 'lucide-react';
import { Product } from '../types/store';
import { ProductVisual } from './ProductVisual';

interface ProductQuickViewModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, size: string, quantity: number, openCart: boolean) => void;
}

export const ProductQuickViewModal: React.FC<ProductQuickViewModalProps> = ({
  product,
  onClose,
  onAddToCart,
}) => {
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (product) {
      setSelectedSize(product.sizes[0] || 'Standard');
      setQuantity(1);
    }
  }, [product]);

  if (!product) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/55 flex items-center justify-center p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={product.title}
    >
      <div
        className="relative bg-white w-full max-w-[780px] max-h-[92vh] overflow-y-auto shadow-2xl grid grid-cols-1 md:grid-cols-2"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product view"
          className="absolute top-3 right-3 z-10 w-8 h-8 flex items-center justify-center bg-white border border-neutral-200 text-neutral-700 hover:text-[#C80019] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Left Studio Image */}
        <div className="relative bg-white border-b md:border-b-0 md:border-r border-neutral-200 p-6 flex items-center justify-center min-h-[280px]">
          {product.discountLabel && (
            <span className="absolute top-3 left-3 bg-[#C80019] text-white text-[11px] font-bold px-2.5 py-0.5">
              {product.discountLabel}
            </span>
          )}
          <div className="w-full max-w-[300px] aspect-[4/3.6]">
            <ProductVisual
              kind={product.visual}
              customImageUrl={product.customImageUrl}
              alt={product.title}
            />
          </div>
        </div>

        {/* Right Purchase Module */}
        <div className="p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
              <span>{product.category}</span>
              <span aria-hidden="true">·</span>
              <span>SKU {product.sku}</span>
            </div>

            <h2 className="mt-1.5 text-[17px] font-extrabold uppercase tracking-tight text-[#1A1A1A] leading-snug">
              {product.title}
            </h2>

            <div className="mt-2.5 flex items-baseline gap-2.5 tabular-nums">
              <span
                className={`text-[22px] font-black ${
                  product.originalPrice ? 'text-[#C80019]' : 'text-[#1A1A1A]'
                }`}
              >
                Tk {product.price.toLocaleString()}
              </span>
              {product.originalPrice && (
                <span className="text-[14px] text-neutral-400 line-through">
                  Tk {product.originalPrice.toLocaleString()}
                </span>
              )}
              <span className="ml-auto inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                <Check className="w-3.5 h-3.5" />
                In Stock
              </span>
            </div>

            <p className="mt-3 text-[13px] text-neutral-600 leading-relaxed">
              {product.description}
            </p>

            {/* Color */}
            <div className="mt-4 text-[12px]">
              <span className="font-semibold text-neutral-500">Color: </span>
              <span className="font-bold text-[#1A1A1A]">{product.color}</span>
            </div>

            {/* Size Picker */}
            <div className="mt-3">
              <div className="text-[12px] font-bold uppercase tracking-wide text-[#1A1A1A] mb-2">
                Select Size
              </div>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSelectedSize(size)}
                    className={`min-w-[42px] px-3 py-1.5 text-[12px] font-bold border transition-colors cursor-pointer ${
                      selectedSize === size
                        ? 'border-[#C80019] bg-[#C80019] text-white'
                        : 'border-neutral-300 bg-white text-[#1A1A1A] hover:border-[#1A1A1A]'
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>

            {/* Quantity */}
            <div className="mt-4 flex items-center gap-3">
              <span className="text-[12px] font-bold uppercase tracking-wide text-[#1A1A1A]">
                Quantity
              </span>
              <div className="inline-flex items-center border border-neutral-300">
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="w-8 h-8 flex items-center justify-center hover:bg-neutral-100 cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="w-9 text-center text-[13px] font-bold tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  onClick={() => setQuantity((q) => q + 1)}
                  className="w-8 h-8 flex items-center justify-center hover:bg-neutral-100 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          <div className="mt-6 space-y-2.5">
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  onAddToCart(product, selectedSize, quantity, false);
                  onClose();
                }}
                className="border border-[#1A1A1A] text-[#1A1A1A] hover:bg-neutral-100 text-[12px] font-bold uppercase tracking-wider py-2.5 transition-colors cursor-pointer"
              >
                Add to Cart
              </button>
              <button
                type="button"
                onClick={() => {
                  onAddToCart(product, selectedSize, quantity, true);
                  onClose();
                }}
                className="bg-[#C80019] hover:bg-[#A30014] text-white text-[12px] font-bold uppercase tracking-wider py-2.5 transition-colors cursor-pointer"
              >
                Buy Now
              </button>
            </div>

            <div className="pt-2 border-t border-neutral-100 flex items-center justify-between text-[11px] text-neutral-500">
              <span className="inline-flex items-center gap-1">
                <Truck className="w-3.5 h-3.5 text-[#C80019]" />
                Free delivery Tk 2,499+
              </span>
              <span className="inline-flex items-center gap-1">
                <RefreshCw className="w-3.5 h-3.5 text-[#C80019]" />
                7-Day Easy Exchange
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
