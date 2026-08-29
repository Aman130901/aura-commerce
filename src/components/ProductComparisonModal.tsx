import React from 'react';
import { Product, ProductVariant } from '../types';
import { X, Check, Star, ShoppingBag, ArrowRightLeft, ShieldCheck, Truck, Zap } from 'lucide-react';
import { motion } from 'motion/react';

interface ProductComparisonModalProps {
  isOpen: boolean;
  onClose: () => void;
  comparedProducts: Product[];
  onRemoveCompare: (productId: string) => void;
  onAddToCart: (product: Product, variant: ProductVariant, quantity: number) => void;
  onSelectProduct: (product: Product) => void;
}

export const ProductComparisonModal: React.FC<ProductComparisonModalProps> = ({
  isOpen,
  onClose,
  comparedProducts,
  onRemoveCompare,
  onAddToCart,
  onSelectProduct
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/60 backdrop-blur-xs"
        onClick={onClose}
      />

      <div className="min-h-screen px-4 py-8 flex items-center justify-center relative z-10">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="bg-white rounded-3xl shadow-2xl max-w-5xl w-full overflow-hidden border border-neutral-200"
        >
          {/* Header */}
          <div className="p-5 sm:p-6 border-b border-neutral-200 flex items-center justify-between bg-neutral-50/80">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-neutral-900 text-white rounded-xl shadow-xs">
                <ArrowRightLeft className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg sm:text-xl font-bold text-neutral-900 tracking-tight">Side-by-Side Product Comparison</h2>
                <p className="text-xs text-neutral-500">Compare pricing specs, inventory, ratings, and features</p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-2 text-neutral-400 hover:text-neutral-700 hover:bg-neutral-200/60 rounded-xl transition-all cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Comparison Content */}
          <div className="p-4 sm:p-6 overflow-x-auto">
            {comparedProducts.length === 0 ? (
              <div className="py-16 text-center space-y-3">
                <ArrowRightLeft className="w-10 h-10 text-neutral-300 mx-auto" />
                <h3 className="font-semibold text-neutral-900 text-base">No products selected for comparison</h3>
                <p className="text-xs text-neutral-500 max-w-sm mx-auto">
                  Click the compare icon on any product card in the catalog to add up to 2 items for side-by-side comparison.
                </p>
                <button
                  onClick={onClose}
                  className="px-5 py-2.5 bg-neutral-900 text-white text-xs font-semibold rounded-xl hover:bg-neutral-800 transition-all cursor-pointer shadow-sm"
                >
                  Return to Catalog
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 min-w-[600px]">
                {comparedProducts.map((product) => {
                  const defaultVariant = product.variants[0] || { id: 'default', name: 'Standard', sku: 'STD', stock: product.totalStock };
                  const hasDiscount = !!product.discountPrice && product.discountPrice < product.basePrice;
                  const currentPrice = product.discountPrice || product.basePrice;
                  const isOutOfStock = product.totalStock <= 0;

                  return (
                    <div key={product.id} className="bg-neutral-50/60 border border-neutral-200/80 rounded-2xl p-4 sm:p-5 flex flex-col justify-between space-y-5 relative">
                      {/* Remove button */}
                      <button
                        onClick={() => onRemoveCompare(product.id)}
                        title="Remove from comparison"
                        className="absolute top-4 right-4 p-1.5 bg-white border border-neutral-200 text-neutral-500 hover:text-rose-600 hover:border-rose-300 rounded-xl shadow-xs transition-all cursor-pointer z-10"
                      >
                        <X className="w-4 h-4" />
                      </button>

                      {/* Product Header */}
                      <div className="space-y-4">
                        <div 
                          onClick={() => {
                            onSelectProduct(product);
                            onClose();
                          }}
                          className="aspect-video rounded-xl overflow-hidden bg-white border border-neutral-200 cursor-pointer group"
                        >
                          <img 
                            src={product.images[0]} 
                            alt={product.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        </div>

                        <div>
                          <div className="flex items-center gap-2 mb-1.5">
                            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 bg-neutral-200/80 text-neutral-700 rounded-md">
                              {product.category}
                            </span>
                            {product.isFlashSale && (
                              <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 bg-amber-500 text-white rounded-md">
                                <Zap className="w-3 h-3 fill-white" /> Flash Sale
                              </span>
                            )}
                          </div>

                          <h3 
                            onClick={() => {
                              onSelectProduct(product);
                              onClose();
                            }}
                            className="text-base font-bold text-neutral-900 cursor-pointer hover:text-neutral-700 transition-colors leading-snug"
                          >
                            {product.name}
                          </h3>

                          <p className="text-xs text-neutral-500 mt-1 line-clamp-2">
                            {product.tagline}
                          </p>
                        </div>

                        {/* Pricing & Rating Specs */}
                        <div className="grid grid-cols-2 gap-3 p-3 bg-white rounded-xl border border-neutral-200 text-xs">
                          <div>
                            <span className="text-neutral-400 block text-[10px] uppercase font-mono">Price</span>
                            <div className="flex items-baseline gap-1.5 mt-0.5">
                              <span className="text-base font-extrabold text-neutral-950">${currentPrice}</span>
                              {hasDiscount && (
                                <span className="text-neutral-400 line-through text-[11px]">${product.basePrice}</span>
                              )}
                            </div>
                          </div>

                          <div>
                            <span className="text-neutral-400 block text-[10px] uppercase font-mono">Rating</span>
                            <div className="flex items-center gap-1 mt-0.5">
                              <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                              <span className="font-bold text-neutral-900">{product.rating}</span>
                              <span className="text-neutral-400 text-[10px]">({product.reviewCount})</span>
                            </div>
                          </div>
                        </div>

                        {/* Detailed Attributes Table */}
                        <div className="space-y-2 text-xs divide-y divide-neutral-200/60">
                          <div className="flex justify-between py-2">
                            <span className="text-neutral-500 font-medium">Inventory Stock</span>
                            <span className={`font-semibold ${product.totalStock > 0 ? 'text-emerald-700' : 'text-rose-600'}`}>
                              {product.totalStock > 0 ? `${product.totalStock} units available` : 'Out of Stock'}
                            </span>
                          </div>

                          <div className="flex justify-between py-2">
                            <span className="text-neutral-500 font-medium">SKU / Code</span>
                            <span className="font-mono text-neutral-900">{defaultVariant.sku}</span>
                          </div>

                          <div className="flex justify-between py-2">
                            <span className="text-neutral-500 font-medium">Variants Available</span>
                            <span className="font-semibold text-neutral-900">{product.variants.length} options</span>
                          </div>

                          <div className="flex justify-between py-2">
                            <span className="text-neutral-500 font-medium">Tags</span>
                            <span className="font-medium text-neutral-800 text-right truncate max-w-[200px]">
                              {product.tags.map(t => `#${t}`).join(', ')}
                            </span>
                          </div>

                          <div className="flex justify-between py-2">
                            <span className="text-neutral-500 font-medium">Shipping Guarantee</span>
                            <span className="font-semibold text-neutral-900 flex items-center gap-1">
                              <Truck className="w-3.5 h-3.5 text-emerald-600" /> Free 2-Day
                            </span>
                          </div>

                          <div className="flex justify-between py-2">
                            <span className="text-neutral-500 font-medium">Warranty</span>
                            <span className="font-semibold text-neutral-900 flex items-center gap-1">
                              <ShieldCheck className="w-3.5 h-3.5 text-blue-600" /> 2-Year Full
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Action Button */}
                      <div className="pt-2">
                        <button
                          onClick={() => onAddToCart(product, defaultVariant, 1)}
                          disabled={isOutOfStock || product.isDeleted}
                          className="w-full py-2.5 px-4 bg-neutral-900 hover:bg-neutral-800 text-white rounded-xl text-xs font-semibold shadow-sm transition-all flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                        >
                          <ShoppingBag className="w-4 h-4" />
                          <span>Add to Cart - ${currentPrice}</span>
                        </button>
                      </div>
                    </div>
                  );
                })}

                {comparedProducts.length === 1 && (
                  <div className="border-2 border-dashed border-neutral-300 rounded-2xl p-8 flex flex-col items-center justify-center text-center space-y-3 bg-neutral-50/40">
                    <div className="w-12 h-12 rounded-full bg-neutral-200/80 flex items-center justify-center text-neutral-500 font-bold text-lg">
                      +
                    </div>
                    <div>
                      <h4 className="font-semibold text-neutral-900 text-sm">Add a second product</h4>
                      <p className="text-xs text-neutral-500 max-w-xs mt-1">
                        Select another product from the catalog to compare pricing specs, features, and ratings side-by-side.
                      </p>
                    </div>
                    <button
                      onClick={onClose}
                      className="px-4 py-2 bg-white border border-neutral-300 rounded-xl text-xs font-semibold text-neutral-800 hover:bg-neutral-100 transition-all cursor-pointer shadow-xs"
                    >
                      Browse Catalog
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
};
