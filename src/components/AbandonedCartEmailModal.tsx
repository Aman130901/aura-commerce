import React, { useState } from 'react';
import { CartItem, UserProfile } from '../types';
import { api } from '../services/api';
import { Mail, CheckCircle2, ShoppingBag, ArrowRight, X, Sparkles, Send } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  userProfile: UserProfile;
}

export const AbandonedCartEmailModal: React.FC<Props> = ({
  isOpen,
  onClose,
  items,
  userProfile
}) => {
  const [emailSent, setEmailSent] = useState(false);
  const [sending, setSending] = useState(false);

  if (!isOpen) return null;

  const subtotal = items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);

  const handleSendReminder = async () => {
    try {
      setSending(true);
      await api.sendAbandonedCartReminder(items.length, subtotal);
      setEmailSent(true);
    } catch (err) {
      alert('Failed to dispatch abandoned cart email');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl overflow-hidden border border-neutral-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-neutral-900 text-white">
          <div className="flex items-center gap-2">
            <Mail className="w-5 h-5 text-neutral-300" />
            <div>
              <h2 className="text-sm font-bold tracking-tight">Abandoned Cart Email Recovery Pipeline</h2>
              <p className="text-[10px] text-neutral-400">Previewing automated background recovery email template</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-neutral-400 hover:text-white rounded-lg hover:bg-neutral-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Email Visualizer */}
        <div className="p-6 max-h-[75vh] overflow-y-auto space-y-6">
          {/* Simulated Email Envelope Header */}
          <div className="p-4 bg-neutral-50 rounded-2xl border border-neutral-200 text-xs space-y-1.5 font-mono">
            <div className="flex justify-between">
              <span className="text-neutral-400">From:</span>
              <span className="text-neutral-900 font-semibold">concierge@aura-craft.io (Aura Automated Dispatcher)</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-400">To:</span>
              <span className="text-neutral-900">{userProfile.email}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-neutral-400">Subject:</span>
              <span className="text-neutral-900 font-bold">Did you leave something behind in your Aura bag?</span>
            </div>
          </div>

          {/* HTML Email Canvas Preview */}
          <div className="p-6 bg-white border border-neutral-200 rounded-3xl shadow-sm space-y-6 max-w-lg mx-auto">
            {/* Email Brand Header */}
            <div className="text-center space-y-2 border-b border-neutral-100 pb-4">
              <div className="w-8 h-8 rounded-lg bg-neutral-900 text-white flex items-center justify-center font-bold text-sm mx-auto">
                A
              </div>
              <h3 className="text-lg font-bold text-neutral-900">Your curated selection is waiting</h3>
              <p className="text-xs text-neutral-500">
                We saved your cart items so you can pick up exactly where you left off.
              </p>
            </div>

            {/* Cart Items List in Email */}
            <div className="space-y-3">
              {items.length > 0 ? (
                items.map((item) => (
                  <div key={`${item.productId}-${item.variantId}`} className="flex items-center gap-3 p-3 bg-neutral-50 rounded-2xl border border-neutral-200/70">
                    <img
                      src={item.product.images[0]}
                      alt={item.product.name}
                      className="w-14 h-14 rounded-xl object-cover border border-neutral-200"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-semibold text-neutral-900 truncate">{item.product.name}</div>
                      <div className="text-[11px] text-neutral-500">{item.selectedVariant.name} • Qty {item.quantity}</div>
                    </div>
                    <div className="text-xs font-bold text-neutral-900">
                      ${item.unitPrice * item.quantity}
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-xs text-center text-neutral-400 py-4">No items currently in cart</div>
              )}
            </div>

            {/* Exclusive Discount Incentive Banner */}
            <div className="p-4 bg-amber-50 rounded-2xl border border-amber-200 text-center space-y-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 flex items-center justify-center gap-1">
                <Sparkles className="w-3 h-3 text-amber-600" /> Exclusive Recovery Perk
              </span>
              <p className="text-xs text-neutral-800">
                Enjoy an extra <strong>20% OFF</strong> your pending bag with voucher code:
              </p>
              <div className="inline-block px-3 py-1 bg-white border border-amber-300 rounded-lg text-xs font-mono font-bold text-neutral-900 shadow-xs">
                WELCOME20
              </div>
            </div>

            {/* Email CTA */}
            <div className="text-center pt-2">
              <button
                onClick={onClose}
                className="w-full py-3 bg-neutral-900 text-white rounded-xl text-xs font-semibold shadow-md hover:bg-neutral-800 transition-all flex items-center justify-center gap-2"
              >
                <span>Return to Bag & Complete Order</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-neutral-50 border-t border-neutral-200 flex items-center justify-between">
          <span className="text-xs text-neutral-500">
            Pipeline state: Ready to dispatch via background worker
          </span>
          <button
            onClick={handleSendReminder}
            disabled={sending || emailSent || items.length === 0}
            className="flex items-center gap-2 px-4 py-2 bg-neutral-900 hover:bg-neutral-800 text-white rounded-xl text-xs font-semibold transition-all disabled:opacity-50"
          >
            {emailSent ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Reminder Dispatched
              </>
            ) : sending ? (
              'Dispatching...'
            ) : (
              <>
                <Send className="w-3.5 h-3.5" /> Trigger Simulated Email Pipeline
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
