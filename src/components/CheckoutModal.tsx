import React, { useState } from 'react';
import { CartItem, ShippingAddress, UserProfile, Order } from '../types';
import { api } from '../services/api';
import confetti from 'canvas-confetti';
import { audioSynth } from '../services/audioSynth';
import { 
  CheckCircle2, 
  CreditCard, 
  Lock, 
  MapPin, 
  Plus, 
  ShieldCheck, 
  Truck, 
  User, 
  X, 
  Zap,
  ArrowRight,
  QrCode,
  DollarSign,
  ChevronRight,
  ClipboardCheck
} from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  cartSummary: {
    items: CartItem[];
    subtotal: number;
    discountAmount: number;
    couponCode?: string;
    loyaltyPointsUsed: number;
    loyaltyPointsDiscount: number;
    shippingFee: number;
    taxAmount: number;
    total: number;
  };
  userProfile: UserProfile;
  onOrderSuccess: (order: Order) => void;
}

export const CheckoutModal: React.FC<Props> = ({
  isOpen,
  onClose,
  cartSummary,
  userProfile,
  onOrderSuccess
}) => {
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3>(1);
  const [isGuest, setIsGuest] = useState(false);
  const [selectedAddressId, setSelectedAddressId] = useState<string>(
    userProfile.savedAddresses[0]?.id || 'custom'
  );
  
  // Custom Address state
  const [fullName, setFullName] = useState(userProfile.name);
  const [email, setEmail] = useState(userProfile.email);
  const [phone, setPhone] = useState('+1 (555) 234-8901');
  const [addressLine1, setAddressLine1] = useState('742 Evergreen Terrace, Suite 4B');
  const [city, setCity] = useState('San Francisco');
  const [state, setState] = useState('California');
  const [postalCode, setPostalCode] = useState('94107');
  const [country, setCountry] = useState('United States');

  // Gift Options
  const [isGift, setIsGift] = useState(false);
  const [giftMessage, setGiftMessage] = useState('');

  // Payment Method
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'upi' | 'cod'>('card');
  const [cardNumber, setCardNumber] = useState('4242 •••• •••• 4242');
  const [cardExpiry, setCardExpiry] = useState('12/28');
  const [cardCvc, setCardCvc] = useState('888');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  if (!isOpen) return null;

  const activeAddress: ShippingAddress = selectedAddressId !== 'custom'
    ? userProfile.savedAddresses.find(a => a.id === selectedAddressId) || {
        id: 'addr-fallback',
        title: 'Custom Shipping Address',
        fullName,
        phone,
        addressLine1,
        city,
        state,
        postalCode,
        country,
        isDefault: false
      }
    : {
        id: `addr-custom-${Date.now()}`,
        title: 'Entered Address',
        fullName,
        phone,
        addressLine1,
        city,
        state,
        postalCode,
        country,
        isDefault: false
      };

  const validateStep1 = () => {
    if (!email || !activeAddress.fullName || !activeAddress.addressLine1 || !activeAddress.city || !activeAddress.state || !activeAddress.postalCode) {
      setErrorMessage("Please fill out all required shipping fields.");
      return false;
    }
    setErrorMessage(null);
    return true;
  };

  const handlePlaceOrder = async () => {
    try {
      setIsSubmitting(true);
      setErrorMessage(null);

      const orderPayload = {
        userId: isGuest ? undefined : userProfile.id,
        isGuest,
        customerName: activeAddress.fullName,
        customerEmail: email,
        customerPhone: activeAddress.phone,
        items: cartSummary.items.map(item => ({
          productId: item.productId,
          variantId: item.variantId,
          productName: item.product.name,
          variantName: item.selectedVariant.name,
          image: item.product.images[0],
          price: item.unitPrice,
          quantity: item.quantity,
          total: item.unitPrice * item.quantity,
          productSku: item.selectedVariant.sku
        })),
        subtotal: cartSummary.subtotal,
        discountAmount: cartSummary.discountAmount,
        couponCode: cartSummary.couponCode,
        loyaltyPointsUsed: cartSummary.loyaltyPointsUsed,
        loyaltyPointsDiscount: cartSummary.loyaltyPointsDiscount,
        shippingFee: cartSummary.shippingFee,
        taxAmount: cartSummary.taxAmount,
        total: cartSummary.total + (isGift ? 15 : 0),
        isGift,
        giftMessage,
        shippingAddress: activeAddress,
        paymentMethod
      };

      const res = await api.createOrder(orderPayload);
      setConfirmedOrder(res.data);

      // Trigger Celebration Confetti and Gratitude Audio Space
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 }
        });
        audioSynth.triggerGratitudeTransition();
      } catch (err) {
        // Safe fallback
      }

      onOrderSuccess(res.data);
    } catch (err: any) {
      setErrorMessage(err.message || 'Failed to process checkout');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getStepStatus = (step: 1 | 2 | 3) => {
    if (currentStep > step) return 'completed';
    if (currentStep === step) return 'current';
    return 'upcoming';
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-sm overflow-y-auto animate-fadeIn">
      <div className="bg-white rounded-3xl max-w-4xl w-full shadow-2xl overflow-hidden border border-neutral-200 my-auto flex flex-col md:flex-row">
        
        {/* Left Side: Progress & Order Summary (Hidden on mobile if completed) */}
        {!confirmedOrder && (
          <div className="md:w-1/3 bg-neutral-900 text-white p-6 flex flex-col justify-between hidden md:flex shrink-0">
            <div>
              <h2 className="text-xl font-bold tracking-tight mb-8 flex items-center gap-2">
                <Lock className="w-5 h-5 text-emerald-400" />
                Checkout
              </h2>
              
              {/* Stepper Vertical */}
              <div className="space-y-6">
                <div className={`flex items-center gap-3 transition-opacity ${getStepStatus(1) === 'upcoming' ? 'opacity-40' : 'opacity-100'}`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${getStepStatus(1) === 'completed' ? 'bg-emerald-500 text-white' : getStepStatus(1) === 'current' ? 'bg-white text-neutral-900' : 'bg-neutral-800 text-neutral-500'}`}>
                    {getStepStatus(1) === 'completed' ? <CheckCircle2 className="w-4 h-4" /> : '1'}
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm font-semibold">Shipping</span>
                    <span className="text-xs text-neutral-400">Where to deliver?</span>
                  </div>
                </div>
                <div className="ml-4 w-0.5 h-6 bg-neutral-800 rounded-full" />
                <div className={`flex items-center gap-3 transition-opacity ${getStepStatus(2) === 'upcoming' ? 'opacity-40' : 'opacity-100'}`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${getStepStatus(2) === 'completed' ? 'bg-emerald-500 text-white' : getStepStatus(2) === 'current' ? 'bg-white text-neutral-900' : 'bg-neutral-800 text-neutral-500'}`}>
                    {getStepStatus(2) === 'completed' ? <CheckCircle2 className="w-4 h-4" /> : '2'}
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm font-semibold">Payment</span>
                    <span className="text-xs text-neutral-400">Secure transaction</span>
                  </div>
                </div>
                <div className="ml-4 w-0.5 h-6 bg-neutral-800 rounded-full" />
                <div className={`flex items-center gap-3 transition-opacity ${getStepStatus(3) === 'upcoming' ? 'opacity-40' : 'opacity-100'}`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${getStepStatus(3) === 'completed' ? 'bg-emerald-500 text-white' : getStepStatus(3) === 'current' ? 'bg-white text-neutral-900' : 'bg-neutral-800 text-neutral-500'}`}>
                    {getStepStatus(3) === 'completed' ? <CheckCircle2 className="w-4 h-4" /> : '3'}
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm font-semibold">Review</span>
                    <span className="text-xs text-neutral-400">Confirm order</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-neutral-800">
              <div className="text-xs text-neutral-400 mb-2">Order Summary ({cartSummary.items.length} items)</div>
              <div className="text-2xl font-bold">${(cartSummary.total + (isGift ? 15 : 0)).toFixed(2)}</div>
              {isGift && <div className="text-xs text-neutral-400 mt-1 flex justify-between"><span>Gift Wrap</span><span>+$15.00</span></div>}
            </div>
          </div>
        )}

        <div className={`flex-1 flex flex-col max-h-[90vh] sm:max-h-[85vh] ${confirmedOrder ? 'w-full' : ''}`}>
          {/* Header Mobile / Close */}
          <div className="flex items-center justify-between px-5 sm:px-6 py-3.5 sm:py-4 border-b border-neutral-200 bg-neutral-50/50">
            <div className="flex items-center gap-2 md:hidden">
              <Lock className="w-4 h-4 text-neutral-900" />
              <h2 className="text-sm font-bold text-neutral-900">Step {currentStep} of 3</h2>
            </div>
            {!confirmedOrder && (
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 text-neutral-400 hover:text-neutral-900 rounded-lg hover:bg-neutral-200/50 transition-colors cursor-pointer ml-auto"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>

          <div className="p-4 sm:p-6 overflow-y-auto scrollbar-none flex-1">
            {confirmedOrder ? (
              /* Order Confirmation Screen */
              <div className="text-center space-y-6 max-w-lg mx-auto py-8">
                <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-inner">
                  <CheckCircle2 className="w-10 h-10" />
                </div>

                <div className="space-y-2">
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 uppercase tracking-wider">
                    Payment Authorized
                  </span>
                  <h2 className="text-3xl font-bold text-neutral-900">Order Confirmed!</h2>
                  <p className="text-xs text-neutral-500 font-mono">
                    Order Reference: #{confirmedOrder.id} • Tracking: {confirmedOrder.trackingNumber}
                  </p>
                </div>

                <div className="p-5 bg-neutral-50 rounded-2xl border border-neutral-200/80 text-left text-xs space-y-3">
                  <div className="flex justify-between pb-3 border-b border-neutral-200">
                    <span className="text-neutral-500">Delivering To:</span>
                    <span className="font-semibold text-neutral-900">{confirmedOrder.customerName} ({confirmedOrder.shippingAddress.city}, {confirmedOrder.shippingAddress.state})</span>
                  </div>
                  <div className="flex justify-between pb-3 border-b border-neutral-200">
                    <span className="text-neutral-500">Items Count:</span>
                    <span className="font-semibold text-neutral-900">{confirmedOrder.items.length} pieces</span>
                  </div>
                  <div className="flex justify-between pb-3 border-b border-neutral-200">
                    <span className="text-neutral-500">Total Charged:</span>
                    <span className="font-bold text-base text-neutral-900">${confirmedOrder.total.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-emerald-700 pt-1">
                    <span>Loyalty Points Earned:</span>
                    <span className="font-bold">+{confirmedOrder.loyaltyPointsEarned} pts</span>
                  </div>
                </div>

                <p className="text-xs text-neutral-500 leading-relaxed">
                  We have sent an order receipt and live dispatch updates to <strong className="text-neutral-900">{confirmedOrder.customerEmail}</strong>.
                </p>

                <button
                  onClick={onClose}
                  className="w-full py-4 bg-neutral-900 hover:bg-neutral-800 text-white rounded-xl text-sm font-semibold shadow-md transition-all mt-4"
                >
                  Back to Storefront
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Step 1: Shipping Details */}
                {currentStep === 1 && (
                  <div className="space-y-5 sm:space-y-6 animate-fadeIn">
                    <h3 className="text-lg font-bold text-neutral-900 flex items-center gap-2">
                      <Truck className="w-5 h-5 text-neutral-400" /> Shipping Details
                    </h3>
                    
                    {/* Guest vs Registered Account Selector */}
                    <div className="p-3 sm:p-4 bg-neutral-100 rounded-2xl border border-neutral-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
                      <div className="flex items-center gap-2">
                        <User className="w-4 h-4 text-neutral-700 shrink-0" />
                        <div>
                          <span className="font-semibold text-neutral-900">
                            {isGuest ? 'Guest Checkout Active' : `Logged In as ${userProfile.email}`}
                          </span>
                          <p className="text-[11px] text-neutral-500">
                            {isGuest ? 'No account required. Fast one-click checkout.' : 'Points and address book automatically linked.'}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => setIsGuest(!isGuest)}
                        className="px-3 py-1.5 bg-white border border-neutral-300 rounded-xl text-neutral-800 font-semibold hover:border-neutral-900 transition-colors shadow-xs cursor-pointer self-stretch sm:self-auto text-center"
                      >
                        {isGuest ? 'Switch to Account' : 'Switch to Guest Mode'}
                      </button>
                    </div>

                    {/* Contact Email */}
                    <div>
                      <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-600 mb-1.5">
                        Contact Email
                      </label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="For receipts and updates"
                        className="w-full px-3.5 py-2.5 bg-neutral-50 border border-neutral-300 rounded-xl text-xs focus:ring-1 focus:ring-neutral-900 focus:outline-none"
                      />
                    </div>

                    {/* Shipping Address Selection */}
                    <div className="space-y-3">
                      <label className="block text-[11px] font-semibold uppercase tracking-wider text-neutral-600 mb-1">
                        Shipping Address
                      </label>

                      {/* Saved Address Cards */}
                      {!isGuest && userProfile.savedAddresses.length > 0 && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {userProfile.savedAddresses.map((addr) => (
                            <div
                              key={addr.id}
                              onClick={() => setSelectedAddressId(addr.id)}
                              className={`p-3 rounded-xl border cursor-pointer text-xs transition-all ${
                                selectedAddressId === addr.id
                                  ? 'border-neutral-900 bg-neutral-900 text-white shadow-sm'
                                  : 'border-neutral-200 bg-neutral-50 hover:bg-neutral-100 text-neutral-800'
                              }`}
                            >
                              <div className="flex items-center justify-between font-semibold">
                                <span>{addr.title}</span>
                                {addr.isDefault && (
                                  <span className="text-[10px] uppercase font-mono px-1.5 py-0.2 rounded bg-white/20">
                                    Default
                                  </span>
                                )}
                              </div>
                              <div className="text-[11px] opacity-80 mt-1">
                                {addr.fullName} • {addr.addressLine1}, {addr.city}
                              </div>
                            </div>
                          ))}
                          
                          <div
                            onClick={() => setSelectedAddressId('custom')}
                            className={`p-3 rounded-xl border cursor-pointer text-xs flex items-center justify-center gap-1.5 transition-all ${
                              selectedAddressId === 'custom'
                                ? 'border-neutral-900 bg-neutral-900 text-white'
                                : 'border-dashed border-neutral-300 bg-white hover:bg-neutral-50 text-neutral-600'
                            }`}
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>Use New Custom Address</span>
                          </div>
                        </div>
                      )}

                      {/* Custom Address Input Form */}
                      {(isGuest || selectedAddressId === 'custom' || userProfile.savedAddresses.length === 0) && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 bg-neutral-50 rounded-2xl border border-neutral-200">
                          <div>
                            <label className="block text-[11px] font-semibold text-neutral-600 mb-1">Full Name</label>
                            <input
                              type="text"
                              required
                              value={fullName}
                              onChange={(e) => setFullName(e.target.value)}
                              className="w-full px-3 py-2 bg-white border border-neutral-300 rounded-xl text-xs"
                            />
                          </div>

                          <div>
                            <label className="block text-[11px] font-semibold text-neutral-600 mb-1">Phone Number</label>
                            <input
                              type="tel"
                              required
                              value={phone}
                              onChange={(e) => setPhone(e.target.value)}
                              className="w-full px-3 py-2 bg-white border border-neutral-300 rounded-xl text-xs"
                            />
                          </div>

                          <div className="sm:col-span-2">
                            <label className="block text-[11px] font-semibold text-neutral-600 mb-1">Address Line</label>
                            <input
                              type="text"
                              required
                              value={addressLine1}
                              onChange={(e) => setAddressLine1(e.target.value)}
                              placeholder="Street, apartment or suite"
                              className="w-full px-3 py-2 bg-white border border-neutral-300 rounded-xl text-xs"
                            />
                          </div>

                          <div>
                            <label className="block text-[11px] font-semibold text-neutral-600 mb-1">City</label>
                            <input
                              type="text"
                              required
                              value={city}
                              onChange={(e) => setCity(e.target.value)}
                              className="w-full px-3 py-2 bg-white border border-neutral-300 rounded-xl text-xs"
                            />
                          </div>

                          <div className="grid grid-cols-2 gap-2">
                            <div>
                              <label className="block text-[11px] font-semibold text-neutral-600 mb-1">State</label>
                              <input
                                type="text"
                                required
                                value={state}
                                onChange={(e) => setState(e.target.value)}
                                className="w-full px-3 py-2 bg-white border border-neutral-300 rounded-xl text-xs"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-semibold text-neutral-600 mb-1">Postal Code</label>
                              <input
                                type="text"
                                required
                                value={postalCode}
                                onChange={(e) => setPostalCode(e.target.value)}
                                className="w-full px-3 py-2 bg-white border border-neutral-300 rounded-xl text-xs"
                              />
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                    
                    {/* Gift Options */}
                    <div className="pt-2">
                      <div 
                        onClick={() => setIsGift(!isGift)}
                        className={`p-4 rounded-2xl border cursor-pointer transition-all flex items-start gap-3 ${
                          isGift 
                            ? 'border-neutral-900 bg-neutral-900 text-white' 
                            : 'border-neutral-200 bg-neutral-50 hover:bg-neutral-100 text-neutral-800'
                        }`}
                      >
                        <div className={`mt-0.5 shrink-0 w-4 h-4 rounded-sm border flex items-center justify-center ${isGift ? 'bg-white border-white text-neutral-900' : 'border-neutral-300'}`}>
                          {isGift && <CheckCircle2 className="w-3 h-3" />}
                        </div>
                        <div className="flex-1">
                          <span className="text-[13px] font-bold block mb-1">Add Premium Gift Wrapping (+$15.00)</span>
                          <span className={`text-[11px] block ${isGift ? 'text-neutral-300' : 'text-neutral-500'}`}>
                            Your items will be wrapped in our signature sustainable linen boxes with a personalized note.
                          </span>
                        </div>
                      </div>

                      {isGift && (
                        <div className="mt-3 animate-fadeIn">
                          <label className="block text-[11px] font-semibold text-neutral-600 mb-1">Gift Message (Optional)</label>
                          <textarea
                            value={giftMessage}
                            onChange={(e) => setGiftMessage(e.target.value)}
                            rows={3}
                            placeholder="Write a personalized note for the recipient..."
                            className="w-full px-3 py-2 bg-white border border-neutral-300 rounded-xl text-xs resize-none focus:ring-1 focus:ring-neutral-900 focus:outline-none"
                          />
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Step 2: Payment Details */}
                {currentStep === 2 && (
                  <div className="space-y-5 sm:space-y-6 animate-fadeIn">
                    <h3 className="text-lg font-bold text-neutral-900 flex items-center gap-2">
                      <CreditCard className="w-5 h-5 text-neutral-400" /> Payment Method
                    </h3>

                    {/* Payment Method Simulator */}
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 xs:grid-cols-3 gap-2">
                        <button
                          type="button"
                          onClick={() => setPaymentMethod('card')}
                          className={`p-3 rounded-xl border text-xs font-medium flex flex-row xs:flex-col items-center justify-center gap-1.5 transition-all cursor-pointer ${
                            paymentMethod === 'card'
                              ? 'border-neutral-900 bg-neutral-900 text-white shadow-sm'
                              : 'border-neutral-200 bg-neutral-50 hover:bg-neutral-100 text-neutral-700'
                          }`}
                        >
                          <CreditCard className="w-4 h-4" />
                          <span>Credit / Debit</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setPaymentMethod('upi')}
                          className={`p-3 rounded-xl border text-xs font-medium flex flex-row xs:flex-col items-center justify-center gap-1.5 transition-all cursor-pointer ${
                            paymentMethod === 'upi'
                              ? 'border-neutral-900 bg-neutral-900 text-white shadow-sm'
                              : 'border-neutral-200 bg-neutral-50 hover:bg-neutral-100 text-neutral-700'
                          }`}
                        >
                          <QrCode className="w-4 h-4" />
                          <span>Instant UPI</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setPaymentMethod('cod')}
                          className={`p-3 rounded-xl border text-xs font-medium flex flex-row xs:flex-col items-center justify-center gap-1.5 transition-all cursor-pointer ${
                            paymentMethod === 'cod'
                              ? 'border-neutral-900 bg-neutral-900 text-white shadow-sm'
                              : 'border-neutral-200 bg-neutral-50 hover:bg-neutral-100 text-neutral-700'
                          }`}
                        >
                          <DollarSign className="w-4 h-4" />
                          <span>Cash on Delivery</span>
                        </button>
                      </div>

                      {paymentMethod === 'card' && (
                        <div className="p-4 bg-neutral-50 rounded-2xl border border-neutral-200 space-y-4">
                          <div className="flex items-center justify-between text-xs text-neutral-400 mb-2">
                            <span>Simulated Payment Gateway</span>
                            <ShieldCheck className="w-4 h-4 text-emerald-500" />
                          </div>
                          <div>
                            <label className="block text-[11px] font-semibold text-neutral-600 mb-1">Card Number</label>
                            <input
                              type="text"
                              value={cardNumber}
                              onChange={(e) => setCardNumber(e.target.value)}
                              className="w-full px-3 py-2 bg-white border border-neutral-300 rounded-xl text-xs font-mono"
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <label className="block text-[11px] font-semibold text-neutral-600 mb-1">Expiry</label>
                              <input
                                type="text"
                                value={cardExpiry}
                                onChange={(e) => setCardExpiry(e.target.value)}
                                className="w-full px-3 py-2 bg-white border border-neutral-300 rounded-xl text-xs font-mono"
                              />
                            </div>
                            <div>
                              <label className="block text-[11px] font-semibold text-neutral-600 mb-1">CVC / CVV</label>
                              <input
                                type="password"
                                value={cardCvc}
                                onChange={(e) => setCardCvc(e.target.value)}
                                className="w-full px-3 py-2 bg-white border border-neutral-300 rounded-xl text-xs font-mono"
                              />
                            </div>
                          </div>
                        </div>
                      )}
                      {paymentMethod !== 'card' && (
                        <div className="p-6 text-center bg-neutral-50 rounded-2xl border border-neutral-200 text-xs text-neutral-600">
                          Selected {paymentMethod === 'upi' ? 'Instant UPI' : 'Cash on Delivery'}. Instructions will be provided on the next step.
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Step 3: Review */}
                {currentStep === 3 && (
                  <div className="space-y-5 sm:space-y-6 animate-fadeIn">
                    <h3 className="text-lg font-bold text-neutral-900 flex items-center gap-2">
                      <ClipboardCheck className="w-5 h-5 text-neutral-400" /> Review & Submit
                    </h3>

                    <div className="space-y-4">
                      <div className="p-4 rounded-2xl border border-neutral-200 bg-neutral-50 text-xs">
                        <div className="flex justify-between items-center mb-3">
                          <h4 className="font-bold text-neutral-900 uppercase tracking-wider">Shipping To</h4>
                          <button onClick={() => setCurrentStep(1)} className="text-neutral-500 hover:text-neutral-900 font-medium underline">Edit</button>
                        </div>
                        <div className="space-y-1 text-neutral-700">
                          <p className="font-semibold">{activeAddress.fullName}</p>
                          <p>{activeAddress.addressLine1}</p>
                          <p>{activeAddress.city}, {activeAddress.state} {activeAddress.postalCode}</p>
                          <p>{email}</p>
                        </div>
                      </div>

                      <div className="p-4 rounded-2xl border border-neutral-200 bg-neutral-50 text-xs">
                        <div className="flex justify-between items-center mb-3">
                          <h4 className="font-bold text-neutral-900 uppercase tracking-wider">Payment Method</h4>
                          <button onClick={() => setCurrentStep(2)} className="text-neutral-500 hover:text-neutral-900 font-medium underline">Edit</button>
                        </div>
                        <div className="flex items-center gap-2 text-neutral-700">
                          {paymentMethod === 'card' && <><CreditCard className="w-4 h-4" /> Credit Card ends in {cardNumber.slice(-4)}</>}
                          {paymentMethod === 'upi' && <><QrCode className="w-4 h-4" /> Instant UPI Gateway</>}
                          {paymentMethod === 'cod' && <><DollarSign className="w-4 h-4" /> Cash on Delivery</>}
                        </div>
                      </div>

                      {isGift && (
                        <div className="p-4 rounded-2xl border border-neutral-200 bg-emerald-50 text-xs border-emerald-100">
                          <h4 className="font-bold text-emerald-900 uppercase tracking-wider mb-2 flex items-center gap-1.5"><Zap className="w-3.5 h-3.5" /> Premium Gift Wrapping</h4>
                          <p className="text-emerald-800">Your order will be packaged in signature linen boxes.</p>
                          {giftMessage && <p className="mt-2 pt-2 border-t border-emerald-200/60 text-emerald-800 italic">"{giftMessage}"</p>}
                        </div>
                      )}
                      
                      {errorMessage && (
                        <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs">
                          {errorMessage}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Sticky Action Footer */}
          {!confirmedOrder && (
            <div className="p-4 sm:p-5 bg-neutral-50 border-t border-neutral-200 flex items-center justify-between gap-3 mt-auto shrink-0">
              {currentStep > 1 ? (
                <button
                  type="button"
                  onClick={() => setCurrentStep((prev) => (prev - 1) as 1 | 2)}
                  className="px-4 py-2.5 text-xs font-semibold text-neutral-600 hover:text-neutral-900 transition-colors"
                >
                  Back
                </button>
              ) : (
                <div /> // Spacer
              )}

              {currentStep < 3 ? (
                <button
                  type="button"
                  onClick={() => {
                    if (currentStep === 1 && validateStep1()) {
                      setCurrentStep(2);
                    } else if (currentStep === 2) {
                      setCurrentStep(3);
                    }
                  }}
                  className="flex items-center gap-2 px-6 py-2.5 bg-neutral-900 hover:bg-neutral-800 text-white rounded-xl text-xs font-semibold shadow-md transition-all active:scale-[0.99] cursor-pointer"
                >
                  <span>Continue</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handlePlaceOrder}
                  disabled={isSubmitting}
                  className="flex items-center justify-center gap-2 px-6 py-2.5 bg-neutral-900 hover:bg-neutral-800 text-white rounded-xl text-xs font-semibold shadow-md transition-all active:scale-[0.99] disabled:opacity-50 cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span>{isSubmitting ? 'Processing...' : `Place Order • $${cartSummary.total.toFixed(2)}`}</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
