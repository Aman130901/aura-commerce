import React from 'react';
import { Product, ProductVariant } from '../types';
import { motion } from 'motion/react';
import { Heart, ShoppingBag, Trash2, X, Plus } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  wishlistProducts: Product[];
  onRemoveWishlist: (productId: string) => void;
  onAddToCart: (product: Product, variant: ProductVariant, quantity: number) => void;
  onSelectProduct: (product: Product) => void;
}

export const WishlistDrawer: React.FC<Props> = ({
  isOpen,
  onClose,
  wishlistProducts,
  onRemoveWishlist,
  onAddToCart,
  onSelectProduct
}) => {
  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        className="absolute inset-0 bg-black/50 backdrop-blur-xs"
        onClick={onClose}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-0 sm:pl-10 pointer-events-none">
        <motion.div
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          transition={{ type: 'spring', damping: 28, stiffness: 300 }}
          className="w-screen max-w-full sm:max-w-md bg-white shadow-2xl flex flex-col h-full pointer-events-auto"
        >
          {/* Header */}
          <div className="p-4 sm:p-5 border-b border-neutral-200 flex items-center justify-between bg-neutral-50/50">
            <div className="flex items-center gap-2">
              <Heart className="w-5 h-5 text-rose-500 fill-rose-500" />
              <h2 className="text-base font-bold text-neutral-900">Saved Wishlist ({wishlistProducts.length})</h2>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 text-neutral-400 hover:text-neutral-900 rounded-lg hover:bg-neutral-200/50 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* List */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 divide-y divide-neutral-100 scrollbar-none">
            {wishlistProducts.length === 0 ? (
              <div className="py-20 text-center space-y-3">
                <Heart className="w-12 h-12 text-neutral-300 mx-auto" />
                <h3 className="text-sm font-semibold text-neutral-900">Your wishlist is empty</h3>
                <p className="text-xs text-neutral-500 max-w-xs mx-auto">
                  Click the heart icon on any design piece to save it for later consideration.
                </p>
              </div>
            ) : (
              wishlistProducts.map((prod) => {
                const defaultVariant = prod.variants[0] || {
                  id: 'default',
                  name: 'Standard',
                  sku: 'STD',
                  stock: prod.totalStock
                };

                return (
                  <div key={prod.id} className="pt-4 first:pt-0 flex gap-4">
                    <img
                      src={prod.images[0]}
                      alt={prod.name}
                      onClick={() => {
                        onSelectProduct(prod);
                        onClose();
                      }}
                      className="w-20 h-20 rounded-xl object-cover border border-neutral-200 shrink-0 cursor-pointer"
                    />

                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h4
                            onClick={() => {
                              onSelectProduct(prod);
                              onClose();
                            }}
                            className="text-xs font-semibold text-neutral-900 truncate hover:underline cursor-pointer"
                          >
                            {prod.name}
                          </h4>
                          <button
                            onClick={() => onRemoveWishlist(prod.id)}
                            className="text-neutral-400 hover:text-rose-600 p-0.5"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <div className="text-xs font-bold text-neutral-900 mt-1">
                          ${prod.discountPrice || prod.basePrice}
                        </div>
                        <span className="text-[10px] text-neutral-400 uppercase font-mono">
                          {prod.category}
                        </span>
                      </div>

                      <button
                        onClick={() => {
                          onAddToCart(prod, defaultVariant, 1);
                          onRemoveWishlist(prod.id);
                        }}
                        disabled={prod.totalStock <= 0 || prod.isDeleted}
                        className="mt-2 flex items-center justify-center gap-1.5 py-1.5 px-3 bg-neutral-900 hover:bg-neutral-800 text-white rounded-xl text-xs font-medium transition-all disabled:opacity-40"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        <span>Move to Bag</span>
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
};
