import React, { useState } from 'react';
import { UserProfile, Order, ShippingAddress } from '../types';
import { 
  User, 
  MapPin, 
  CreditCard, 
  Heart, 
  Settings, 
  ShieldCheck, 
  LogOut, 
  Gift, 
  Clock, 
  Plus,
  ArrowRight,
  Sparkles,
  Truck,
  RefreshCw
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface Props {
  userProfile: UserProfile;
  orders: Order[];
}

export const AccountPortal: React.FC<Props> = ({ userProfile, orders }) => {
  const [activeTab, setActiveTab] = useState<'profile' | 'addresses' | 'payments' | 'loyalty'>('profile');

  const myOrders = orders.filter(o => !o.isGuest && o.customerEmail === userProfile.email);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 dark:text-neutral-200">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-12 h-12 bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 rounded-full flex items-center justify-center font-bold text-xl">
          {userProfile.name.charAt(0)}
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-white">My Account</h1>
          <p className="text-sm text-neutral-500 dark:text-neutral-400">{userProfile.email} • Member since 2026</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        {/* Sidebar Nav */}
        <div className="space-y-2">
          {[
            { id: 'profile', label: 'Profile Details', icon: User },
            { id: 'addresses', label: 'Address Book', icon: MapPin },
            { id: 'payments', label: 'Payment Methods', icon: CreditCard },
            { id: 'loyalty', label: 'Loyalty & Points', icon: Gift },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-semibold transition-all cursor-pointer ${
                activeTab === tab.id 
                  ? 'bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 shadow-md' 
                  : 'hover:bg-neutral-100 dark:hover:bg-neutral-800 text-neutral-600 dark:text-neutral-400'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
          
          <div className="pt-6 mt-6 border-t border-neutral-200 dark:border-neutral-800">
            <button className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-sm font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-all cursor-pointer">
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>
        </div>

        {/* Content Area */}
        <div className="md:col-span-3">
          <AnimatePresence mode="wait">
            {activeTab === 'profile' && (
              <motion.div
                key="profile"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                <div className="bg-white dark:bg-neutral-900 p-6 rounded-3xl border border-neutral-200 dark:border-neutral-800 shadow-sm">
                  <h2 className="text-lg font-bold text-neutral-900 dark:text-white mb-4">Personal Information</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-neutral-500 uppercase tracking-wider mb-1">Full Name</label>
                      <input 
                        type="text" 
                        defaultValue={userProfile.name}
                        className="w-full px-4 py-3 rounded-xl bg-neutral-50 dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900 dark:focus:ring-neutral-100"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-neutral-500 uppercase tracking-wider mb-1">Email Address</label>
                      <input 
                        type="email" 
                        defaultValue={userProfile.email}
                        disabled
                        className="w-full px-4 py-3 rounded-xl bg-neutral-100 dark:bg-neutral-800/50 border border-neutral-200 dark:border-neutral-700 text-sm opacity-70 cursor-not-allowed"
                      />
                    </div>
                  </div>
                  <button className="mt-4 px-6 py-2.5 bg-neutral-900 dark:bg-neutral-100 text-white dark:text-neutral-900 font-semibold rounded-xl text-sm hover:opacity-90 transition-opacity">
                    Save Changes
                  </button>
                </div>
              </motion.div>
            )}

            {activeTab === 'addresses' && (
              <motion.div
                key="addresses"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold text-neutral-900 dark:text-white">Saved Addresses</h2>
                  <button className="flex items-center gap-1.5 text-sm font-semibold text-neutral-900 dark:text-white hover:underline cursor-pointer">
                    <Plus className="w-4 h-4" /> Add New
                  </button>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {userProfile.savedAddresses.map((addr) => (
                    <div key={addr.id} className="p-5 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-3xl shadow-sm relative">
                      {addr.isDefault && (
                        <span className="absolute top-4 right-4 text-[10px] uppercase font-bold bg-neutral-100 dark:bg-neutral-800 px-2 py-1 rounded-md text-neutral-600 dark:text-neutral-300">
                          Default
                        </span>
                      )}
                      <h3 className="font-bold text-neutral-900 dark:text-white mb-1">{addr.title}</h3>
                      <div className="text-sm text-neutral-500 dark:text-neutral-400 space-y-0.5">
                        <p>{addr.fullName}</p>
                        <p>{addr.addressLine1}</p>
                        <p>{addr.city}, {addr.state} {addr.postalCode}</p>
                        <p>{addr.country}</p>
                      </div>
                      <div className="mt-4 flex gap-3 text-sm font-medium">
                        <button className="text-neutral-900 dark:text-neutral-200 hover:underline">Edit</button>
                        <button className="text-rose-600 hover:underline">Remove</button>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {activeTab === 'loyalty' && (
              <motion.div
                key="loyalty"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                <div className="bg-gradient-to-br from-neutral-900 to-neutral-800 dark:from-neutral-100 dark:to-neutral-300 p-8 rounded-3xl text-white dark:text-neutral-900 flex flex-col sm:flex-row items-center justify-between gap-6 shadow-xl relative overflow-hidden">
                  {/* Decorative Elements */}
                  <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
                    <Sparkles className="w-48 h-48" />
                  </div>
                  
                  <div className="relative z-10">
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-white/20 dark:bg-black/10 rounded-full text-[10px] font-bold uppercase tracking-widest mb-3 backdrop-blur-md">
                      <Sparkles className="w-3 h-3" /> Aura Insider • Platinum Tier
                    </div>
                    <h2 className="text-sm font-bold uppercase tracking-wider opacity-80 mb-1">Available Points</h2>
                    <div className="text-5xl font-bold flex items-baseline gap-2">
                      {userProfile.loyaltyPoints} <span className="text-lg font-medium opacity-80">pts</span>
                    </div>
                    <p className="text-sm opacity-80 mt-2">100 points = $1.00 discount</p>
                  </div>
                  <div className="w-16 h-16 bg-white/20 dark:bg-black/10 rounded-full flex items-center justify-center backdrop-blur-md relative z-10">
                    <Gift className="w-8 h-8" />
                  </div>
                </div>

                <div className="bg-white dark:bg-neutral-900 p-6 rounded-3xl border border-neutral-200 dark:border-neutral-800 shadow-sm">
                  <h3 className="font-bold text-neutral-900 dark:text-white mb-6">Your Tier Benefits</h3>
                  
                  <div className="space-y-8">
                    {/* Progress Bar */}
                    <div>
                      <div className="flex justify-between text-xs font-semibold mb-2 text-neutral-900 dark:text-white">
                        <span>Platinum</span>
                        <span className="text-neutral-400">Black Card (Next)</span>
                      </div>
                      <div className="w-full h-2 bg-neutral-100 dark:bg-neutral-800 rounded-full overflow-hidden">
                        <div className="h-full bg-neutral-900 dark:bg-white w-[65%] rounded-full relative">
                          <div className="absolute top-0 right-0 bottom-0 w-8 bg-gradient-to-r from-transparent to-white/30 animate-pulse"></div>
                        </div>
                      </div>
                      <p className="text-[11px] text-neutral-500 mt-2">Earn 3,500 more points this year to unlock Black Card status.</p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="p-4 bg-neutral-50 dark:bg-neutral-800/50 rounded-2xl border border-neutral-200 dark:border-neutral-700">
                        <div className="w-8 h-8 bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 rounded-full flex items-center justify-center mb-3">
                          <Truck className="w-4 h-4" />
                        </div>
                        <h4 className="font-bold text-neutral-900 dark:text-white text-sm mb-1">Free Priority Shipping</h4>
                        <p className="text-xs text-neutral-500">Complimentary 2-day shipping on all orders.</p>
                      </div>
                      <div className="p-4 bg-neutral-50 dark:bg-neutral-800/50 rounded-2xl border border-neutral-200 dark:border-neutral-700">
                        <div className="w-8 h-8 bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 rounded-full flex items-center justify-center mb-3">
                          <RefreshCw className="w-4 h-4" />
                        </div>
                        <h4 className="font-bold text-neutral-900 dark:text-white text-sm mb-1">Extended Returns</h4>
                        <p className="text-xs text-neutral-500">60-day hassle-free returns window.</p>
                      </div>
                      <div className="p-4 bg-neutral-50 dark:bg-neutral-800/50 rounded-2xl border border-neutral-200 dark:border-neutral-700">
                        <div className="w-8 h-8 bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 rounded-full flex items-center justify-center mb-3">
                          <Heart className="w-4 h-4" />
                        </div>
                        <h4 className="font-bold text-neutral-900 dark:text-white text-sm mb-1">Early Access</h4>
                        <p className="text-xs text-neutral-500">Shop new collections 48 hours before everyone else.</p>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'payments' && (
              <motion.div
                key="payments"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                <div className="p-8 text-center bg-neutral-50 dark:bg-neutral-900/50 border border-neutral-200 dark:border-neutral-800 rounded-3xl">
                  <CreditCard className="w-12 h-12 text-neutral-400 mx-auto mb-4" />
                  <h3 className="text-lg font-bold text-neutral-900 dark:text-white">No Saved Payment Methods</h3>
                  <p className="text-sm text-neutral-500 mt-2 max-w-md mx-auto">
                    Securely save a credit or debit card during your next checkout for faster future purchases.
                  </p>
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};
