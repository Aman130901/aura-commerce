import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShoppingBag, Heart, CheckCircle2, X, ArrowRightLeft } from 'lucide-react';

export interface ToastMessage {
  id: string;
  type: 'cart' | 'wishlist' | 'compare' | 'info';
  title: string;
  description?: string;
}

interface Props {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export const ToastContainer: React.FC<Props> = ({ toasts, onDismiss }) => {
  return (
    <aside aria-label="Notifications" className="fixed bottom-6 right-6 z-50 flex flex-col gap-3 max-w-sm w-full pointer-events-none px-4 sm:px-0">
      <AnimatePresence>
        {toasts.map(toast => (
          <motion.div
            key={toast.id}
            layout
            initial={{ opacity: 0, x: 40, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.15, ease: 'easeIn' } }}
            transition={{ type: 'spring', stiffness: 400, damping: 30, mass: 0.8 }}
            className="pointer-events-auto bg-neutral-900/95 backdrop-blur-xl text-white px-4 py-3.5 rounded-2xl shadow-2xl border border-neutral-800 flex items-start gap-3 relative overflow-hidden group"
          >
            {/* Subtle glow / accent indicator */}
            <div className={`absolute left-0 top-0 bottom-0 w-1 ${
              toast.type === 'cart' ? 'bg-emerald-500' :
              toast.type === 'wishlist' ? 'bg-rose-500' :
              toast.type === 'compare' ? 'bg-amber-500' : 'bg-blue-500'
            }`} />

            <div className="mt-0.5 flex-shrink-0">
              {toast.type === 'cart' && <ShoppingBag className="w-5 h-5 text-emerald-400" />}
              {toast.type === 'wishlist' && <Heart className="w-5 h-5 text-rose-400 fill-rose-400" />}
              {toast.type === 'compare' && <ArrowRightLeft className="w-5 h-5 text-amber-400" />}
              {toast.type === 'info' && <CheckCircle2 className="w-5 h-5 text-blue-400" />}
            </div>

            <div className="flex-1 min-w-0 pr-2">
              <p className="text-sm font-semibold text-white tracking-tight leading-snug truncate">
                {toast.title}
              </p>
              {toast.description && (
                <p className="text-xs text-neutral-400 mt-0.5 line-clamp-1">
                  {toast.description}
                </p>
              )}
            </div>

            <button
              onClick={() => onDismiss(toast.id)}
              className="text-neutral-400 hover:text-white transition-colors p-1 -mr-1 -mt-1 rounded-lg hover:bg-neutral-800"
              aria-label="Close notification"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </aside>
  );
};
