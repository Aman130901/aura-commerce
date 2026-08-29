import React, { useState } from 'react';
import { Product, ProductVariant } from '../types';
import { Heart, Plus, ShoppingBag, Star, Zap, Archive, AlertCircle, ArrowRightLeft } from 'lucide-react';
import { FlashSaleTimer } from './FlashSaleTimer';

interface Props {
  product: Product;
  onSelect: (product: Product) => void;
  onAddToCart: (product: Product, variant: ProductVariant, quantity: number) => void;
  onToggleWishlist: (product: Product) => void;
  isWishlisted: boolean;
  onToggleCompare?: (product: Product) => void;
  isCompared?: boolean;
}

export const ProductCard: React.FC<Props> = ({
  product,
  onSelect,
  onAddToCart,
  onToggleWishlist,
  isWishlisted,
  onToggleCompare,
  isCompared
}) => {
  const [isHovered, setIsHovered] = useState(false);
  const defaultVariant = product.variants[0] || {
    id: 'default',
    name: 'Standard',
    sku: 'STD',
    stock: product.totalStock
  };

  const isLowStock = !product.isDeleted && product.totalStock > 0 && product.totalStock <= product.lowStockThreshold;
  const isOutOfStock = product.totalStock <= 0;
  const hasDiscount = !!product.discountPrice && product.discountPrice < product.basePrice;
  const currentPrice = product.discountPrice || product.basePrice;

  return (
    <div
      className={`group relative flex flex-col bg-white rounded-2xl border transition-all duration-300 ${
        product.isDeleted
          ? 'border-amber-300/80 bg-amber-50/20 opacity-85'
          : 'border-neutral-200/90 hover:border-neutral-400 hover:shadow-lg'
      }`}
    >
      {/* Image Box */}
      <div
        onClick={() => onSelect(product)}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className="relative aspect-4/3 rounded-t-2xl overflow-hidden bg-neutral-100 cursor-pointer"
      >
        <img
          src={isHovered && product.images.length > 1 ? product.images[1] : product.images[0]}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />

        {/* Quick View Overlay Button */}
        <div 
          className={`absolute inset-0 flex items-center justify-center transition-all duration-300 pointer-events-none z-20 ${isHovered ? 'opacity-100 bg-neutral-900/5' : 'opacity-0'}`}
        >
          <div className="bg-white/90 backdrop-blur-sm text-neutral-900 px-5 py-2.5 rounded-full font-bold text-xs flex items-center gap-2 shadow-xl transform transition-transform scale-95 group-hover:scale-100 pointer-events-auto hover:bg-white hover:text-black">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>
            Quick View
          </div>
        </div>

        {/* Badges Overlay */}
        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1 z-10">
          {product.isDeleted && (
            <span className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-amber-500 text-white text-[10px] font-bold tracking-wider uppercase shadow-sm">
              <Archive className="w-3 h-3" /> Archived (Soft-Deleted)
            </span>
          )}
          {product.isFlashSale && !product.isDeleted && (
            <span className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-500 text-white text-[10px] font-bold tracking-wider uppercase shadow-sm">
              <Zap className="w-3 h-3 fill-white" /> Flash Sale
            </span>
          )}
          {hasDiscount && !product.isDeleted && (
            <span className="px-2 py-0.5 rounded-md bg-neutral-900 text-white text-[10px] font-bold tracking-wide">
              Save ${product.basePrice - (product.discountPrice || 0)}
            </span>
          )}
          {isLowStock && (
            <span className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-rose-600 text-white text-[10px] font-bold tracking-wide">
              <AlertCircle className="w-3 h-3" /> Only {product.totalStock} Left
            </span>
          )}
        </div>

        {/* Wishlist & Compare Buttons */}
        <div className="absolute top-2.5 right-2.5 flex flex-col gap-1.5 z-10">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleWishlist(product);
            }}
            title="Wishlist"
            className={`p-2 rounded-full backdrop-blur-md transition-all shadow-sm ${
              isWishlisted
                ? 'bg-rose-500 text-white shadow-md'
                : 'bg-white/80 text-neutral-600 hover:text-neutral-900 hover:bg-white'
            }`}
          >
            <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-white' : ''}`} />
          </button>

          {onToggleCompare && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleCompare(product);
              }}
              title={isCompared ? "Remove from comparison" : "Compare product"}
              className={`p-2 rounded-full backdrop-blur-md transition-all shadow-sm ${
                isCompared
                  ? 'bg-neutral-900 text-white shadow-md'
                  : 'bg-white/80 text-neutral-600 hover:text-neutral-900 hover:bg-white'
              }`}
            >
              <ArrowRightLeft className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Product Information */}
      <div className="flex-1 p-4 flex flex-col justify-between space-y-3">
        <div>
          <div className="flex items-center justify-between text-xs text-neutral-400 mb-1">
            <span className="uppercase font-semibold tracking-wider text-[10px] text-neutral-500">
              {product.category}
            </span>
            <div className="flex items-center text-amber-500 font-medium text-xs">
              <Star className="w-3 h-3 fill-amber-500 mr-0.5" />
              <span>{product.rating}</span>
              <span className="text-neutral-400 text-[10px] ml-0.5">({product.reviewCount})</span>
            </div>
          </div>

          <h3
            onClick={() => onSelect(product)}
            className="font-semibold text-neutral-900 text-sm leading-snug cursor-pointer hover:text-neutral-700 transition-colors line-clamp-1"
          >
            {product.name}
          </h3>

          <p className="text-xs text-neutral-500 mt-1 line-clamp-1 leading-relaxed">
            {product.tagline}
          </p>

          {/* Color/Variant Swatches Preview */}
          {product.variants.length > 1 && (
            <div className="flex items-center gap-1.5 mt-2.5">
              {product.variants.map((v) => (
                <span
                  key={v.id}
                  title={v.name}
                  className="w-2.5 h-2.5 rounded-full border border-black/10 shadow-xs"
                  style={{ backgroundColor: v.colorHex || '#94a3b8' }}
                />
              ))}
              <span className="text-[10px] text-neutral-400 ml-1">
                {product.variants.length} options
              </span>
            </div>
          )}

          {/* Flash Sale Live Countdown Timer */}
          {product.isFlashSale && !product.isDeleted && (
            <div className="pt-2">
              <FlashSaleTimer endsAt={product.flashSaleEndsAt} size="sm" className="w-full justify-center" />
            </div>
          )}
        </div>

        {/* Pricing & Quick Add */}
        <div className="pt-2 border-t border-neutral-100 flex items-center justify-between">
          <div className="flex items-baseline gap-1.5">
            <span className="font-bold text-neutral-900 text-base">
              ${currentPrice}
            </span>
            {hasDiscount && (
              <span className="text-xs text-neutral-400 line-through">
                ${product.basePrice}
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => isOutOfStock ? onSelect(product) : onAddToCart(product, defaultVariant, 1)}
            disabled={product.isDeleted}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all active:scale-95 disabled:opacity-40 ${
              isOutOfStock 
                ? 'bg-amber-100 text-amber-800 hover:bg-amber-200' 
                : 'bg-neutral-100 hover:bg-neutral-900 hover:text-white text-neutral-900'
            }`}
          >
            {isOutOfStock ? (
              <span>Waitlist</span>
            ) : (
              <>
                <Plus className="w-3.5 h-3.5" />
                <span>Add</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
