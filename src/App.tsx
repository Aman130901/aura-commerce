import React, { useState, useEffect } from 'react';
import { Product, Order, Coupon, AuditLog, UserProfile, CartItem, ProductVariant, NotificationItem } from './types';
import { api } from './services/api';
import { Navbar } from './components/Navbar';
import { CatalogPage } from './components/CatalogPage';
import { SearchProductsSection } from './components/SearchProductsSection';
import { OrderHistory } from './components/OrderHistory';
import { AdminDashboard } from './components/AdminDashboard';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { SavedAddressesModal } from './components/SavedAddressesModal';
import { WishlistDrawer } from './components/WishlistDrawer';
import { StylistDrawer } from './components/StylistDrawer';
import { NotificationDrawer } from './components/NotificationDrawer';
import { AbandonedCartEmailModal } from './components/AbandonedCartEmailModal';
import { ProductComparisonModal } from './components/ProductComparisonModal';
import { AccountPortal } from './components/AccountPortal';
import { FAQ } from './components/FAQ';
import { ToastContainer, ToastMessage } from './components/ToastContainer';
import { RefreshCw, ShoppingBag, ShieldCheck, Heart, Sparkles, Truck, RotateCcw, Lock, ArrowRightLeft, ChevronDown, Globe, ArrowUp } from 'lucide-react';
import { updateMetaTags, generateProductSEO, DEFAULT_STORE_SEO, resetToDefaultSEO } from './utils/seo';
import { motion, AnimatePresence } from 'motion/react';

