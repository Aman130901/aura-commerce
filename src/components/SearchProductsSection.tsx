import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Product, ProductCategory, ProductVariant } from '../types';
import { ProductCard } from './ProductCard';
import {
  Search,
  SlidersHorizontal,
  X,
  Sparkles,
  ArrowUpDown,
  Check,
  Star,
  Zap,
  Tag,
  DollarSign,
  PackageCheck,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  RotateCcw,
  Flame
} from 'lucide-react';

interface Props {
  products: Product[];
  initialQuery?: string;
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

const POPULAR_TAGS = [
  'Mechanical',
  'Wireless',
  'Merino Wool',
  'Cashmere',
  'Audiophile',
  'Noise Cancelling',
  'Carbon Plate',
  'Titanium',
  'Japanese',
  'Damascus',
  'Leather',
  'Coffee',
  'Workspace',
  'EDC'
];

export const SearchProductsSection: React.FC<Props> = ({
  products,
  initialQuery = '',
  onSelectProduct,
  onAddToCart,
  onToggleWishlist,
  wishlistIds,
  onToggleCompare,
  compareProductIds = []
}) => {
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState<'All' | ProductCategory>('All');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [minPrice, setMinPrice] = useState<number>(0);
  const [maxPrice, setMaxPrice] = useState<number>(1000);
  const [minRating, setMinRating] = useState<number>(0);
  const [inStockOnly, setInStockOnly] = useState<boolean>(false);
  const [flashSaleOnly, setFlashSaleOnly] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<'relevance' | 'price_asc' | 'price_desc' | 'rating' | 'reviews'>('relevance');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(24);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState<boolean>(false);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const resultsTopRef = useRef<HTMLDivElement>(null);

  // Sync initial query if passed
  useEffect(() => {
    if (initialQuery) {
      setSearchQuery(initialQuery);
    }
  }, [initialQuery]);

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedCategory, selectedTag, minPrice, maxPrice, minRating, inStockOnly, flashSaleOnly, sortBy]);

  // Active public products (exclude soft-deleted)
  const activeProducts = useMemo(() => {
    return products.filter((p) => !p.isDeleted);
  }, [products]);

  // Filter products based on search parameters
  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return activeProducts.filter((product) => {
      // Search term matching (Name, Tagline, Description, Tags, Category, SKUs)
      if (query) {
        const matchesName = product.name.toLowerCase().includes(query);
        const matchesTagline = product.tagline.toLowerCase().includes(query);
        const matchesDescription = product.description.toLowerCase().includes(query);
        const matchesCategory = product.category.toLowerCase().includes(query);
        const matchesTags = product.tags.some((t) => t.toLowerCase().includes(query));
        const matchesSKU = product.variants.some((v) => v.sku.toLowerCase().includes(query));

        if (!matchesName && !matchesTagline && !matchesDescription && !matchesCategory && !matchesTags && !matchesSKU) {
          return false;
        }
      }

      // Category filter
      if (selectedCategory !== 'All' && product.category !== selectedCategory) {
        return false;
      }

      // Tag filter
      if (selectedTag && !product.tags.includes(selectedTag)) {
        return false;
      }

      // Price filter
      const effectivePrice = product.discountPrice || product.basePrice;
      if (effectivePrice < minPrice || effectivePrice > maxPrice) {
        return false;
      }

      // Rating filter
      if (minRating > 0 && product.rating < minRating) {
        return false;
      }

      // In stock filter
      if (inStockOnly && product.totalStock <= 0) {
        return false;
      }

      // Flash sale filter
      if (flashSaleOnly && !product.isFlashSale) {
        return false;
      }

      return true;
    }).sort((a, b) => {
      const priceA = a.discountPrice || a.basePrice;
      const priceB = b.discountPrice || b.basePrice;

      if (sortBy === 'price_asc') return priceA - priceB;
      if (sortBy === 'price_desc') return priceB - priceA;
      if (sortBy === 'rating') return b.rating - a.rating;
      if (sortBy === 'reviews') return b.reviewCount - a.reviewCount;
      
      // Default: relevance / featured first
      if (searchQuery) {
        const aExact = a.name.toLowerCase().includes(searchQuery.toLowerCase()) ? 1 : 0;
        const bExact = b.name.toLowerCase().includes(searchQuery.toLowerCase()) ? 1 : 0;
        if (bExact !== aExact) return bExact - aExact;
      }
      return (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
    });
  }, [activeProducts, searchQuery, selectedCategory, selectedTag, minPrice, maxPrice, minRating, inStockOnly, flashSaleOnly, sortBy]);

  // Pagination calculation
  const totalPages = Math.ceil(filteredProducts.length / pageSize) || 1;
  const validCurrentPage = Math.min(currentPage, totalPages);
  const startIndex = (validCurrentPage - 1) * pageSize;
  const paginatedProducts = filteredProducts.slice(startIndex, startIndex + pageSize);

  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage);
    if (resultsTopRef.current) {
      resultsTopRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSelectedTag(null);
    setMinPrice(0);
    setMaxPrice(1000);
    setMinRating(0);
    setInStockOnly(false);
    setFlashSaleOnly(false);
    setSortBy('relevance');
    setCurrentPage(1);
  };

  const hasActiveFilters = 
    searchQuery !== '' ||
    selectedCategory !== 'All' ||
    selectedTag !== null ||
    minPrice > 0 ||
    maxPrice < 1000 ||
    minRating > 0 ||
    inStockOnly ||
    flashSaleOnly;

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Search Header Banner */}
      <div className="bg-white rounded-3xl border border-neutral-200 p-4 sm:p-6 md:p-8 shadow-xs">
        <div className="max-w-3xl space-y-3 sm:space-y-4">
          <div className="inline-flex items-center gap-1.5 sm:gap-2 px-3 py-1 rounded-full bg-neutral-100 text-neutral-800 text-[11px] sm:text-xs font-semibold max-w-full truncate">
            <Search className="w-3.5 h-3.5 text-neutral-600 shrink-0" />
            <span className="truncate">UNIVERSAL CATALOG SEARCH • {activeProducts.length.toLocaleString()} PRODUCTS</span>
          </div>

          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-neutral-900 tracking-tight">
            Find & Search Products
          </h2>

          <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
            Search our comprehensive archive of precision keyboards, Italian merino garments, planar acoustics, titanium watches, and artisanal home goods. Filter by specifications, price, rating, and availability.
          </p>

          {/* Primary Search Input Bar */}
          <div className="relative pt-1 sm:pt-2">
            <div className="relative flex items-center">
              <Search className="absolute left-3.5 sm:left-4 w-4 sm:w-5 h-4 sm:h-5 text-neutral-400 pointer-events-none" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by name, category, material, tag, or SKU..."
                className="w-full pl-10 sm:pl-12 pr-10 sm:pr-12 py-2.5 sm:py-3.5 bg-neutral-50 border border-neutral-300 hover:border-neutral-400 focus:border-neutral-900 focus:bg-white rounded-2xl text-xs sm:text-sm font-medium text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-4 focus:ring-neutral-900/5 transition-all shadow-inner"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 sm:right-4 p-1 text-neutral-400 hover:text-neutral-700 rounded-full hover:bg-neutral-200 transition-colors"
                  title="Clear search"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Quick Keyword Suggestion Chips */}
          <div className="flex flex-wrap items-center gap-1.5 pt-1 text-xs">
            <span className="text-neutral-400 text-[11px] font-medium mr-1 shrink-0">Popular:</span>
            {POPULAR_TAGS.slice(0, 8).map((tag) => (
              <button
                key={tag}
                onClick={() => {
                  if (selectedTag === tag) {
                    setSelectedTag(null);
                  } else {
                    setSelectedTag(tag);
                  }
                }}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                  selectedTag === tag
                    ? 'bg-neutral-900 text-white'
                    : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                }`}
              >
                #{tag}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Filter and Control Toolbar */}
      <div className="bg-white rounded-2xl border border-neutral-200 p-3 sm:p-4 shadow-xs space-y-3 sm:space-y-4" ref={resultsTopRef}>
        {/* Category Selector Bar - horizontal scrolling on all viewports */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 -mx-1 px-1 sm:mx-0 sm:px-0 scrollbar-none">
          {CATEGORIES.map((cat) => {
            const count = cat === 'All' ? activeProducts.length : activeProducts.filter(p => p.category === cat).length;
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => {
                  setSelectedCategory(cat);
                  setSelectedTag(null);
                }}
                className={`px-3 sm:px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 sm:gap-2 shrink-0 cursor-pointer ${
                  isSelected
                    ? 'bg-neutral-900 text-white shadow-xs'
                    : 'bg-neutral-50 text-neutral-600 hover:bg-neutral-100 border border-neutral-200'
                }`}
              >
                <span>{cat}</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                  isSelected ? 'bg-neutral-700 text-neutral-200' : 'bg-neutral-200/70 text-neutral-500'
                }`}>
                  {count.toLocaleString()}
                </span>
              </button>
            );
          })}
        </div>

        {/* Secondary Filter & Sort Row */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 sm:gap-3 pt-2 border-t border-neutral-100">
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            {/* Toggle Advanced Filters Button */}
            <button
              onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                showAdvancedFilters || hasActiveFilters
                  ? 'bg-neutral-900 text-white border-neutral-900 shadow-xs'
                  : 'bg-neutral-50 text-neutral-700 border-neutral-200 hover:bg-neutral-100'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Filters</span>
              {hasActiveFilters && (
                <span className="w-2 h-2 rounded-full bg-amber-400" />
              )}
            </button>

            {/* In Stock Quick Toggle */}
            <button
              onClick={() => setInStockOnly(!inStockOnly)}
              className={`flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                inStockOnly
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                  : 'bg-neutral-50 text-neutral-600 border-neutral-200 hover:bg-neutral-100'
              }`}
            >
              <PackageCheck className="w-3.5 h-3.5" />
              <span className="hidden xs:inline">In Stock Only</span>
              <span className="xs:hidden">In Stock</span>
            </button>

            {/* Flash Sale Quick Toggle */}
            <button
              onClick={() => setFlashSaleOnly(!flashSaleOnly)}
              className={`flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                flashSaleOnly
                  ? 'bg-amber-50 text-amber-900 border-amber-300 font-bold'
                  : 'bg-neutral-50 text-neutral-600 border-neutral-200 hover:bg-neutral-100'
              }`}
            >
              <Flame className="w-3.5 h-3.5 text-amber-500" />
              <span className="hidden xs:inline">Flash Deals Only</span>
              <span className="xs:hidden">Flash Deals</span>
            </button>

            {/* Reset All Filters */}
            {hasActiveFilters && (
              <button
                onClick={handleResetFilters}
                className="flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-medium text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset</span>
              </button>
            )}
          </div>

          {/* Right Side: Page Size & Sort Dropdowns */}
          <div className="flex items-center justify-between sm:justify-end gap-2 pt-2 sm:pt-0 border-t sm:border-t-0 border-neutral-100">
            {/* Page Size */}
            <div className="flex items-center gap-1 bg-neutral-50 px-2 sm:px-2.5 py-1.5 rounded-xl border border-neutral-200 text-xs">
              <span className="text-neutral-400">Show:</span>
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="bg-transparent font-semibold text-neutral-900 focus:outline-none cursor-pointer"
              >
                <option value="24">24</option>
                <option value="48">48</option>
                <option value="96">96</option>
              </select>
            </div>

            {/* Sort Selector */}
            <div className="flex items-center gap-1 bg-neutral-50 px-2 sm:px-2.5 py-1.5 rounded-xl border border-neutral-200 text-xs">
              <ArrowUpDown className="w-3.5 h-3.5 text-neutral-500 shrink-0" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="bg-transparent font-semibold text-neutral-900 focus:outline-none cursor-pointer text-xs"
              >
                <option value="relevance">Most Relevant</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="rating">Highest Rated</option>
                <option value="reviews">Most Reviewed</option>
              </select>
            </div>
          </div>
        </div>

        {/* Expandable Advanced Filter Drawer */}
        {showAdvancedFilters && (
          <div className="pt-4 mt-2 border-t border-neutral-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 bg-neutral-50/50 p-4 rounded-2xl">
            {/* Price Range Filter */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-neutral-800 flex items-center justify-between">
                <span>Price Range</span>
                <span className="text-neutral-500 font-mono font-medium">${minPrice} – ${maxPrice === 1000 ? '1,000+' : maxPrice}</span>
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="range"
                  min="0"
                  max="1000"
                  step="20"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  className="w-full accent-neutral-900 cursor-pointer"
                />
              </div>
              <div className="flex items-center gap-1.5 flex-wrap pt-1">
                <button
                  onClick={() => { setMinPrice(0); setMaxPrice(50); }}
                  className="px-2 py-1 rounded bg-white border border-neutral-200 text-[11px] font-medium text-neutral-700 hover:bg-neutral-100 cursor-pointer"
                >
                  &lt; $50
                </button>
                <button
                  onClick={() => { setMinPrice(50); setMaxPrice(150); }}
                  className="px-2 py-1 rounded bg-white border border-neutral-200 text-[11px] font-medium text-neutral-700 hover:bg-neutral-100 cursor-pointer"
                >
                  $50–$150
                </button>
                <button
                  onClick={() => { setMinPrice(150); setMaxPrice(300); }}
                  className="px-2 py-1 rounded bg-white border border-neutral-200 text-[11px] font-medium text-neutral-700 hover:bg-neutral-100 cursor-pointer"
                >
                  $150–$300
                </button>
                <button
                  onClick={() => { setMinPrice(300); setMaxPrice(1000); }}
                  className="px-2 py-1 rounded bg-white border border-neutral-200 text-[11px] font-medium text-neutral-700 hover:bg-neutral-100 cursor-pointer"
                >
                  $300+
                </button>
              </div>
            </div>

            {/* Minimum Rating Filter */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-neutral-800">Minimum Rating</label>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { label: 'All', value: 0 },
                  { label: '4.5+ ★', value: 4.5 },
                  { label: '4.8+ ★', value: 4.8 },
                  { label: '4.9+ ★', value: 4.9 }
                ].map((item) => (
                  <button
                    key={item.value}
                    onClick={() => setMinRating(item.value)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                      minRating === item.value
                        ? 'bg-neutral-900 text-white border-neutral-900'
                        : 'bg-white text-neutral-700 border-neutral-200 hover:bg-neutral-100'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Popular Tags */}
            <div className="space-y-2 sm:col-span-2 lg:col-span-1">
              <label className="text-xs font-bold text-neutral-800">Filter by Tag</label>
              <div className="flex flex-wrap gap-1 max-h-24 overflow-y-auto pr-1">
                {POPULAR_TAGS.map((tag) => (
                  <button
                    key={tag}
                    onClick={() => setSelectedTag(selectedTag === tag ? null : tag)}
                    className={`px-2 py-0.5 rounded text-[11px] font-medium transition-colors cursor-pointer ${
                      selectedTag === tag
                        ? 'bg-neutral-900 text-white'
                        : 'bg-white text-neutral-600 border border-neutral-200 hover:bg-neutral-100'
                    }`}
                  >
                    #{tag}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Active Filter Badges Bar */}
        {hasActiveFilters && (
          <div className="flex flex-wrap items-center gap-1.5 pt-2 text-xs">
            <span className="text-neutral-400 text-[11px]">Active Filters:</span>
            {searchQuery && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-neutral-100 text-neutral-800 text-xs font-medium border border-neutral-200">
                Query: "{searchQuery}"
                <button onClick={() => setSearchQuery('')} className="hover:text-rose-600">
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            {selectedCategory !== 'All' && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-neutral-100 text-neutral-800 text-xs font-medium border border-neutral-200">
                Category: {selectedCategory}
                <button onClick={() => setSelectedCategory('All')} className="hover:text-rose-600">
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            {selectedTag && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-neutral-100 text-neutral-800 text-xs font-medium border border-neutral-200">
                #{selectedTag}
                <button onClick={() => setSelectedTag(null)} className="hover:text-rose-600">
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            {(minPrice > 0 || maxPrice < 1000) && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-neutral-100 text-neutral-800 text-xs font-medium border border-neutral-200">
                ${minPrice}–${maxPrice}
                <button onClick={() => { setMinPrice(0); setMaxPrice(1000); }} className="hover:text-rose-600">
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            {minRating > 0 && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-neutral-100 text-neutral-800 text-xs font-medium border border-neutral-200">
                {minRating}+ Stars
                <button onClick={() => setMinRating(0)} className="hover:text-rose-600">
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            {inStockOnly && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 text-xs font-medium border border-emerald-200">
                In Stock
                <button onClick={() => setInStockOnly(false)} className="hover:text-rose-600">
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
            {flashSaleOnly && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 text-xs font-medium border border-amber-200">
                Flash Deals
                <button onClick={() => setFlashSaleOnly(false)} className="hover:text-rose-600">
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
          </div>
        )}
      </div>

      {/* Results Header Count */}
      <div className="flex flex-wrap items-center justify-between text-xs font-medium text-neutral-500 px-1 gap-2">
        <span>
          Showing <strong className="text-neutral-900">{filteredProducts.length > 0 ? startIndex + 1 : 0}–{Math.min(startIndex + pageSize, filteredProducts.length)}</strong> of <strong className="text-neutral-900">{filteredProducts.length.toLocaleString()}</strong> matching products
        </span>
        <span>Catalog Total: {activeProducts.length.toLocaleString()} items</span>
      </div>

      {/* Product Results Grid */}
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
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4 p-4 bg-white rounded-2xl border border-neutral-200 shadow-xs">
              <div className="text-xs text-neutral-500 font-medium text-center sm:text-left">
                Page <span className="font-bold text-neutral-900">{validCurrentPage}</span> of <span className="font-bold text-neutral-900">{totalPages.toLocaleString()}</span>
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
          <Search className="w-10 h-10 text-neutral-300 mx-auto" />
          <h3 className="text-base font-bold text-neutral-800">No products found matching your search</h3>
          <p className="text-xs text-neutral-500 max-w-sm mx-auto">
            Try adjusting your search keywords, clearing selected category tags, or widening your price filters.
          </p>
          <button
            onClick={handleResetFilters}
            className="px-4 py-2 bg-neutral-900 text-white rounded-xl text-xs font-semibold hover:bg-neutral-800 transition-colors cursor-pointer"
          >
            Reset All Filters
          </button>
        </div>
      )}
    </div>
  );
};
