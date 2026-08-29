import React, { useState, useRef, useEffect } from 'react';
import { Product, UserProfile, NotificationItem } from '../types';
import { 
  Bell, 
  Heart, 
  Search, 
  ShoppingBag, 
  Sparkles, 
  SlidersHorizontal, 
  MapPin, 
  ShieldCheck, 
  X, 
  ExternalLink,
  ChevronRight,
  Gift,
  ArrowRightLeft,
  Moon,
  Sun,
  User
} from 'lucide-react';

interface Props {
  currentView: 'storefront' | 'admin' | 'orders' | 'catalog' | 'search' | 'account';
  onSelectView?: (view: 'storefront' | 'admin' | 'orders' | 'search' | 'account') => void;
  onNavigate?: (view: any) => void;
  cartCount: number;
  wishlistCount: number;
  compareCount?: number;
  onOpenCart: () => void;
  onOpenWishlist: () => void;
  onOpenCompare?: () => void;
  onOpenAddresses: () => void;
  userProfile?: UserProfile | null;
  products?: Product[];
  onSelectProduct?: (product: Product) => void;
  notifications?: NotificationItem[];
  onOpenNotifications: () => void;
  unreadNotifsCount?: number;
  unreadNotificationCount?: number;
  onSearchSubmit?: (query: string) => void;
  onOpenStylist: () => void;
}

