import React, { useState } from 'react';
import { CartItem, Coupon, UserProfile } from '../types';
import { api } from '../services/api';
import { motion } from 'motion/react';
import { 
  Minus, 
  Plus, 
  Trash2, 
  X, 
  ShoppingBag, 
  Tag, 
  Gift, 
  ArrowRight, 
  Mail, 
  Truck, 
  Sparkles,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQuantity: (productId: string, variantId: string, delta: number) => void;
  onRemoveItem: (productId: string, variantId: string) => void;
  onProceedToCheckout: (cartSummary: {
    items: CartItem[];
    subtotal: number;
    discountAmount: number;
    couponCode?: string;
    loyaltyPointsUsed: number;
    loyaltyPointsDiscount: number;
    shippingFee: number;
    taxAmount: number;
    total: number;
  }) => void;
  userProfile: UserProfile;
  onOpenAbandonedCartModal: () => void;
}

export const CartDrawer: React.FC<Props> = ({
  isOpen,
  onClose,
  items,
  onUpdateQuantity,
  onRemoveItem,
  onProceedToCheckout,
  userProfile,
  onOpenAbandonedCartModal
}) => {
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{ coupon: Coupon; discountAmount: number } | null>(null);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [validatingCoupon, setValidatingCoupon] = useState(false);

  // Sustainable packaging option
  const [packagingOption, setPackagingOption] = useState<'zero_waste' | 'linen'>('zero_waste');

  // Loyalty points redemption state
  const [usePoints, setUsePoints] = useState(false);
  const maxRedeemablePoints = Math.min(userProfile.loyaltyPoints, 500); // 100 points = $5
  const loyaltyDiscount = usePoints ? Math.floor(maxRedeemablePoints / 100) * 5 : 0;

  const baseSubtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const packagingFee = packagingOption === 'linen' ? 5 : 0;
  const subtotal = baseSubtotal + packagingFee;

  const couponDiscount = appliedCoupon ? appliedCoupon.discountAmount : 0;
  const totalDiscount = couponDiscount + loyaltyDiscount;
  const freeShippingThreshold = 100;
  const shippingFee = baseSubtotal >= freeShippingThreshold || items.length === 0 ? 0 : 12;
  const taxableAmount = Math.max(0, subtotal - totalDiscount);
  const taxAmount = Math.round(taxableAmount * 0.0825 * 100) / 100; // 8.25% tax
  const total = Math.max(0, Math.round((taxableAmount + shippingFee + taxAmount) * 100) / 100);

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponCode.trim()) return;

    try {
      setValidatingCoupon(true);
      setCouponError(null);
      const res = await api.validateCoupon(couponCode, baseSubtotal);
      setAppliedCoupon(res.data);
    } catch (err: any) {
      setCouponError(err.message || 'Invalid coupon code');
      setAppliedCoupon(null);
    } finally {
      setValidatingCoupon(false);
    }
  };

  const handleCheckoutClick = () => {
    onProceedToCheckout({
      items,
      subtotal,
      discountAmount: totalDiscount,
      couponCode: appliedCoupon?.coupon.code,
      loyaltyPointsUsed: usePoints ? maxRedeemablePoints : 0,
      loyaltyPointsDiscount: loyaltyDiscount,
      shippingFee,
      taxAmount,
      total
    });
  };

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
              <ShoppingBag className="w-5 h-5 text-neutral-900" />
              <h2 className="text-base font-bold text-neutral-900">Your Bag ({items.length})</h2>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 text-neutral-400 hover:text-neutral-900 rounded-lg hover:bg-neutral-200/50 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Free Shipping & Carbon-Neutral Progress Indicator */}
          {items.length > 0 && (
            <div className="p-3.5 bg-neutral-100/70 border-b border-neutral-200 text-xs">
              <div className="flex items-center justify-between mb-1.5 font-medium text-neutral-700">
                <span className="flex items-center gap-1.5">
                  <Truck className="w-3.5 h-3.5 text-neutral-900" />
                  {baseSubtotal >= freeShippingThreshold ? (
                    <span className="text-emerald-700 font-bold">✨ Free Shipping & 1 Tree Planted!</span>
                  ) : baseSubtotal >= freeShippingThreshold / 2 ? (
                    <span className="text-teal-700 font-semibold">🌱 Carbon-Offset Activated (Add ${(freeShippingThreshold - baseSubtotal).toFixed(2)} to plant a tree)</span>
                  ) : (
                    <span>Add ${(freeShippingThreshold - baseSubtotal).toFixed(2)} for free shipping & tree planting</span>
                  )}
                </span>
                <span className="font-mono text-neutral-500">{Math.min(100, Math.round((baseSubtotal / freeShippingThreshold) * 100))}%</span>
              </div>
              <div className="w-full bg-neutral-200 h-1.5 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    baseSubtotal >= freeShippingThreshold
                      ? 'bg-emerald-600'
                      : baseSubtotal >= freeShippingThreshold / 2
                      ? 'bg-teal-500'
                      : 'bg-neutral-800'
                  }`}
                  style={{ width: `${Math.min(100, (baseSubtotal / freeShippingThreshold) * 100)}%` }}
                />
              </div>
            </div>
          )}

          {/* Cart Item List */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4 divide-y divide-neutral-100">
            {items.length === 0 ? (
              <div className="py-20 text-center space-y-3">
                <ShoppingBag className="w-12 h-12 text-neutral-300 mx-auto" />
                <h3 className="text-sm font-semibold text-neutral-900">Your bag is empty</h3>
                <p className="text-xs text-neutral-500 max-w-xs mx-auto">
                  Explore our tactile keyboards, apparel, and design essentials to add pieces to your cart.
                </p>
                <button
                  onClick={onClose}
                  className="mt-2 px-5 py-2.5 bg-neutral-900 text-white text-xs font-semibold rounded-xl"
                >
                  Start Shopping
                </button>
              </div>
            ) : (
              items.map((item) => (
                <div key={`${item.productId}-${item.variantId}`} className="pt-4 first:pt-0 flex gap-4">
                  <img
                    src={item.product.images[0]}
                    alt={item.product.name}
                    className="w-20 h-20 rounded-xl object-cover border border-neutral-200 shrink-0"
                  />
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h4 className="text-xs font-semibold text-neutral-900 truncate">
                          {item.product.name}
                        </h4>
                        <button
                          onClick={() => onRemoveItem(item.productId, item.variantId)}
                          className="text-neutral-400 hover:text-rose-600 transition-colors p-0.5"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="text-[11px] text-neutral-500 mt-0.5 font-medium">
                        Variant: {item.selectedVariant.name}
                      </div>
                      <div className="text-[11px] font-mono text-neutral-400">
                        SKU: {item.selectedVariant.sku}
                      </div>
                    </div>

                    <div className="flex items-center justify-between mt-2">
                      {/* Quantity Stepper */}
                      <div className="flex items-center border border-neutral-200 rounded-lg bg-neutral-50 p-0.5">
                        <button
                          onClick={() => onUpdateQuantity(item.productId, item.variantId, -1)}
                          className="p-1 text-neutral-600 hover:text-neutral-900 rounded hover:bg-neutral-200/60"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-6 text-center text-xs font-semibold text-neutral-900">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => onUpdateQuantity(item.productId, item.variantId, 1)}
                          className="p-1 text-neutral-600 hover:text-neutral-900 rounded hover:bg-neutral-200/60"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <div className="text-xs font-bold text-neutral-900">
                        ${item.unitPrice * item.quantity}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Cart Footer / Summary & Actions */}
          {items.length > 0 && (
            <div className="p-5 border-t border-neutral-200 bg-neutral-50/70 space-y-4">
              {/* Coupon Code Input */}
              <div>
                <form onSubmit={handleApplyCoupon} className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-neutral-400" />
                    <input
                      type="text"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                      placeholder="Promo code (e.g. WELCOME20)"
                      className="w-full pl-8 pr-3 py-2 bg-white border border-neutral-300 rounded-xl text-xs uppercase font-mono placeholder:normal-case placeholder:font-sans focus:outline-none focus:ring-1 focus:ring-neutral-900"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={validatingCoupon || !couponCode}
                    className="px-3.5 py-2 bg-neutral-900 hover:bg-neutral-800 text-white rounded-xl text-xs font-medium transition-colors disabled:opacity-50"
                  >
                    Apply
                  </button>
                </form>

                {appliedCoupon && (
                  <div className="mt-1.5 flex items-center justify-between text-xs text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
                    <span className="flex items-center gap-1 font-medium">
                      <CheckCircle2 className="w-3 h-3" /> Applied {appliedCoupon.coupon.code} (-${appliedCoupon.discountAmount})
                    </span>
                    <button
                      onClick={() => setAppliedCoupon(null)}
                      className="text-neutral-500 hover:text-neutral-900 underline text-[11px]"
                    >
                      Remove
                    </button>
                  </div>
                )}
                {couponError && (
                  <div className="mt-1.5 flex items-center gap-1 text-xs text-rose-600">
                    <AlertCircle className="w-3 h-3" /> {couponError}
                  </div>
                )}
              </div>

              {/* Loyalty Points Redemption Slider */}
              {userProfile.loyaltyPoints >= 100 && (
                <div className="p-3 bg-amber-50/70 border border-amber-200 rounded-xl space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1.5 font-semibold text-amber-900">
                      <Gift className="w-3.5 h-3.5 text-amber-600" />
                      Redeem Loyalty Points ({userProfile.loyaltyPoints} available)
                    </span>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={usePoints}
                        onChange={(e) => setUsePoints(e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-8 h-4 bg-neutral-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-amber-600"></div>
                    </label>
                  </div>
                  {usePoints && (
                    <div className="text-[11px] text-amber-800 flex items-center justify-between pt-1 border-t border-amber-200/60">
                      <span>Using {maxRedeemablePoints} points</span>
                      <span className="font-bold">-${loyaltyDiscount}.00 discount applied</span>
                    </div>
                  )}
                </div>
              )}

              {/* Sustainable Packaging Selection */}
              <div className="p-3 bg-neutral-50 border border-neutral-200 rounded-xl space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-neutral-800">
                  <Gift className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Choose Eco Packaging Option</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setPackagingOption('zero_waste')}
                    className={`p-2 text-left rounded-lg border text-[10px] transition-all cursor-pointer ${
                      packagingOption === 'zero_waste'
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-950 font-semibold shadow-xs'
                        : 'bg-white border-neutral-200 text-neutral-500 hover:border-neutral-300'
                    }`}
                  >
                    <div className="font-bold">Zero-Waste Box</div>
                    <div className="text-[9px] text-neutral-400 mt-0.5">100% Recyclable (Free)</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPackagingOption('linen')}
                    className={`p-2 text-left rounded-lg border text-[10px] transition-all cursor-pointer ${
                      packagingOption === 'linen'
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-950 font-semibold shadow-xs'
                        : 'bg-white border-neutral-200 text-neutral-500 hover:border-neutral-300'
                    }`}
                  >
                    <div className="font-bold">Organic Linen Pouch</div>
                    <div className="text-[9px] text-neutral-400 mt-0.5">Hand-woven cotton (+$5.00)</div>
                  </button>
                </div>
              </div>

              {/* Financial Calculation Breakdown */}
              <div className="space-y-1.5 text-xs text-neutral-600 border-t border-neutral-200 pt-3">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-medium text-neutral-900">${baseSubtotal.toFixed(2)}</span>
                </div>
                {packagingFee > 0 && (
                  <div className="flex justify-between text-neutral-600">
                    <span>Linen Gift Packaging</span>
                    <span className="font-medium text-neutral-900">+${packagingFee.toFixed(2)}</span>
                  </div>
                )}
                {totalDiscount > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Discounts (Coupons / Points)</span>
                    <span>-${totalDiscount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Shipping</span>
                  <span>{shippingFee === 0 ? <strong className="text-emerald-700 font-bold">FREE</strong> : `$${shippingFee.toFixed(2)}`}</span>
                </div>
                <div className="flex justify-between">
                  <span>Estimated Tax (8.25%)</span>
                  <span>${taxAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm font-bold text-neutral-900 pt-2 border-t border-neutral-200">
                  <span>Total</span>
                  <span className="text-base">${total.toFixed(2)}</span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2">
                <button
                  onClick={handleCheckoutClick}
                  className="w-full flex items-center justify-center gap-2 py-3.5 bg-neutral-900 hover:bg-neutral-800 text-white rounded-xl text-xs font-semibold shadow-md transition-all active:scale-[0.99]"
                >
                  <span>Proceed to Checkout</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                {/* Abandoned Cart Pipeline Simulation Trigger */}
                <button
                  type="button"
                  onClick={onOpenAbandonedCartModal}
                  className="w-full flex items-center justify-center gap-1.5 py-2 text-neutral-500 hover:text-neutral-900 text-[11px] font-medium transition-colors"
                >
                  <Mail className="w-3.5 h-3.5" />
                  Simulate Abandoned Cart Email Recovery Pipeline
                </button>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};
