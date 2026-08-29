import React, { useState, useEffect, useRef } from 'react';
import { Product, ProductCategory, ProductVariant } from '../types';
import { ProductCard } from './ProductCard';
import { 
  Sparkles, 
  Timer, 
  ArrowUpDown, 
  Check, 
  SlidersHorizontal,
  Flame,
  ShieldAlert,
  Zap,
  Info,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Filter
} from 'lucide-react';

interface Props {
  products: Product[];
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product, variant: ProductVariant, quantity: number) => void;
  onToggleWishlist: (product: Product) => void;
  wishlistIds: string[];
  onToggleCompare?: (product: Product) => void;
  compareProductIds?: string[];
}

const CATEGORIES: ('All' | ProductCategory)[] = [
  'All',
  'Electronics',
  'Apparel',
  'Footwear',
  'Home & Living',
  'Accessories'
];

export const CatalogPage: React.FC<Props> = ({
  products,
  onSelectProduct,
  onAddToCart,
  onToggleWishlist,
  wishlistIds,
  onToggleCompare,
  compareProductIds = []
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'All' | ProductCategory>('All');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'featured' | 'price_asc' | 'price_desc' | 'rating'>('featured');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(24);
  const gridTopRef = useRef<HTMLDivElement>(null);
  
  // Advanced Filters State
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [maxPrice, setMaxPrice] = useState<number>(1000);
  const [selectedColor, setSelectedColor] = useState<string | null>(null);

  // Flash Sale Countdown State
  const [timeLeft, setTimeLeft] = useState({ hours: 17, minutes: 48, seconds: 22 });

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0) return { ...prev, minutes: 59, seconds: 59 };
        if (prev.hours > 0) return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        return { hours: 24, minutes: 0, seconds: 0 };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Reset to page 1 on filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedCategory, selectedTag, inStockOnly, sortBy, maxPrice, selectedColor]);

  // Filter storefront items (only active products for public catalog)
  const activeProducts = products.filter(p => !p.isDeleted);

  // Extract unique tags and colors
  const allTags = Array.from(new Set(activeProducts.flatMap(p => p.tags))).slice(0, 8);
  const allColors = Array.from(new Set(activeProducts.flatMap(p => p.variants.map(v => v.color)).filter(Boolean))) as string[];
  const colorHexMap: Record<string, string> = {};
  activeProducts.forEach(p => {
    p.variants.forEach(v => {
      if (v.color && v.colorHex) colorHexMap[v.color] = v.colorHex;
    });
  });

  const filteredProducts = activeProducts.filter(p => {
    if (selectedCategory !== 'All' && p.category !== selectedCategory) return false;
    if (selectedTag && !p.tags.includes(selectedTag)) return false;
    if (inStockOnly && p.totalStock <= 0) return false;
    
    const currentPrice = p.discountPrice || p.basePrice;
    if (currentPrice > maxPrice) return false;
    
    if (selectedColor) {
      const hasColor = p.variants.some(v => v.color === selectedColor);
      if (!hasColor) return false;
    }
    
    return true;
  }).sort((a, b) => {
    if (sortBy === 'price_asc') return (a.discountPrice || a.basePrice) - (b.discountPrice || b.basePrice);
    if (sortBy === 'price_desc') return (b.discountPrice || b.basePrice) - (a.discountPrice || a.basePrice);
    if (sortBy === 'rating') return b.rating - a.rating;
    return (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
  });

  const totalPages = Math.ceil(filteredProducts.length / pageSize) || 1;
  const validCurrentPage = Math.min(currentPage, totalPages);
  const startIndex = (validCurrentPage - 1) * pageSize;
  const paginatedProducts = filteredProducts.slice(startIndex, startIndex + pageSize);

  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage);
    if (gridTopRef.current) {
      gridTopRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="space-y-6 sm:space-y-8 pb-16">
      {/* Hero / Flash Sale Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-neutral-900 text-white p-5 sm:p-8 md:p-10 shadow-xl">
        <div className="relative z-10 max-w-2xl space-y-3 sm:space-y-4">
          <div className="inline-flex items-center gap-1.5 sm:gap-2 px-3 py-1 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/30 text-[11px] sm:text-xs font-semibold tracking-wide max-w-full">
            <Zap className="w-3.5 h-3.5 fill-amber-400 shrink-0" />
            <span className="truncate">MID-SEASON FLASH SALE • 1,200+ CURATED PRODUCTS</span>
          </div>

          <h1 className="text-2xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight">
            Architectural Objects <br className="hidden sm:inline" />
            <span className="text-neutral-400 font-normal text-xl sm:text-3xl lg:text-4xl">Engineered for Daily Life.</span>
          </h1>

          <p className="text-xs sm:text-sm md:text-base text-neutral-300 leading-relaxed">
            Discover precision tactile keyboards, Italian merino layering pieces, studio acoustics, leather craft, and footwear. Hand-inspected with transparent inventory and lifecycle tracking.
          </p>

          {/* Flash Sale Countdown Timer */}
          <div className="flex flex-wrap items-center gap-3 sm:gap-4 pt-1 sm:pt-2">
            <div className="flex items-center gap-1.5 text-[11px] sm:text-xs font-semibold uppercase tracking-wider text-neutral-400">
              <Timer className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-400 animate-pulse" />
              <span>Deals Expire In:</span>
            </div>

            <div className="flex items-center gap-1 sm:gap-1.5 font-mono text-xs sm:text-sm">
              <div className="bg-neutral-800 border border-neutral-700 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-xl font-bold text-white shadow-inner">
                {String(timeLeft.hours).padStart(2, '0')}h
              </div>
              <span className="text-neutral-500 font-bold">:</span>
              <div className="bg-neutral-800 border border-neutral-700 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-xl font-bold text-white shadow-inner">
                {String(timeLeft.minutes).padStart(2, '0')}m
              </div>
              <span className="text-neutral-500 font-bold">:</span>
              <div className="bg-neutral-800 border border-neutral-700 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-xl font-bold text-amber-400 shadow-inner">
                {String(timeLeft.seconds).padStart(2, '0')}s
              </div>
            </div>

            <div className="text-[11px] sm:text-xs text-neutral-400">
              Code: <strong className="text-white font-mono bg-neutral-800 px-2 py-0.5 rounded border border-neutral-700">FLASH50</strong> ($50 off $200+)
            </div>
          </div>
        </div>

        {/* Subtle Decorative Background Effect */}
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-gradient-to-l from-neutral-800/40 to-transparent pointer-events-none" />
      </section>

      {/* Filter and Control Bar */}
      <div className="space-y-3 sm:space-y-4" ref={gridTopRef}>
        {/* Category Pills - responsive horizontal scrolling */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 -mx-2 px-2 sm:mx-0 sm:px-0 scrollbar-none">
          {CATEGORIES.map((cat) => {
            const count = cat === 'All' ? activeProducts.length : activeProducts.filter(p => p.category === cat).length;
            return (
              <button
                key={cat}
                onClick={() => {
                  setSelectedCategory(cat);
                  setSelectedTag(null);
                }}
                className={`px-3.5 sm:px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 shrink-0 cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-neutral-900 text-white shadow-sm'
                    : 'bg-white text-neutral-600 hover:bg-neutral-100 border border-neutral-200'
                }`}
              >
                <span>{cat}</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                  selectedCategory === cat ? 'bg-neutral-700 text-neutral-200' : 'bg-neutral-100 text-neutral-500'
                }`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Secondary Filters: Tags, Stock Toggle, Sorting */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-3 bg-white rounded-2xl border border-neutral-200 text-xs">
          {/* Tags */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
            <span className="text-neutral-400 font-medium mr-1 shrink-0">Tags:</span>
            {allTags.map((tag) => (
              <button
                key={tag}
                onClick={() => setSelectedTag(selectedTag === tag ? null : tag)}
                className={`px-2.5 py-1 rounded-lg transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  selectedTag === tag
                    ? 'bg-neutral-900 text-white font-semibold'
                    : 'bg-neutral-100 hover:bg-neutral-200 text-neutral-600'
                }`}
              >
                #{tag}
              </button>
            ))}
          </div>

          {/* Controls */}
          <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2 sm:gap-3 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-neutral-100">
            {/* In-Stock Toggle */}
            <label className="flex items-center gap-1.5 sm:gap-2 cursor-pointer select-none text-neutral-700 font-medium">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
                className="w-4 h-4 rounded text-neutral-900 border-neutral-300 focus:ring-neutral-900 cursor-pointer"
              />
              <span>In Stock</span>
            </label>

            {/* Page Size Selector */}
            <div className="flex items-center gap-1 bg-neutral-100 px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-xl border border-neutral-200">
              <span className="text-neutral-400">Show:</span>
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="bg-transparent text-xs font-semibold text-neutral-900 focus:outline-none cursor-pointer"
              >
                <option value="24">24</option>
                <option value="48">48</option>
                <option value="96">96</option>
              </select>
            </div>

            {/* Sort Selector */}
            <div className="flex items-center gap-1 bg-neutral-100 px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-xl border border-neutral-200">
              <ArrowUpDown className="w-3.5 h-3.5 text-neutral-500 shrink-0" />
              <select
                value={sortBy}
                onChange={(e: any) => setSortBy(e.target.value)}
                className="bg-transparent text-xs font-semibold text-neutral-900 focus:outline-none cursor-pointer"
              >
                <option value="featured">Featured First</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="rating">Highest Rated</option>
              </select>
            </div>

            {/* Advanced Filters Toggle */}
            <button
              onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border transition-colors cursor-pointer ${
                showAdvancedFilters ? 'bg-neutral-900 text-white border-neutral-900' : 'bg-white text-neutral-600 border-neutral-200 hover:bg-neutral-50'
              }`}
            >
              <Filter className="w-3.5 h-3.5 shrink-0" />
              <span className="font-semibold">Filters</span>
            </button>
          </div>
        </div>
        
        {/* Advanced Filters Panel */}
        {showAdvancedFilters && (
          <div className="p-4 bg-white rounded-2xl border border-neutral-200 grid grid-cols-1 md:grid-cols-2 gap-6 animate-fadeIn">
            {/* Price Range Slider */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-neutral-900 uppercase tracking-wider">Max Price</span>
                <span className="text-xs font-semibold text-neutral-600">${maxPrice}</span>
              </div>
              <input
                type="range"
                min="0"
                max="1000"
                step="10"
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-full h-1.5 bg-neutral-200 rounded-lg appearance-none cursor-pointer accent-neutral-900"
              />
              <div className="flex justify-between text-[10px] text-neutral-400 mt-1">
                <span>$0</span>
                <span>$1000+</span>
              </div>
            </div>

            {/* Color Swatches */}
            <div>
              <span className="text-xs font-bold text-neutral-900 uppercase tracking-wider mb-2 block">Colors</span>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => setSelectedColor(null)}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
                    selectedColor === null ? 'bg-neutral-900 text-white border-neutral-900' : 'bg-white text-neutral-600 border-neutral-200 hover:bg-neutral-50'
                  }`}
                >
                  All Colors
                </button>
                {allColors.map(color => (
                  <button
                    key={color}
                    onClick={() => setSelectedColor(color)}
                    className={`flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-[11px] font-semibold border transition-all cursor-pointer ${
                      selectedColor === color ? 'border-neutral-900 bg-neutral-50 shadow-sm' : 'border-neutral-200 hover:border-neutral-300 bg-white'
                    }`}
                    title={color}
                  >
                    <span 
                      className="w-3.5 h-3.5 rounded-full border border-neutral-200 shadow-inner" 
                      style={{ backgroundColor: colorHexMap[color] || '#ccc' }} 
                    />
                    <span className={selectedColor === color ? 'text-neutral-900' : 'text-neutral-600'}>{color}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Product Grid */}
      <div>
        <div className="flex flex-wrap items-center justify-between mb-4 text-xs font-medium text-neutral-500 gap-2">
          <span>
            Showing <strong className="text-neutral-900">{filteredProducts.length > 0 ? startIndex + 1 : 0}–{Math.min(startIndex + pageSize, filteredProducts.length)}</strong> of <strong className="text-neutral-900">{filteredProducts.length}</strong> products
          </span>
          {selectedTag && (
            <span>Filtered by #{selectedTag}</span>
          )}
        </div>

        {paginatedProducts.length > 0 ? (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
              {paginatedProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onSelect={onSelectProduct}
                  onAddToCart={onAddToCart}
                  onToggleWishlist={onToggleWishlist}
                  isWishlisted={wishlistIds.includes(product.id)}
                  onToggleCompare={onToggleCompare}
                  isCompared={compareProductIds.includes(product.id)}
                />
              ))}
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="mt-8 sm:mt-10 flex flex-col sm:flex-row items-center justify-between gap-4 p-4 bg-white rounded-2xl border border-neutral-200 shadow-xs">
                <div className="text-xs text-neutral-500 font-medium text-center sm:text-left">
                  Page <span className="font-bold text-neutral-900">{validCurrentPage}</span> of <span className="font-bold text-neutral-900">{totalPages}</span>
                </div>

                <div className="flex items-center gap-1 sm:gap-1.5 flex-wrap justify-center">
                  <button
                    onClick={() => handlePageChange(1)}
                    disabled={validCurrentPage <= 1}
                    aria-label="First page"
                    className="p-2 rounded-xl border border-neutral-200 text-neutral-700 hover:bg-neutral-100 disabled:opacity-40 disabled:hover:bg-white transition-all cursor-pointer disabled:cursor-not-allowed"
                  >
                    <ChevronsLeft className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => handlePageChange(validCurrentPage - 1)}
                    disabled={validCurrentPage <= 1}
                    className="flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-xl border border-neutral-200 text-xs font-semibold text-neutral-700 hover:bg-neutral-100 disabled:opacity-40 disabled:hover:bg-white transition-all cursor-pointer disabled:cursor-not-allowed"
                  >
                    <ChevronLeft className="w-4 h-4" /> <span className="hidden xs:inline">Prev</span>
                  </button>

                  {/* Page numbers */}
                  <div className="flex items-center gap-1 mx-0.5 sm:mx-1">
                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                      let pageNum: number;
                      if (totalPages <= 5) {
                        pageNum = i + 1;
                      } else if (validCurrentPage <= 3) {
                        pageNum = i + 1;
                      } else if (validCurrentPage >= totalPages - 2) {
                        pageNum = totalPages - 4 + i;
                      } else {
                        pageNum = validCurrentPage - 2 + i;
                      }

                      return (
                        <button
                          key={pageNum}
                          onClick={() => handlePageChange(pageNum)}
                          className={`w-7 h-7 sm:w-8 sm:h-8 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                            validCurrentPage === pageNum
                              ? 'bg-neutral-900 text-white shadow-xs'
                              : 'text-neutral-600 hover:bg-neutral-100 border border-transparent hover:border-neutral-200'
                          }`}
                        >
                          {pageNum}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    onClick={() => handlePageChange(validCurrentPage + 1)}
                    disabled={validCurrentPage >= totalPages}
                    className="flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-xl border border-neutral-200 text-xs font-semibold text-neutral-700 hover:bg-neutral-100 disabled:opacity-40 disabled:hover:bg-white transition-all cursor-pointer disabled:cursor-not-allowed"
                  >
                    <span className="hidden xs:inline">Next</span> <ChevronRight className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => handlePageChange(totalPages)}
                    disabled={validCurrentPage >= totalPages}
                    aria-label="Last page"
                    className="p-2 rounded-xl border border-neutral-200 text-neutral-700 hover:bg-neutral-100 disabled:opacity-40 disabled:hover:bg-white transition-all cursor-pointer disabled:cursor-not-allowed"
                  >
                    <ChevronsRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="p-12 text-center bg-white rounded-3xl border border-neutral-200 space-y-3">
            <Info className="w-8 h-8 text-neutral-400 mx-auto" />
            <h3 className="font-semibold text-neutral-900 text-sm">No products found</h3>
            <p className="text-xs text-neutral-500">Try adjusting your category or tag filters.</p>
            <button
              onClick={() => {
                setSelectedCategory('All');
                setSelectedTag(null);
                setInStockOnly(false);
              }}
              className="px-4 py-2 bg-neutral-900 text-white rounded-xl text-xs font-medium cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