export const Navbar: React.FC<Props> = ({
  currentView,
  onSelectView,
  onNavigate,
  cartCount,
  wishlistCount,
  compareCount = 0,
  onOpenCart,
  onOpenWishlist,
  onOpenCompare,
  onOpenAddresses,
  userProfile,
  products = [],
  onSelectProduct,
  onOpenNotifications,
  unreadNotifsCount,
  unreadNotificationCount,
  onSearchSubmit,
  onOpenStylist
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  const effectiveNotifCount = unreadNotifsCount ?? unreadNotificationCount ?? 0;

  const handleSelectTab = (view: 'storefront' | 'admin' | 'orders' | 'search' | 'account') => {
    if (onSelectView) {
      onSelectView(view);
    }
    if (onNavigate) {
      onNavigate(view === 'storefront' ? 'storefront' : view);
    }
  };

  const handleSearchSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (onSearchSubmit) {
      onSearchSubmit(searchQuery);
    } else {
      handleSelectTab('search');
    }
    setShowSearchDropdown(false);
  };

  // Search Autocomplete suggestions
  const searchSuggestions = searchQuery.trim().length > 0
    ? products
        .filter(p => !p.isDeleted)
        .filter(p => 
          p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()))
        )
        .slice(0, 5)
    : [];

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowSearchDropdown(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-neutral-200/80 shadow-xs">
      {/* Top Notification Announcement Bar */}
      <div className="bg-neutral-900 text-neutral-300 text-[10px] sm:text-[11px] py-1.5 px-3 sm:px-4 text-center font-medium tracking-wide flex items-center justify-center gap-2 sm:gap-4 overflow-hidden">
        <span className="truncate">⚡ Flash Sale: Up to 20% off tactile keyboards & audio</span>
        <span className="hidden md:inline text-neutral-500">•</span>
        <span className="hidden md:inline text-neutral-400">Use code <strong className="text-white font-mono">WELCOME20</strong></span>
      </div>

      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14 sm:h-16 gap-2 sm:gap-4">
          {/* Logo & Desktop/Tablet Navigation Tabs */}
          <div className="flex items-center gap-3 sm:gap-5 min-w-0">
            <button
              onClick={() => handleSelectTab('storefront')}
              className="flex items-center gap-2 text-left group cursor-pointer shrink-0 focus:outline-none"
              aria-label="AURA Home"
            >
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 flex items-center justify-center font-bold tracking-tighter text-sm sm:text-base shadow-sm group-hover:scale-105 transition-transform">
                A
              </div>
              <div className="hidden xs:block">
                <span className="text-sm sm:text-base font-bold tracking-tight text-neutral-900 dark:text-white block leading-tight">AURA</span>
                <span className="text-[9px] sm:text-[10px] uppercase font-mono tracking-widest text-neutral-400 dark:text-neutral-500 block leading-none">Craft Platform</span>
              </div>
            </button>

            {/* View Switcher Navigation for Tablet and Desktop */}
            <nav className="hidden md:flex items-center gap-1 bg-neutral-100 dark:bg-neutral-800 p-1 rounded-xl border border-neutral-200/70 dark:border-neutral-700">
              <button
                onClick={() => handleSelectTab('storefront')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  currentView === 'storefront' || currentView === 'catalog'
                    ? 'bg-white dark:bg-neutral-900 text-neutral-900 dark:text-white shadow-sm'
                    : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
                }`}
              >
                Storefront
              </button>
              <button
                onClick={() => handleSelectTab('search')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                  currentView === 'search'
                    ? 'bg-white dark:bg-neutral-900 text-neutral-900 dark:text-white shadow-sm'
                    : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
                }`}
              >
                <Search className="w-3 h-3" />
                <span>Search Products</span>
              </button>
              <button
                onClick={() => handleSelectTab('orders')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  currentView === 'orders'
                    ? 'bg-white dark:bg-neutral-900 text-neutral-900 dark:text-white shadow-sm'
                    : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
                }`}
              >
                Orders & Returns
              </button>
              <button
                onClick={() => handleSelectTab('admin')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                  currentView === 'admin'
                    ? 'bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 shadow-sm'
                    : 'text-neutral-700 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white'
                }`}
              >
                <SlidersHorizontal className="w-3 h-3" />
                Admin Ops
              </button>
            </nav>
          </div>

          {/* Search Bar with Autocomplete Suggestions (Tablet & Desktop) */}
          <div ref={searchRef} className="relative flex-1 max-w-md hidden sm:block">
            <form onSubmit={handleSearchSubmit} className="relative">
              <button
                type="submit"
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 cursor-pointer"
                title="Search"
              >
                <Search className="w-4 h-4" />
              </button>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setShowSearchDropdown(true);
                }}
                onFocus={() => setShowSearchDropdown(true)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleSearchSubmit();
                  }
                }}
                placeholder="Search 5,900+ products, tags, SKUs..."
                className="w-full pl-9 pr-8 py-2 bg-neutral-100/90 dark:bg-neutral-800/90 border border-neutral-200 dark:border-neutral-700 rounded-xl text-xs text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-900/10 dark:focus:ring-white/10 focus:border-neutral-900 dark:focus:border-white transition-all"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </form>

            {/* Autocomplete Dropdown */}
            {showSearchDropdown && (
              <div className="absolute top-full left-0 right-0 mt-1.5 bg-white rounded-2xl shadow-xl border border-neutral-200 overflow-hidden z-50 animate-fadeIn">
                {searchSuggestions.length > 0 ? (
                  <>
                    <div className="p-2 border-b border-neutral-100 text-[10px] uppercase tracking-wider font-semibold text-neutral-400 px-3 flex items-center justify-between">
                      <span>Quick Suggestions</span>
                      <button
                        onClick={() => handleSearchSubmit()}
                        className="text-neutral-900 hover:underline font-bold"
                      >
                        View all in Search →
                      </button>
                    </div>
                    <div className="divide-y divide-neutral-100 max-h-80 overflow-y-auto">
                      {searchSuggestions.map((item) => (
                        <div
                          key={item.id}
                          onClick={() => {
                            onSelectProduct?.(item);
                            setShowSearchDropdown(false);
                          }}
                          className="flex items-center gap-3 p-2.5 hover:bg-neutral-50 cursor-pointer transition-colors"
                        >
                          <img
                            src={item.images[0]}
                            alt={item.name}
                            className="w-10 h-10 rounded-lg object-cover border border-neutral-200 shrink-0"
                          />
                          <div className="flex-1 min-w-0">
                            <div className="text-xs font-semibold text-neutral-900 truncate">{item.name}</div>
                            <div className="flex items-center gap-2 text-[11px] text-neutral-500">
                              <span className="px-1.5 py-0.2 rounded bg-neutral-100 text-neutral-700 text-[10px]">
                                {item.category}
                              </span>
                              <span>•</span>
                              <span className="font-semibold text-neutral-900">${item.discountPrice || item.basePrice}</span>
                            </div>
                          </div>
                          <ChevronRight className="w-4 h-4 text-neutral-400 shrink-0" />
                        </div>
                      ))}
                    </div>
                  </>
                ) : searchQuery.trim().length > 0 ? (
                  <div className="p-4 text-center text-xs text-neutral-500 space-y-2">
                    <p>No exact quick match for "{searchQuery}"</p>
                    <button
                      onClick={() => handleSearchSubmit()}
                      className="px-3 py-1.5 bg-neutral-900 text-white rounded-lg text-xs font-semibold hover:bg-neutral-800"
                    >
                      Search Full Catalog
                    </button>
                  </div>
                ) : (
                  <div className="p-3 text-xs text-neutral-500">
                    <div className="text-[10px] uppercase font-semibold text-neutral-400 mb-2">Popular searches</div>
                    <div className="flex flex-wrap gap-1">
                      {['Mechanical Keyboard', 'Cashmere Crewneck', 'Noise Cancelling', 'Leather Duffle', 'Pour-Over', 'Carbon Shoes'].map((s) => (
                        <button
                          key={s}
                          onClick={() => {
                            setSearchQuery(s);
                            if (onSearchSubmit) onSearchSubmit(s);
                            else handleSelectTab('search');
                            setShowSearchDropdown(false);
                          }}
                          className="px-2 py-1 rounded bg-neutral-100 hover:bg-neutral-200 text-neutral-700 text-[11px] cursor-pointer"
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Action Icons & Controls */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            {/* Mobile Search Toggle Icon */}
            <button
              onClick={() => setMobileSearchOpen(!mobileSearchOpen)}
              title="Search"
              className="sm:hidden p-2 text-neutral-600 hover:text-neutral-900 rounded-xl hover:bg-neutral-100 transition-colors min-w-[38px] min-h-[38px] flex items-center justify-center cursor-pointer"
            >
              <Search className="w-4 h-4" />
            </button>

            {/* Loyalty Points Badge (Desktop) */}
            <div className="hidden lg:flex items-center gap-1.5 px-3 py-1 bg-amber-50 dark:bg-amber-900/30 border border-amber-200/80 dark:border-amber-700/50 rounded-xl text-amber-900 dark:text-amber-100 text-xs font-semibold">
              <Gift className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
              <span>{userProfile?.loyaltyPoints ?? 0} pts</span>
            </div>

            {/* Dark Mode Toggle */}
            <button
              onClick={() => {
                const isDark = document.documentElement.classList.toggle('dark');
                localStorage.theme = isDark ? 'dark' : 'light';
              }}
              title="Toggle Theme"
              className="p-2 text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white rounded-xl hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors min-w-[38px] min-h-[38px] flex items-center justify-center cursor-pointer"
            >
              <Moon className="w-4 h-4 hidden dark:block" />
              <Sun className="w-4 h-4 block dark:hidden" />
            </button>

            {/* Account Portal Trigger */}
            <button
              onClick={() => handleSelectTab('account')}
              title="My Account"
              className={`p-2 rounded-xl transition-colors min-w-[38px] min-h-[38px] flex items-center justify-center cursor-pointer ${
                currentView === 'account' 
                  ? 'bg-neutral-200 dark:bg-neutral-800 text-neutral-900 dark:text-white' 
                  : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white hover:bg-neutral-100 dark:hover:bg-neutral-800'
              }`}
            >
              <User className="w-4 h-4" />
            </button>

            {/* Saved Addresses Modal Trigger */}
            <button
              onClick={onOpenAddresses}
              title="Saved Addresses"
              className="p-2 text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white rounded-xl hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors min-w-[38px] min-h-[38px] flex items-center justify-center cursor-pointer hidden md:flex"
            >
              <MapPin className="w-4 h-4" />
            </button>

            {/* Notification Bell */}
            <button
              onClick={onOpenNotifications}
              title="Notifications"
              className="relative p-2 text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white rounded-xl hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors min-w-[38px] min-h-[38px] flex items-center justify-center cursor-pointer"
            >
              <Bell className="w-4 h-4" />
              {effectiveNotifCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-amber-500 rounded-full ring-2 ring-white dark:ring-neutral-900" />
              )}
            </button>

            {/* Compare Products */}
            <button
              onClick={onOpenCompare}
              title="Product Comparison"
              className="relative p-2 text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white rounded-xl hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors min-w-[38px] min-h-[38px] items-center justify-center cursor-pointer hidden sm:flex"
            >
              <ArrowRightLeft className="w-4 h-4" />
              {compareCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {compareCount}
                </span>
              )}
            </button>

            {/* Curated Stylist & Calm Center Trigger */}
            <button
              onClick={onOpenStylist}
              title="AURA Stylist & Sensory Lounge"
              className="p-2 text-indigo-600 dark:text-indigo-400 hover:text-indigo-950 dark:hover:text-indigo-200 rounded-xl hover:bg-indigo-50 dark:hover:bg-indigo-950/40 transition-colors min-w-[38px] min-h-[38px] flex items-center justify-center cursor-pointer relative"
            >
              <Sparkles className="w-4 h-4 animate-pulse" />
              <span className="absolute -top-1 -right-1 bg-indigo-600 text-white text-[8px] font-bold px-1 rounded-full uppercase scale-90">
                Style
              </span>
            </button>

            {/* Wishlist */}
            <button
              onClick={onOpenWishlist}
              title="Wishlist"
              className="relative p-2 text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white rounded-xl hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors min-w-[38px] min-h-[38px] flex items-center justify-center cursor-pointer"
            >
              <Heart className="w-4 h-4" />
              {wishlistCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-rose-500 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {wishlistCount}
                </span>
              )}
            </button>

            {/* Cart Button */}
            <button
              onClick={onOpenCart}
              className="flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 sm:py-2 bg-neutral-900 dark:bg-white hover:bg-neutral-800 dark:hover:bg-neutral-100 text-white dark:text-neutral-900 rounded-xl text-xs font-semibold shadow-sm transition-all active:scale-[0.98] min-h-[38px] cursor-pointer"
            >
              <ShoppingBag className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span className="hidden sm:inline">Cart</span>
              <span className="bg-white/20 dark:bg-black/10 px-1.5 py-0.2 sm:py-0.5 rounded text-[10px] sm:text-[11px] font-bold">
                {cartCount}
              </span>
            </button>
          </div>
        </div>

        {/* Mobile Search Expandable Bar */}
        {mobileSearchOpen && (
          <div className="sm:hidden pb-3 pt-1 animate-fadeIn">
            <form onSubmit={handleSearchSubmit} className="relative flex items-center">
              <Search className="absolute left-3 w-4 h-4 text-neutral-400 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search 5,900+ products..."
                autoFocus
                className="w-full pl-9 pr-9 py-2 bg-neutral-100 border border-neutral-200 rounded-xl text-xs text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-neutral-900/10 focus:border-neutral-900"
              />
              <button
                type="button"
                onClick={() => setMobileSearchOpen(false)}
                className="absolute right-2.5 p-1 text-neutral-400 hover:text-neutral-700"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        )}

        {/* Mobile View Switcher Tab Bar */}
        <div className="flex md:hidden items-center justify-between py-1.5 border-t border-neutral-100 text-xs gap-1">
          <button
            onClick={() => handleSelectTab('storefront')}
            className={`flex-1 py-1.5 px-2 rounded-lg font-medium text-center text-[11px] sm:text-xs transition-colors cursor-pointer truncate ${
              currentView === 'storefront' || currentView === 'catalog' ? 'bg-neutral-900 text-white shadow-xs' : 'text-neutral-600 hover:text-neutral-900'
            }`}
          >
            Storefront
          </button>
          <button
            onClick={() => handleSelectTab('search')}
            className={`flex-1 py-1.5 px-2 rounded-lg font-medium flex items-center justify-center gap-1 text-[11px] sm:text-xs transition-colors cursor-pointer truncate ${
              currentView === 'search' ? 'bg-neutral-900 text-white shadow-xs' : 'text-neutral-600 hover:text-neutral-900'
            }`}
          >
            <Search className="w-3 h-3 shrink-0" /> <span className="truncate">Search</span>
          </button>
          <button
            onClick={() => handleSelectTab('orders')}
            className={`flex-1 py-1.5 px-2 rounded-lg font-medium text-center text-[11px] sm:text-xs transition-colors cursor-pointer truncate ${
              currentView === 'orders' ? 'bg-neutral-900 text-white shadow-xs' : 'text-neutral-600 hover:text-neutral-900'
            }`}
          >
            Orders
          </button>
          <button
            onClick={() => handleSelectTab('admin')}
            className={`flex-1 py-1.5 px-2 rounded-lg font-medium flex items-center justify-center gap-1 text-[11px] sm:text-xs transition-colors cursor-pointer truncate ${
              currentView === 'admin' ? 'bg-neutral-900 text-white shadow-xs' : 'text-neutral-600 hover:text-neutral-900'
            }`}
          >
            <SlidersHorizontal className="w-3 h-3 shrink-0" /> <span className="truncate">Ops</span>
          </button>
        </div>
      </div>
    </header>
  );
};