export function App() {
  const [currentView, setCurrentView] = useState<'catalog' | 'orders' | 'admin' | 'search' | 'account' | 'faq'>('catalog');
  const [searchInitialQuery, setSearchInitialQuery] = useState('');
  const [openFooterSection, setOpenFooterSection] = useState<string | null>(null);
  
  // Data States
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  
  // Cart & Wishlist state
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [wishlistIds, setWishlistIds] = useState<string[]>(['prod-2']);
  const [compareProductIds, setCompareProductIds] = useState<string[]>([]);
  const [isCompareModalOpen, setIsCompareModalOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [showBackToTop, setShowBackToTop] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setShowBackToTop(window.scrollY > 400);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const addToast = (type: 'cart' | 'wishlist' | 'compare' | 'info', title: string, description?: string) => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts(prev => [...prev, { id, type, title, description }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  };

  const handleToggleCompare = (product: Product) => {
    setCompareProductIds(prev => {
      const exists = prev.includes(product.id);
      if (exists) {
        addToast('info', 'Removed from Comparison', product.name);
        return prev.filter(id => id !== product.id);
      }
      if (prev.length >= 2) {
        addToast('compare', 'Comparison Updated (Max 2 items)', product.name);
        return [prev[1], product.id];
      }
      addToast('compare', 'Added to Comparison', product.name);
      return [...prev, product.id];
    });
  };

  // Modal and Drawer States
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false);
  const [isAbandonedCartModalOpen, setIsAbandonedCartModalOpen] = useState(false);
  const [isStylistOpen, setIsStylistOpen] = useState(false);
  
  // Checkout flow state
  const [activeCheckoutSummary, setActiveCheckoutSummary] = useState<any>(null);

  const [loading, setLoading] = useState(true);

  // Sync page metadata when selectedProduct is null
  useEffect(() => {
    if (selectedProduct) {
      // ProductDetailModal and its useProductSEO will handle the head metadata
      return;
    }

    if (currentView === 'catalog') {
      updateMetaTags(DEFAULT_STORE_SEO);
    } else if (currentView === 'search') {
      updateMetaTags({
        title: 'Search Catalog & Curated Products | Aura Commerce',
        description: 'Search our full inventory of premium lifestyle goods, electronics, apparel, and home essentials with instant live filters.',
        ogTitle: 'Search Catalog | Aura Commerce',
        ogDescription: 'Search our full inventory of premium lifestyle goods with live instant filtering.',
        ogType: 'website'
      });
    } else if (currentView === 'orders') {
      updateMetaTags({
        title: 'Order History & Real-Time Tracking | Aura Commerce',
        description: 'Track your packages, view past order invoices, request item returns, and monitor live shipment fulfillment status.',
        ogTitle: 'Order History & Tracking | Aura Commerce',
        ogType: 'website'
      });
    } else if (currentView === 'admin') {
      updateMetaTags({
        title: 'Admin Console & DevOps Ops | Aura Commerce',
        description: 'Manage product catalog mutations, soft-delete impact auditing, live rate limit telemetry, and system metrics.',
        ogTitle: 'Admin Operations Console | Aura Commerce',
        ogType: 'website'
      });
    }
  }, [currentView, selectedProduct]);

  // Initial Data Fetching
  const fetchAllData = async () => {
    try {
      setLoading(true);
      const [prodsRes, ordsRes, cpnRes, auditRes, profRes, notifRes] = await Promise.all([
        api.getProducts({ includeDeleted: true }),
        api.getOrders(),
        api.getCoupons(),
        api.getAuditLogs(),
        api.getUserProfile(),
        api.getNotifications()
      ]);

      setProducts(prodsRes.data);
      setOrders(ordsRes.data);
      setCoupons(cpnRes.data);
      setAuditLogs(auditRes.data);
      setUserProfile(profRes.data);
      setNotifications(notifRes.data);

      // Check URL hash for direct product link (#product-prod-1)
      if (typeof window !== 'undefined' && window.location.hash) {
        const match = window.location.hash.match(/#product-([\w-]+)/);
        if (match && match[1]) {
          const matchedProd = prodsRes.data.find(p => p.id === match[1]);
          if (matchedProd) {
            setSelectedProduct(matchedProd);
          }
        }
      }

      // Seed initial cart item for a lively experience
      if (cartItems.length === 0 && prodsRes.data.length > 0) {
        const firstProd = prodsRes.data[0];
        const firstVariant = firstProd.variants[0];
        setCartItems([
          {
            productId: firstProd.id,
            variantId: firstVariant.id,
            product: firstProd,
            selectedVariant: firstVariant,
            quantity: 1,
            unitPrice: firstProd.discountPrice || firstProd.basePrice
          }
        ]);
      }
    } catch (err) {
      console.error('Failed to load store data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectProduct = (product: Product | null) => {
    setSelectedProduct(product);
    if (typeof window !== 'undefined') {
      if (product) {
        window.history.replaceState(null, '', `#product-${product.id}`);
      } else {
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
      }
    }
  };


  useEffect(() => {
    fetchAllData();
  }, []);

  // Cart Operations
  const handleAddToCart = (product: Product, variant: ProductVariant, quantity = 1) => {
    setCartItems(prev => {
      const existingIdx = prev.findIndex(
        item => item.productId === product.id && item.variantId === variant.id
      );

      const unitPrice = (product.discountPrice || product.basePrice) + (variant.priceModifier || 0);

      if (existingIdx >= 0) {
        const updated = [...prev];
        updated[existingIdx].quantity += quantity;
        return updated;
      } else {
        return [
          ...prev,
          {
            productId: product.id,
            variantId: variant.id,
            product,
            selectedVariant: variant,
            quantity,
            unitPrice
          }
        ];
      }
    });
    addToast('cart', 'Added to Cart', `${product.name} (${variant.name}) x${quantity}`);
    setIsCartOpen(true);
  };

  const handleUpdateCartQuantity = (productId: string, variantId: string, delta: number) => {
    setCartItems(prev => {
      return prev
        .map(item => {
          if (item.productId === productId && item.variantId === variantId) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean) as CartItem[];
    });
  };

  const handleRemoveCartItem = (productId: string, variantId: string) => {
    setCartItems(prev => prev.filter(i => !(i.productId === productId && i.variantId === variantId)));
  };

  // Wishlist Operations
  const handleToggleWishlist = (product: Product) => {
    setWishlistIds(prev => {
      const exists = prev.includes(product.id);
      if (exists) {
        addToast('info', 'Removed from Wishlist', product.name);
        return prev.filter(id => id !== product.id);
      } else {
        addToast('wishlist', 'Added to Wishlist', product.name);
        return [...prev, product.id];
      }
    });
  };

  // Checkout Handlers
  const handleProceedToCheckout = (summary: any) => {
    setIsCartOpen(false);
    setActiveCheckoutSummary(summary);
  };

  const handleOrderSuccess = (newOrder: Order) => {
    setOrders(prev => [newOrder, ...prev]);
    setCartItems([]);
    fetchAllData();
  };

  const handleSelectProductById = (productId: string) => {
    const prod = products.find(p => p.id === productId);
    if (prod) {
      handleSelectProduct(prod);
    }
  };

  const handleAddReview = (productId: string, rating: number, comment: string, userName: string) => {
    const newReview = {
      id: `rev-${Math.random().toString(36).substring(2, 9)}`,
      userId: userProfile?.id || 'guest',
      userName: userName || userProfile?.name || 'Anonymous',
      rating,
      comment,
      createdAt: new Date().toISOString(),
      verifiedPurchase: true
    };

    setProducts(prev => prev.map(p => {
      if (p.id === productId) {
        const updatedReviews = [newReview, ...p.reviews];
        const averageRating = parseFloat((updatedReviews.reduce((sum, r) => sum + r.rating, 0) / updatedReviews.length).toFixed(1));
        const updated = {
          ...p,
          reviews: updatedReviews,
          reviewCount: updatedReviews.length,
          rating: averageRating
        };
        if (selectedProduct && selectedProduct.id === productId) {
          setSelectedProduct(updated);
        }
        return updated;
      }
      return p;
    }));

    addToast('info', 'Review Submitted', 'Thank you for reviewing this crafted piece.');
  };

  const wishlistProducts = products.filter(p => wishlistIds.includes(p.id));

  if (loading && products.length === 0) {
    return (
      <div className="min-h-screen bg-neutral-100 flex flex-col items-center justify-center space-y-4">
        <div className="w-12 h-12 border-3 border-neutral-900 border-t-transparent rounded-full animate-spin" />
        <div className="text-sm font-semibold text-neutral-700">Loading Aura Craft E-Commerce Studio...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-neutral-100 text-neutral-900 flex flex-col font-sans antialiased selection:bg-neutral-900 selection:text-white">
      {/* Top Navbar */}
      <Navbar
        currentView={currentView}
        onSelectView={(v) => {
          if (v === 'storefront') setCurrentView('catalog');
          else setCurrentView(v);
        }}
        onNavigate={(v) => {
          if (v === 'storefront') setCurrentView('catalog');
          else setCurrentView(v);
        }}
        onSearchSubmit={(query) => {
          setSearchInitialQuery(query);
          setCurrentView('search');
        }}
        cartCount={cartItems.reduce((sum, i) => sum + i.quantity, 0)}
        wishlistCount={wishlistIds.length}
        compareCount={compareProductIds.length}
        unreadNotificationCount={notifications.filter(n => !n.read).length}
        unreadNotifsCount={notifications.filter(n => !n.read).length}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenWishlist={() => setIsWishlistOpen(true)}
        onOpenCompare={() => setIsCompareModalOpen(true)}
        onOpenNotifications={() => setIsNotificationOpen(true)}
        onOpenAddresses={() => setIsAddressModalOpen(true)}
        onOpenStylist={() => setIsStylistOpen(true)}
        userProfile={userProfile}
        products={products}
        onSelectProduct={handleSelectProduct}
        notifications={notifications}
      />

      {/* Main Viewport Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        {currentView === 'catalog' && (
          <CatalogPage
            products={products}
            onSelectProduct={handleSelectProduct}
            onAddToCart={handleAddToCart}
            onToggleWishlist={handleToggleWishlist}
            wishlistIds={wishlistIds}
            onToggleCompare={handleToggleCompare}
            compareProductIds={compareProductIds}
          />
        )}

        {currentView === 'search' && (
          <SearchProductsSection
            products={products}
            initialQuery={searchInitialQuery}
            onSelectProduct={handleSelectProduct}
            onAddToCart={handleAddToCart}
            onToggleWishlist={handleToggleWishlist}
            wishlistIds={wishlistIds}
            onToggleCompare={handleToggleCompare}
            compareProductIds={compareProductIds}
          />
        )}

        {currentView === 'orders' && (
          <OrderHistory
            orders={orders}
            onRefreshOrders={fetchAllData}
            onSelectProductById={handleSelectProductById}
          />
        )}

        {currentView === 'admin' && (
          <AdminDashboard
            products={products}
            orders={orders}
            coupons={coupons}
            auditLogs={auditLogs}
            onRefreshData={fetchAllData}
          />
        )}

        {currentView === 'account' && userProfile && (
          <AccountPortal
            userProfile={userProfile}
            orders={orders}
          />
        )}

        {currentView === 'faq' && (
          <FAQ />
        )}
      </main>

      {/* Global Modals & Drawers */}
      {selectedProduct && (
        <ProductDetailModal
          product={selectedProduct}
          allProducts={products}
          onClose={() => handleSelectProduct(null)}
          onAddToCart={handleAddToCart}
          onToggleWishlist={handleToggleWishlist}
          isWishlisted={wishlistIds.includes(selectedProduct.id)}
          onSelectRelatedProduct={handleSelectProduct}
          onAddReview={handleAddReview}
        />
      )}

      <AnimatePresence>
        {isCartOpen && userProfile && (
          <CartDrawer
            isOpen={isCartOpen}
            onClose={() => setIsCartOpen(false)}
            items={cartItems}
            onUpdateQuantity={handleUpdateCartQuantity}
            onRemoveItem={handleRemoveCartItem}
            onProceedToCheckout={handleProceedToCheckout}
            userProfile={userProfile}
            onOpenAbandonedCartModal={() => setIsAbandonedCartModalOpen(true)}
          />
        )}
      </AnimatePresence>

      {activeCheckoutSummary && userProfile && (
        <CheckoutModal
          isOpen={!!activeCheckoutSummary}
          onClose={() => setActiveCheckoutSummary(null)}
          cartSummary={activeCheckoutSummary}
          userProfile={userProfile}
          onOrderSuccess={handleOrderSuccess}
        />
      )}

      {userProfile && (
        <SavedAddressesModal
          isOpen={isAddressModalOpen}
          onClose={() => setIsAddressModalOpen(false)}
          userProfile={userProfile}
          onRefreshProfile={fetchAllData}
        />
      )}

      <AnimatePresence>
        {isWishlistOpen && (
          <WishlistDrawer
            isOpen={isWishlistOpen}
            onClose={() => setIsWishlistOpen(false)}
            wishlistProducts={wishlistProducts}
            onRemoveWishlist={(id) => setWishlistIds(prev => prev.filter(x => x !== id))}
            onAddToCart={handleAddToCart}
            onSelectProduct={setSelectedProduct}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isStylistOpen && (
          <StylistDrawer
            isOpen={isStylistOpen}
            onClose={() => setIsStylistOpen(false)}
            products={products}
            onSelectProduct={handleSelectProduct}
            onAddToCart={handleAddToCart}
            onAddToast={addToast}
          />
        )}
      </AnimatePresence>

      <NotificationDrawer
        isOpen={isNotificationOpen}
        onClose={() => setIsNotificationOpen(false)}
        notifications={notifications}
        onMarkAsRead={async (id) => {
          await api.markNotificationRead(id);
          fetchAllData();
        }}
        onSelectTarget={(target) => {
          if (target === 'orders') setCurrentView('orders');
          if (target === 'catalog') setCurrentView('catalog');
          if (target === 'search') setCurrentView('search');
          if (target === 'admin') setCurrentView('admin');
        }}
      />

      {userProfile && (
        <AbandonedCartEmailModal
          isOpen={isAbandonedCartModalOpen}
          onClose={() => setIsAbandonedCartModalOpen(false)}
          items={cartItems}
          userProfile={userProfile}
        />
      )}

      {/* Floating Product Comparison Bar */}
      <AnimatePresence>
        {compareProductIds.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 bg-neutral-900/95 backdrop-blur-md text-white px-5 py-3 rounded-2xl shadow-2xl border border-neutral-700 flex items-center gap-4 max-w-md w-full mx-4"
          >
            <div className="flex items-center gap-2">
              <div className="p-2 bg-neutral-800 text-white rounded-xl">
                <ArrowRightLeft className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold">Product Comparison</div>
                <div className="text-[11px] text-neutral-400">
                  {compareProductIds.length} of 2 items selected
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 ml-auto">
              <button
                onClick={() => setIsCompareModalOpen(true)}
                disabled={compareProductIds.length === 0}
                className="px-4 py-2 bg-white text-neutral-900 hover:bg-neutral-100 rounded-xl text-xs font-bold transition-all shadow-sm cursor-pointer disabled:opacity-50"
              >
                Compare Now
              </button>
              <button
                onClick={() => setCompareProductIds([])}
                className="p-1.5 text-neutral-400 hover:text-white rounded-lg transition-colors cursor-pointer"
                title="Clear comparison"
              >
                ✕
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Product Comparison Modal */}
      <ProductComparisonModal
        isOpen={isCompareModalOpen}
        onClose={() => setIsCompareModalOpen(false)}
        comparedProducts={products.filter(p => compareProductIds.includes(p.id))}
        onRemoveCompare={(id) => setCompareProductIds(prev => prev.filter(x => x !== id))}
        onAddToCart={handleAddToCart}
        onSelectProduct={handleSelectProduct}
      />

      {/* Premium E-Commerce Footer */}
      <motion.footer 
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="bg-neutral-50 dark:bg-neutral-950 border-t border-neutral-200 dark:border-neutral-800 pt-16 pb-8 mt-12 transition-colors"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row gap-12 mb-16">
            
            {/* Brand & Newsletter */}
            <div className="lg:w-2/5 space-y-6">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 flex items-center justify-center font-bold text-sm shadow-sm">
                  A
                </div>
                <span className="text-xl font-bold tracking-tight text-neutral-900 dark:text-white">AURA</span>
              </div>
              <p className="text-sm text-neutral-500 dark:text-neutral-400 leading-relaxed max-w-sm">
                Precision craft and sustainable design. We create beautiful, functional objects for the modern home and lifestyle.
              </p>
              
              <div className="space-y-3 pt-2">
                <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-900 dark:text-white">Subscribe to our newsletter</h4>
                <form className="flex max-w-md gap-2" onSubmit={(e) => e.preventDefault()}>
                  <input 
                    type="email" 
                    placeholder="Enter your email address" 
                    className="flex-1 bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 px-4 py-2.5 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900 dark:focus:ring-white transition-all text-neutral-900 dark:text-white"
                  />
                  <button type="submit" className="bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 px-5 py-2.5 rounded-xl text-sm font-semibold hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap">
                    Subscribe
                  </button>
                </form>
              </div>
            </div>

            {/* Links Sections */}
            <div className="lg:w-3/5 grid grid-cols-1 sm:grid-cols-3 gap-2 sm:gap-8">
              {/* Links - Shop */}
              <div className="border-b border-neutral-200 dark:border-neutral-800 sm:border-none pb-2 sm:pb-0">
                <button 
                  onClick={() => setOpenFooterSection(openFooterSection === 'shop' ? null : 'shop')}
                  className="w-full flex items-center justify-between py-3 sm:py-0 sm:mb-5 cursor-pointer sm:cursor-auto"
                >
                  <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-900 dark:text-white">Shop</h4>
                  <ChevronDown className={`w-4 h-4 sm:hidden text-neutral-500 transition-transform ${openFooterSection === 'shop' ? 'rotate-180' : ''}`} />
                </button>
                <div className={`grid transition-all duration-300 sm:!grid-rows-[1fr] ${openFooterSection === 'shop' ? 'grid-rows-[1fr] mb-4' : 'grid-rows-[0fr]'}`}>
                  <ul className="overflow-hidden space-y-3 text-sm text-neutral-500 dark:text-neutral-400">
                    <li><a href="#" className="hover:text-neutral-900 dark:hover:text-white transition-colors">All Products</a></li>
                    <li><a href="#" className="hover:text-neutral-900 dark:hover:text-white transition-colors">New Arrivals</a></li>
                    <li><a href="#" className="hover:text-neutral-900 dark:hover:text-white transition-colors">Bestsellers</a></li>
                    <li><a href="#" className="hover:text-neutral-900 dark:hover:text-white transition-colors">Home & Living</a></li>
                    <li><a href="#" className="hover:text-neutral-900 dark:hover:text-white transition-colors">Accessories</a></li>
                  </ul>
                </div>
              </div>

              {/* Links - Support */}
              <div className="border-b border-neutral-200 dark:border-neutral-800 sm:border-none pb-2 sm:pb-0">
                <button 
                  onClick={() => setOpenFooterSection(openFooterSection === 'support' ? null : 'support')}
                  className="w-full flex items-center justify-between py-3 sm:py-0 sm:mb-5 cursor-pointer sm:cursor-auto"
                >
                  <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-900 dark:text-white">Support</h4>
                  <ChevronDown className={`w-4 h-4 sm:hidden text-neutral-500 transition-transform ${openFooterSection === 'support' ? 'rotate-180' : ''}`} />
                </button>
                <div className={`grid transition-all duration-300 sm:!grid-rows-[1fr] ${openFooterSection === 'support' ? 'grid-rows-[1fr] mb-4' : 'grid-rows-[0fr]'}`}>
                  <ul className="overflow-hidden space-y-3 text-sm text-neutral-500 dark:text-neutral-400">
                    <li>
                      <button 
                        onClick={(e) => {
                          e.preventDefault();
                          setCurrentView('faq');
                          scrollToTop();
                        }}
                        className="hover:text-neutral-900 dark:hover:text-white transition-colors cursor-pointer"
                      >
                        Help Center / FAQ
                      </button>
                    </li>
                    <li><a href="#" className="hover:text-neutral-900 dark:hover:text-white transition-colors">Shipping & Delivery</a></li>
                    <li><a href="#" className="hover:text-neutral-900 dark:hover:text-white transition-colors">Returns</a></li>
                    <li><a href="#" className="hover:text-neutral-900 dark:hover:text-white transition-colors">Track Order</a></li>
                    <li><a href="#" className="hover:text-neutral-900 dark:hover:text-white transition-colors">Contact Us</a></li>
                  </ul>
                </div>
              </div>

              {/* Links - Company */}
              <div className="border-b border-neutral-200 dark:border-neutral-800 sm:border-none pb-2 sm:pb-0">
                <button 
                  onClick={() => setOpenFooterSection(openFooterSection === 'company' ? null : 'company')}
                  className="w-full flex items-center justify-between py-3 sm:py-0 sm:mb-5 cursor-pointer sm:cursor-auto"
                >
                  <h4 className="text-xs font-bold uppercase tracking-wider text-neutral-900 dark:text-white">Company</h4>
                  <ChevronDown className={`w-4 h-4 sm:hidden text-neutral-500 transition-transform ${openFooterSection === 'company' ? 'rotate-180' : ''}`} />
                </button>
                <div className={`grid transition-all duration-300 sm:!grid-rows-[1fr] ${openFooterSection === 'company' ? 'grid-rows-[1fr] mb-4' : 'grid-rows-[0fr]'}`}>
                  <ul className="overflow-hidden space-y-3 text-sm text-neutral-500 dark:text-neutral-400">
                    <li><a href="#" className="hover:text-neutral-900 dark:hover:text-white transition-colors">About Us</a></li>
                    <li><a href="#" className="hover:text-neutral-900 dark:hover:text-white transition-colors">Sustainability</a></li>
                    <li><a href="#" className="hover:text-neutral-900 dark:hover:text-white transition-colors">Careers</a></li>
                    <li><a href="#" className="hover:text-neutral-900 dark:hover:text-white transition-colors">Press</a></li>
                    <li><a href="#" className="hover:text-neutral-900 dark:hover:text-white transition-colors">Store Locator</a></li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-8 border-t border-neutral-200 dark:border-neutral-800 flex flex-col lg:flex-row items-center justify-between gap-6">
            <div className="text-xs text-neutral-500 dark:text-neutral-400 flex-1 w-full text-center lg:text-left order-3 lg:order-1 mt-2 lg:mt-0">
              © {new Date().getFullYear()} AURA Studio. All rights reserved.
            </div>
            
            {/* Secure Payment Icons */}
            <div className="flex items-center justify-center gap-5 flex-1 order-2 w-full text-neutral-400 dark:text-neutral-500">
              <svg viewBox="0 0 38 12" className="h-3 hover:text-neutral-900 dark:hover:text-white transition-colors cursor-pointer" fill="currentColor">
                <path d="M15.345 0l-2.43 11.458H9.8L12.23 0h3.115zm11.393 11.13c-.023-2.657-3.774-2.8-3.797-4.436-.012-.516.48-1.05 1.135-1.135 1.345-.175 3.03.35 3.03.35l.525-2.52s-1.39-.455-3.15-.455c-3.1 0-5.3 1.634-5.3 4.6 0 2.22 1.95 3.44 3.01 3.95 1.07.5 1.44.82 1.44 1.28 0 .69-.84 1.01-1.61 1.01-1.74 0-3.08-.55-3.08-.55l-.54 2.6c0 .01 1.5.64 3.3.64 3.25.02 5.04-1.6 5.04-4.78zM36.14 11.46h2.83l-2.73-11.46h-2.3c-.6 0-1.1.4-1.3 1.03l-4.94 10.43h3.14l.6-1.7h3.8l.3 1.7zm-2.8-4.66l1.35-3.8c-.03.05.27-.8.27-.8l.25 1.3 1 3.3h-2.87zm-14.8-6.8l-3.02 11.46h3.1l3.02-11.46h-3.1z"/>
              </svg>
              <svg viewBox="0 0 32 20" className="h-5 hover:text-neutral-900 dark:hover:text-white transition-colors cursor-pointer" fill="currentColor">
                <path d="M20.25 10c0-2.3-.9-4.38-2.35-5.93a9.8 9.8 0 000 11.85C19.35 14.38 20.25 12.3 20.25 10zM12 20c3.78 0 7.07-2.11 8.78-5.26a9.92 9.92 0 010-9.48A9.95 9.95 0 0012 0 10 10 0 002 10a10 10 0 0010 10zm18 0a10 10 0 000-20 9.95 9.95 0 00-8.78 5.26 9.92 9.92 0 010 9.48A9.95 9.95 0 0030 20z"/>
              </svg>
              <svg viewBox="0 0 24 24" className="h-4 hover:text-neutral-900 dark:hover:text-white transition-colors cursor-pointer" fill="currentColor">
                <path d="M7.076 21.337H9.67l2.168-13.727h6.297c3.308 0 5.02 1.458 5.02 4.258 0 3.504-2.083 6.305-5.617 6.305h-2.793l-.986 6.18h-2.553l1.045-6.653h-2.18l-.794 4.962c-.07.47-.492.817-.957.817H6.467c-.47 0-.78-.47-.702-.958l2.918-18.44c.07-.468.468-.816.936-.816h8.406c2.918 0 5.372 1.168 5.372 4.786 0 3.62-2.336 7.592-6.892 7.592h-2.102l-1.564 9.923c-.06.468-.468.818-.958.818z" />
              </svg>
              <svg viewBox="0 0 40 16" className="h-4 hover:text-neutral-900 dark:hover:text-white transition-colors cursor-pointer" fill="currentColor">
                <path d="M18.8 8.44c0-1.76.93-3.06 2.4-3.8a4 4 0 00-3.1-1.63c-1.32-.13-2.6.78-3.28.78-.67 0-1.75-.76-2.84-.74-1.42.02-2.74.82-3.48 2.1-1.5 2.58-.38 6.4 1.08 8.5.7 1.04 1.55 2.19 2.68 2.15 1.07-.04 1.5-.7 2.78-.7 1.28 0 1.68.7 2.8.68 1.15-.02 1.88-1.05 2.58-2.08a9.42 9.42 0 001.2-2.42c-.03-.02-2.8-1.07-2.82-4.28V8.44zm-1.84-5.32A3.75 3.75 0 0017.9.68a3.9 3.9 0 00-2.6 1.34 3.65 3.65 0 00-1 2.38 3.32 3.32 0 002.66-1.28z"/>
                <path d="M24 16h2.24V1.16H24V16zm9.22-3.7l2.84-6.9h-2.3l-1.57 4.54h-.05l-1.6-4.54h-2.44L31 16h2.15l.07-3.7zM25.7 6.13a3.5 3.5 0 002.5-1.12 4.14 4.14 0 001.12-2.9A4.3 4.3 0 0028.2 0a3.6 3.6 0 00-2.5 1.13c-.76.8-1.15 1.76-1.15 2.92a4.3 4.3 0 001.15 2.08zm.53-1.08c-.46-.42-.7-1.07-.7-1.95s.23-1.53.68-1.93c.46-.4.98-.6 1.6-.6.6 0 1.13.2 1.57.6s.66 1.06.66 1.95c0 .9-.22 1.55-.67 1.95s-1 .6-1.65.6c-.63 0-1.13-.2-1.5-.62z"/>
              </svg>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-end gap-6 flex-1 order-1 lg:order-3 w-full mb-4 lg:mb-0">
              <div className="flex flex-wrap justify-center gap-4 sm:gap-6 text-xs text-neutral-500 dark:text-neutral-400">
                <a href="#" className="hover:text-neutral-900 dark:hover:text-white transition-colors">Privacy Policy</a>
                <a href="#" className="hover:text-neutral-900 dark:hover:text-white transition-colors">Terms of Service</a>
                <a href="#" className="hover:text-neutral-900 dark:hover:text-white transition-colors">Cookie Policy</a>
              </div>
              
              {/* Currency Selector */}
              <div className="relative flex items-center gap-1.5 text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white transition-colors group">
                <span className="font-semibold text-xs">$</span>
                <select 
                  className="appearance-none bg-transparent text-xs font-medium cursor-pointer focus:outline-none pr-3"
                  defaultValue="USD"
                  aria-label="Select currency"
                >
                  <option value="USD" className="dark:bg-neutral-900">USD ($)</option>
                  <option value="EUR" className="dark:bg-neutral-900">EUR (€)</option>
                  <option value="GBP" className="dark:bg-neutral-900">GBP (£)</option>
                  <option value="CAD" className="dark:bg-neutral-900">CAD ($)</option>
                  <option value="AUD" className="dark:bg-neutral-900">AUD ($)</option>
                  <option value="JPY" className="dark:bg-neutral-900">JPY (¥)</option>
                </select>
                <ChevronDown className="w-3 h-3 absolute right-0 pointer-events-none opacity-50 group-hover:opacity-100 transition-opacity" />
              </div>
              
              {/* Language Selector */}
              <div className="relative flex items-center gap-1.5 text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white transition-colors group">
                <Globe className="w-3.5 h-3.5" />
                <select 
                  className="appearance-none bg-transparent text-xs font-medium cursor-pointer focus:outline-none pr-3"
                  defaultValue="en"
                  aria-label="Select language"
                >
                  <option value="en" className="dark:bg-neutral-900">English (US)</option>
                  <option value="fr" className="dark:bg-neutral-900">Français</option>
                  <option value="de" className="dark:bg-neutral-900">Deutsch</option>
                  <option value="es" className="dark:bg-neutral-900">Español</option>
                  <option value="ja" className="dark:bg-neutral-900">日本語</option>
                </select>
                <ChevronDown className="w-3 h-3 absolute right-0 pointer-events-none opacity-50 group-hover:opacity-100 transition-opacity" />
              </div>
            </div>
          </div>
        </div>
      </motion.footer>

      {/* Back to Top Button */}
      <AnimatePresence>
        {showBackToTop && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            onClick={scrollToTop}
            className="fixed bottom-6 right-6 p-3 bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 rounded-full shadow-xl hover:scale-110 transition-transform z-40 cursor-pointer"
            aria-label="Back to top"
          >
            <ArrowUp className="w-5 h-5" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Global Toast Notifications */}
      <ToastContainer
        toasts={toasts}
        onDismiss={(id) => setToasts(prev => prev.filter(t => t.id !== id))}
      />
    </div>
  );
}
export default App;
