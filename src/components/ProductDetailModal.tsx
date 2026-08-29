import React, { useState } from 'react';
import { Product, ProductVariant, CartItem } from '../types';
import { Check, Heart, Minus, Plus, ShieldCheck, ShoppingBag, Star, Truck, X, ZoomIn, Sparkles, AlertTriangle } from 'lucide-react';
import { SEOHead } from './SEOHead';
import { useProductSEO } from '../hooks/useSEO';
import { FlashSaleTimer } from './FlashSaleTimer';

interface Props {
  product: Product;
  allProducts: Product[];
  onClose: () => void;
  onAddToCart: (product: Product, variant: ProductVariant, quantity: number) => void;
  onToggleWishlist: (product: Product) => void;
  isWishlisted: boolean;
  onSelectRelatedProduct: (product: Product) => void;
  onAddReview: (productId: string, rating: number, comment: string, userName: string) => void;
}

export const ProductDetailModal: React.FC<Props> = ({
  product,
  allProducts,
  onClose,
  onAddToCart,
  onToggleWishlist,
  isWishlisted,
  onSelectRelatedProduct,
  onAddReview
}) => {
  // Dynamically update document title, meta description, Open Graph and Twitter Card tags
  useProductSEO(product);

  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  // Review submission state
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewName, setReviewName] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');

  // Curated mockup review photo galleries
  const reviewPhotosMap: Record<string, string[]> = {
    'prod-1': [
      'https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=300&auto=format&fit=crop&q=60',
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=300&auto=format&fit=crop&q=60'
    ],
    'prod-2': [
      'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=300&auto=format&fit=crop&q=60',
      'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=300&auto=format&fit=crop&q=60'
    ],
    'prod-3': [
      'https://images.unsplash.com/photo-1544816155-12df9643f363?w=300&auto=format&fit=crop&q=60',
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=300&auto=format&fit=crop&q=60'
    ]
  };
  const galleryPhotos = reviewPhotosMap[product.id] || [
    'https://images.unsplash.com/photo-1511556532299-8f662fc26c06?w=300&auto=format&fit=crop&q=60',
    'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=300&auto=format&fit=crop&q=60'
  ];

  const [selectedVariant, setSelectedVariant] = useState<ProductVariant>(
    product.variants[0] || {
      id: 'default',
      name: 'Standard',
      sku: 'SKU-STD',
      stock: product.totalStock
    }
  );
  const [quantity, setQuantity] = useState(1);
  const [isZoomed, setIsZoomed] = useState(false);
  const [zoomPos, setZoomPos] = useState({ x: 0, y: 0 });
  const [bundleAdded, setBundleAdded] = useState(false);

  // Tactile Accent Textures (Option 5)
  const textures = [
    { id: 'walnut', name: 'Walnut Wood', colorHex: '#8C6239', specText: 'Premium solid American Walnut accent inlay.' },
    { id: 'smoked_oak', name: 'Smoked Oak', colorHex: '#5C4033', specText: 'Dark carbonized Smoked Oak detailing inlay.' },
    { id: 'sandstone', name: 'Matte Sandstone', colorHex: '#D2B48C', specText: 'Organic finely-granulated Matte Sandstone inlay.' },
    { id: 'obsidian', name: 'Brushed Obsidian', colorHex: '#2E2D2B', specText: 'Anodized brushed charcoal obsidian alloy insert.' }
  ];
  const [selectedTexture, setSelectedTexture] = useState(textures[0]);

  // Recommendations: "Frequently Bought Together" & "You May Also Like"
  const frequentlyBoughtTogether = allProducts.find(
    p => p.id !== product.id && !p.isDeleted && (
      (product.category === 'Electronics' && p.category === 'Home & Living') ||
      (product.category === 'Apparel' && p.category === 'Accessories') ||
      p.category === product.category
    )
  ) || allProducts.filter(p => p.id !== product.id && !p.isDeleted)[0];

  const youMayAlsoLike = allProducts
    .filter(p => p.id !== product.id && !p.isDeleted && (p.category === product.category || p.featured))
    .slice(0, 3);

  const currentPrice = (product.discountPrice || product.basePrice) + (selectedVariant.priceModifier || 0);
  const isOutOfStock = selectedVariant.stock <= 0;

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - left) / width) * 100;
    const y = ((e.clientY - top) / height) * 100;
    setZoomPos({ x, y });
  };

  const handleAddBundle = () => {
    if (frequentlyBoughtTogether) {
      onAddToCart(product, selectedVariant, 1);
      onAddToCart(frequentlyBoughtTogether, frequentlyBoughtTogether.variants[0], 1);
      setBundleAdded(true);
      setTimeout(() => setBundleAdded(false), 2500);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-sm overflow-y-auto animate-fadeIn">
      <div className="bg-white rounded-3xl max-w-5xl w-full shadow-2xl overflow-hidden border border-neutral-200 my-auto">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-100 bg-neutral-50/50">
          <div className="flex items-center gap-2 text-xs font-medium text-neutral-500 uppercase tracking-wider">
            <span>{product.category}</span>
            <span>•</span>
            <span className="font-mono text-neutral-400">SKU: {selectedVariant.sku}</span>
          </div>
          <div className="flex items-center gap-2">
            <SEOHead product={product} showPreviewTrigger={true} />
            <button
              onClick={onClose}
              className="p-2 text-neutral-400 hover:text-neutral-900 rounded-full hover:bg-neutral-200/50 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Main Body */}
        <div className="p-4 sm:p-6 md:p-8 max-h-[88vh] sm:max-h-[82vh] overflow-y-auto space-y-6 sm:space-y-10 scrollbar-none">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
            {/* Gallery Column (7 cols) */}
            <div className="lg:col-span-7 space-y-3 sm:space-y-4">
              {/* Main Image with Zoom preview */}
              <div
                className="relative aspect-4/3 rounded-2xl overflow-hidden bg-neutral-100 border border-neutral-200 cursor-crosshair group"
                onMouseEnter={() => setIsZoomed(true)}
                onMouseLeave={() => setIsZoomed(false)}
                onMouseMove={handleMouseMove}
              >
                <img
                  src={product.images[selectedImageIndex] || product.images[0]}
                  alt={product.name}
                  className="w-full h-full object-cover transition-transform duration-200"
                  style={
                    isZoomed
                      ? {
                          transformOrigin: `${zoomPos.x}% ${zoomPos.y}%`,
                          transform: 'scale(2.2)'
                        }
                      : undefined
                  }
                />
                {!isZoomed && (
                  <div className="absolute bottom-3 right-3 hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/60 text-white text-xs font-medium backdrop-blur-sm pointer-events-none">
                    <ZoomIn className="w-3.5 h-3.5" />
                    Hover to Zoom
                  </div>
                )}
                {product.isFlashSale && (
                  <div className="absolute top-3 left-3 bg-amber-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-md">
                    ⚡ FLASH SALE
                  </div>
                )}
              </div>

              {/* Thumbnails */}
              {product.images.length > 1 && (
                <div className="flex gap-2 sm:gap-3 overflow-x-auto pb-1 scrollbar-none">
                  {product.images.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => setSelectedImageIndex(idx)}
                      className={`relative w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden border-2 shrink-0 transition-all cursor-pointer ${
                        selectedImageIndex === idx
                          ? 'border-neutral-900 ring-2 ring-neutral-900/20'
                          : 'border-neutral-200 hover:border-neutral-400 opacity-70 hover:opacity-100'
                      }`}
                    >
                      <img src={img} alt={`Thumbnail ${idx + 1}`} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Product Details Column (5 cols) */}
            <div className="lg:col-span-5 space-y-5 sm:space-y-6">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1.5 sm:mb-2">
                  <div className="flex items-center text-amber-500">
                    <Star className="w-4 h-4 fill-amber-500" />
                    <span className="ml-1 text-sm font-semibold text-neutral-900">{product.rating}</span>
                  </div>
                  <span className="text-xs text-neutral-400">({product.reviewCount} customer reviews)</span>
                  <span className="px-2 py-0.5 bg-emerald-50 text-emerald-800 rounded-md text-[10px] font-bold uppercase tracking-wider border border-emerald-200 flex items-center gap-1 shrink-0 animate-fadeIn" key={selectedTexture.id}>
                    <Sparkles className="w-3 h-3 text-emerald-600" /> {selectedTexture.name} Edition
                  </span>
                </div>
                <h1 className="text-xl sm:text-2xl font-bold text-neutral-900 tracking-tight">{product.name}</h1>
                <p className="text-xs sm:text-sm text-neutral-500 mt-1 leading-relaxed">
                  {product.tagline} Custom-finished with a premium organic {selectedTexture.name.toLowerCase()} material inlay accent for a bespoke tactile weight and feel.
                </p>
              </div>

              {/* Price Display */}
              <div className="flex flex-wrap items-baseline gap-2 sm:gap-3 p-3.5 sm:p-4 bg-neutral-50 rounded-2xl border border-neutral-200/80">
                <span className="text-2xl sm:text-3xl font-bold text-neutral-900">${currentPrice}</span>
                {product.discountPrice && (
                  <span className="text-base sm:text-lg text-neutral-400 line-through">
                    ${product.basePrice + (selectedVariant.priceModifier || 0)}
                  </span>
                )}
                {product.discountPrice && (
                  <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                    Save ${(product.basePrice - product.discountPrice)}
                  </span>
                )}
              </div>

              {/* Flash Sale Countdown Timer */}
              {product.isFlashSale && (
                <FlashSaleTimer endsAt={product.flashSaleEndsAt} size="lg" />
              )}

              {/* Variant Selector */}
              {product.variants.length > 0 && (
                <div className="space-y-2.5 sm:space-y-3">
                  <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-neutral-700">
                    <span>Select Variant: <strong className="text-neutral-900">{selectedVariant.name}</strong></span>
                    <span className={`text-xs ${selectedVariant.stock <= 3 ? 'text-amber-600 font-bold' : 'text-neutral-500'}`}>
                      {selectedVariant.stock > 0 ? `${selectedVariant.stock} in stock` : 'Out of stock'}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {product.variants.map((v) => (
                      <button
                        key={v.id}
                        onClick={() => {
                          setSelectedVariant(v);
                          setQuantity(1);
                        }}
                        className={`flex items-center justify-between p-2.5 sm:p-3 rounded-xl border text-left transition-all cursor-pointer ${
                          selectedVariant.id === v.id
                            ? 'border-neutral-900 bg-neutral-900 text-white shadow-sm'
                            : 'border-neutral-200 bg-white text-neutral-800 hover:border-neutral-300'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          {v.colorHex && (
                            <span
                              className="w-3.5 h-3.5 rounded-full border border-black/10 shrink-0"
                              style={{ backgroundColor: v.colorHex }}
                            />
                          )}
                          <span className="text-xs font-medium truncate">{v.name}</span>
                        </div>
                        <span className="text-[11px] opacity-80 shrink-0">
                          {v.stock <= 0 ? 'Sold Out' : v.stock <= 3 ? `${v.stock} left` : 'In Stock'}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Tactile Material Accent Switcher (Option 5) */}
              <div className="space-y-2.5 pt-1">
                <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-neutral-700">
                  <span>Tactile Accent Overlay: <strong className="text-neutral-950 font-bold">{selectedTexture.name}</strong></span>
                </div>
                <div className="flex items-center gap-3 bg-neutral-50 p-3 rounded-2xl border border-neutral-200/80">
                  <div className="flex items-center gap-2 shrink-0">
                    {textures.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setSelectedTexture(t)}
                        title={t.name}
                        className={`w-8 h-8 rounded-full border-2 transition-all duration-300 relative ${
                          selectedTexture.id === t.id
                            ? 'border-neutral-900 ring-4 ring-neutral-900/10 scale-105'
                            : 'border-neutral-300 hover:border-neutral-400'
                        }`}
                        style={{ backgroundColor: t.colorHex }}
                      >
                        {selectedTexture.id === t.id && (
                          <span className="absolute inset-0 flex items-center justify-center">
                            <Check className="w-3.5 h-3.5 text-white mix-blend-difference" />
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                  <div className="text-[11px] text-neutral-500 leading-tight">
                    {selectedTexture.specText}
                  </div>
                </div>
              </div>

              {/* Quantity & Add to Cart */}
              <div className="space-y-3 pt-1">
                {isOutOfStock ? (
                  <div className="bg-amber-50 border border-amber-200 p-4 rounded-2xl flex flex-col gap-3">
                    <div className="flex items-center gap-2 text-amber-800 text-sm font-bold">
                      <AlertTriangle className="w-4 h-4" />
                      <span>This variant is currently out of stock.</span>
                    </div>
                    <p className="text-xs text-amber-700/80 leading-relaxed">
                      Join the waitlist to be notified instantly when {selectedVariant.name} returns to our inventory.
                    </p>
                    <div className="flex gap-2">
                      <input 
                        type="email" 
                        placeholder="Enter your email address" 
                        className="flex-1 bg-white border border-amber-300 px-3 py-2 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-amber-500"
                      />
                      <button className="bg-amber-600 hover:bg-amber-700 text-white px-4 py-2 rounded-xl text-xs font-bold transition-colors">
                        Notify Me
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col xs:flex-row items-stretch xs:items-center gap-2.5 sm:gap-3">
                    <div className="flex items-center justify-center border border-neutral-300 rounded-xl bg-neutral-50 p-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        disabled={quantity <= 1 || isOutOfStock}
                        className="p-2 text-neutral-600 hover:text-neutral-900 disabled:opacity-30 rounded-lg hover:bg-neutral-200/50 cursor-pointer"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="w-10 text-center font-semibold text-sm text-neutral-900">{quantity}</span>
                      <button
                        type="button"
                        onClick={() => setQuantity(Math.min(selectedVariant.stock, quantity + 1))}
                        disabled={quantity >= selectedVariant.stock || isOutOfStock}
                        className="p-2 text-neutral-600 hover:text-neutral-900 disabled:opacity-30 rounded-lg hover:bg-neutral-200/50 cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="flex items-center gap-2 flex-1">
                      <button
                        type="button"
                        onClick={() => onAddToCart(product, selectedVariant, quantity)}
                        disabled={isOutOfStock}
                        className="flex-1 flex items-center justify-center gap-2 py-3 sm:py-3.5 px-4 sm:px-6 rounded-xl font-medium text-xs sm:text-sm text-white bg-neutral-900 hover:bg-neutral-800 disabled:bg-neutral-300 disabled:cursor-not-allowed transition-all shadow-md active:scale-[0.99] cursor-pointer"
                      >
                        <ShoppingBag className="w-4 h-4 shrink-0" />
                        <span className="truncate">{isOutOfStock ? 'Sold Out' : `Add to Cart • $${currentPrice * quantity}`}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onToggleWishlist(product)}
                        className={`p-3 sm:p-3.5 rounded-xl border transition-all cursor-pointer shrink-0 ${
                          isWishlisted
                            ? 'border-rose-300 bg-rose-50 text-rose-600'
                            : 'border-neutral-300 text-neutral-600 hover:text-neutral-900 hover:bg-neutral-50'
                        }`}
                        title="Save to Wishlist"
                      >
                        <Heart className={`w-5 h-5 ${isWishlisted ? 'fill-rose-500 text-rose-500' : ''}`} />
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Guarantees */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1 text-xs text-neutral-600">
                <div className="flex items-center gap-2 p-2.5 sm:p-3 bg-neutral-50 rounded-xl border border-neutral-200/60">
                  <Truck className="w-4 h-4 text-neutral-900 shrink-0" />
                  <span>Free express shipping over $100</span>
                </div>
                <div className="flex items-center gap-2 p-2.5 sm:p-3 bg-neutral-50 rounded-xl border border-neutral-200/60">
                  <ShieldCheck className="w-4 h-4 text-neutral-900 shrink-0" />
                  <span>2-Year Manufacturer Warranty</span>
                </div>
              </div>

              {/* Description */}
              <div className="pt-2 border-t border-neutral-100">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-neutral-500 mb-1.5">Description & Craftsmanship</h4>
                <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">{product.description}</p>
              </div>
            </div>
          </div>

          {/* Frequently Bought Together Bundle */}
          {frequentlyBoughtTogether && (
            <div className="p-4 sm:p-6 bg-neutral-50 rounded-3xl border border-neutral-200/80">
              <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-neutral-900 uppercase tracking-wider mb-3 sm:mb-4">
                <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
                Frequently Bought Together
              </div>
              <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6">
                <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
                  <img
                    src={product.images[0]}
                    alt={product.name}
                    className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl object-cover border border-neutral-200"
                  />
                  <span className="text-neutral-400 font-bold text-sm">+</span>
                  <img
                    src={frequentlyBoughtTogether.images[0]}
                    alt={frequentlyBoughtTogether.name}
                    className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl object-cover border border-neutral-200"
                  />
                </div>

                <div className="flex-1 text-center sm:text-left min-w-0">
                  <div className="text-xs sm:text-sm font-medium text-neutral-900 truncate">
                    {product.name} + {frequentlyBoughtTogether.name}
                  </div>
                  <div className="text-[11px] sm:text-xs text-neutral-500 mt-0.5">
                    Pair these complementary essentials for optimal workspace synergy.
                  </div>
                </div>

                <div className="flex items-center justify-between w-full sm:w-auto gap-3 sm:gap-4 pt-2 sm:pt-0 border-t sm:border-t-0 border-neutral-200">
                  <div className="text-left sm:text-right">
                    <div className="text-sm sm:text-base font-bold text-neutral-900">
                      ${(product.discountPrice || product.basePrice) + (frequentlyBoughtTogether.discountPrice || frequentlyBoughtTogether.basePrice)}
                    </div>
                    <div className="text-[10px] sm:text-[11px] text-emerald-600 font-medium">Bundle Synergy</div>
                  </div>
                  <button
                    onClick={handleAddBundle}
                    className="flex items-center gap-2 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-white text-xs font-medium transition-all shadow-sm cursor-pointer whitespace-nowrap"
                  >
                    {bundleAdded ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        Bundle Added!
                      </>
                    ) : (
                      <>
                        <ShoppingBag className="w-3.5 h-3.5" />
                        Add Both to Cart
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* You May Also Like Recommendations */}
          {youMayAlsoLike.length > 0 && (
            <div className="space-y-3 sm:space-y-4 pt-4 border-t border-neutral-100">
              <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-neutral-900">You May Also Like</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
                {youMayAlsoLike.map(item => (
                  <div
                    key={item.id}
                    onClick={() => onSelectRelatedProduct(item)}
                    className="group flex items-center gap-3 p-2.5 sm:p-3 rounded-2xl bg-neutral-50 hover:bg-neutral-100/80 border border-neutral-200/80 cursor-pointer transition-all"
                  >
                    <img
                      src={item.images[0]}
                      alt={item.name}
                      className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl object-cover border border-neutral-200 group-hover:scale-105 transition-transform shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-medium text-neutral-900 truncate group-hover:text-neutral-700">
                        {item.name}
                      </div>
                      <div className="text-xs text-neutral-500 mt-0.5">
                        ${item.discountPrice || item.basePrice}
                      </div>
                      <div className="flex items-center gap-1 text-[11px] text-amber-500 mt-1">
                        <Star className="w-3 h-3 fill-amber-500" />
                        <span>{item.rating}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Customer Reviews Section */}
          <div className="space-y-4 pt-6 border-t border-neutral-100">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-neutral-900">Verified Customer Reviews</h3>
                <div className="text-[11px] text-neutral-500 mt-0.5">Showing {product.reviews.length} written reviews</div>
              </div>
              <button
                onClick={() => setShowReviewForm(!showReviewForm)}
                className="px-3.5 py-2 bg-neutral-900 text-white rounded-xl text-xs font-bold hover:bg-neutral-800 transition-colors cursor-pointer"
              >
                {showReviewForm ? 'Cancel Review' : 'Write a Review'}
              </button>
            </div>

            {/* Customer Photo Gallery */}
            {galleryPhotos.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-[11px] font-bold text-neutral-500 uppercase tracking-wider">Customer Photo Gallery</h4>
                <div className="flex gap-3 overflow-x-auto pb-1 scrollbar-none">
                  {galleryPhotos.map((url, i) => (
                    <div key={i} className="relative w-20 h-20 rounded-xl overflow-hidden border border-neutral-200/80 shrink-0 group">
                      <img src={url} alt="Customer view" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Write a Review Form */}
            {showReviewForm && (
              <form 
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!reviewComment.trim()) return;
                  onAddReview(product.id, reviewRating, reviewComment, reviewName);
                  setReviewComment('');
                  setReviewName('');
                  setReviewRating(5);
                  setShowReviewForm(false);
                }}
                className="p-4 rounded-2xl border border-neutral-200 bg-neutral-50/50 space-y-3 animate-fadeIn"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-neutral-600 mb-1">Your Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Eleanor Vance"
                      value={reviewName}
                      onChange={(e) => setReviewName(e.target.value)}
                      className="w-full px-3 py-2 bg-white border border-neutral-300 rounded-xl text-xs focus:ring-1 focus:ring-neutral-900 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-neutral-600 mb-1">Rating</label>
                    <div className="flex items-center gap-1 h-8">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setReviewRating(star)}
                          className="text-amber-400 hover:scale-110 transition-transform cursor-pointer"
                        >
                          <Star className={`w-5 h-5 ${star <= reviewRating ? 'fill-amber-400' : 'text-neutral-300'}`} />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-neutral-600 mb-1">Review Comments</label>
                  <textarea
                    required
                    rows={3}
                    placeholder="Tell us about your experience with this design, wood texture, or comfort level..."
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-neutral-300 rounded-xl text-xs resize-none focus:ring-1 focus:ring-neutral-900 focus:outline-none"
                  />
                </div>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="px-4 py-2 bg-neutral-900 text-white rounded-xl text-xs font-bold hover:bg-neutral-800 transition-colors cursor-pointer"
                  >
                    Submit Review
                  </button>
                </div>
              </form>
            )}

            <div className="space-y-2.5 sm:space-y-3">
              {product.reviews.length > 0 ? (
                product.reviews.map(rev => (
                  <div key={rev.id} className="p-3.5 sm:p-4 rounded-2xl bg-neutral-50 border border-neutral-200/70 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-xs text-neutral-900">{rev.userName}</span>
                        {rev.verifiedPurchase && (
                          <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 flex items-center gap-1">
                            <Check className="w-2.5 h-2.5" /> Verified Owner
                          </span>
                        )}
                      </div>
                      <div className="flex text-amber-400">
                        {Array.from({ length: rev.rating }).map((_, i) => (
                          <Star key={i} className="w-3 h-3 fill-amber-400" />
                        ))}
                      </div>
                    </div>
                    <p className="text-xs text-neutral-600 leading-relaxed">{rev.comment}</p>
                    <div className="text-[10px] text-neutral-400 font-mono">
                      {new Date(rev.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-6 text-center text-xs text-neutral-400 bg-neutral-50 rounded-2xl">
                  Be the first to review this handcrafted piece.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
