import React, { useState } from 'react';
import { Product, SEOConfig } from '../types';
import { generateProductSEO, updateMetaTags, DEFAULT_STORE_SEO } from '../utils/seo';
import { useSEO, useProductSEO } from '../hooks/useSEO';
import { 
  Share2, 
  Check, 
  Copy, 
  ExternalLink, 
  Globe, 
  Eye, 
  Code, 
  Sparkles, 
  Tag, 
  DollarSign, 
  Star,
  CheckCircle2,
  X
} from 'lucide-react';

interface SEOHeadProps {
  product?: Product | null;
  config?: SEOConfig;
  showPreviewTrigger?: boolean;
}

/**
 * SEOHead Component
 * Dynamically updates document.title, meta description, and Open Graph tags.
 */
export const SEOHead: React.FC<SEOHeadProps> = ({
  product,
  config,
  showPreviewTrigger = false
}) => {
  // If product is provided, use specialized product SEO
  if (product) {
    useProductSEO(product);
  } else if (config) {
    useSEO(config);
  }

  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  if (!showPreviewTrigger || !product) {
    return null;
  }

  return (
    <>
      <button
        onClick={() => setIsPreviewOpen(true)}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-neutral-700 bg-neutral-100 hover:bg-neutral-200 rounded-xl transition-all cursor-pointer shadow-xs active:scale-95"
        title="Preview Social OpenGraph Cards & SEO Meta Tags"
      >
        <Share2 className="w-3.5 h-3.5 text-blue-600" />
        <span>Social & SEO Preview</span>
      </button>

      {isPreviewOpen && (
        <SocialSharePreviewModal
          product={product}
          onClose={() => setIsPreviewOpen(false)}
        />
      )}
    </>
  );
};

interface SocialSharePreviewModalProps {
  product: Product;
  onClose: () => void;
}

export const SocialSharePreviewModal: React.FC<SocialSharePreviewModalProps> = ({
  product,
  onClose
}) => {
  const [activeTab, setActiveTab] = useState<'google' | 'facebook' | 'twitter' | 'whatsapp' | 'raw_tags'>('google');
  const [copied, setCopied] = useState(false);
  const [copiedTags, setCopiedTags] = useState(false);

  const seo = generateProductSEO(product);
  const productUrl = typeof window !== 'undefined' ? `${window.location.origin}/#product-${product.id}` : `https://aura-commerce.com/#product-${product.id}`;
  const effectivePrice = product.discountPrice || product.basePrice;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(productUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const rawMetaTagsHtml = `<!-- Document Head SEO & Open Graph Tags -->
<title>${seo.title}</title>
<meta name="description" content="${seo.description}">
<link rel="canonical" href="${seo.canonicalUrl}">

<!-- Open Graph (Facebook, WhatsApp, iMessage, LinkedIn) -->
<meta property="og:type" content="product">
<meta property="og:site_name" content="${seo.ogSiteName}">
<meta property="og:title" content="${seo.ogTitle}">
<meta property="og:description" content="${seo.ogDescription}">
<meta property="og:image" content="${seo.ogImage}">
<meta property="og:url" content="${seo.ogUrl}">
<meta property="product:price:amount" content="${seo.productPrice?.toFixed(2)}">
<meta property="product:price:currency" content="${seo.productCurrency}">
<meta property="product:availability" content="${seo.productAvailability}">
<meta property="product:category" content="${seo.productCategory}">

<!-- Twitter / X Card -->
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${seo.twitterTitle}">
<meta name="twitter:description" content="${seo.twitterDescription}">
<meta name="twitter:image" content="${seo.twitterImage}">

<!-- JSON-LD Schema.org Structured Data -->
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "Product",
  "name": "${product.name}",
  "image": ["${seo.ogImage}"],
  "description": "${seo.description}",
  "sku": "${seo.productSku}",
  "offers": {
    "@type": "Offer",
    "price": "${seo.productPrice?.toFixed(2)}",
    "priceCurrency": "USD",
    "availability": "https://schema.org/${seo.productAvailability === 'in stock' ? 'InStock' : 'OutOfStock'}"
  }
}
</script>`;

  const handleCopyTags = () => {
    navigator.clipboard.writeText(rawMetaTagsHtml);
    setCopiedTags(true);
    setTimeout(() => setCopiedTags(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-60 flex items-center justify-center p-3 sm:p-6 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl overflow-hidden border border-neutral-200 my-auto flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-100 bg-neutral-50/80">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-blue-100 text-blue-700 rounded-xl">
              <Globe className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-base text-neutral-900">SEO & Social Sharing Preview</h3>
              <p className="text-xs text-neutral-500">Live dynamic Open Graph and search engine snippet simulation</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-neutral-400 hover:text-neutral-900 rounded-full hover:bg-neutral-200/50 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-neutral-200 px-6 bg-neutral-50/50 overflow-x-auto scrollbar-none gap-2 pt-2">
          {[
            { id: 'google', label: 'Google Snippet', icon: Globe },
            { id: 'facebook', label: 'Facebook / OG', icon: Share2 },
            { id: 'twitter', label: 'X / Twitter Card', icon: Sparkles },
            { id: 'whatsapp', label: 'WhatsApp / Chat', icon: Eye },
            { id: 'raw_tags', label: 'Live Meta Tags', icon: Code }
          ].map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold border-b-2 transition-all whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'border-neutral-900 text-neutral-900 bg-white rounded-t-xl shadow-xs'
                    : 'border-transparent text-neutral-500 hover:text-neutral-900'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-5">
          {/* Active Product Meta Summary */}
          <div className="p-3.5 bg-blue-50/60 rounded-2xl border border-blue-100 flex items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-3">
              <img
                src={product.images[0]}
                alt={product.name}
                className="w-12 h-12 rounded-xl object-cover border border-neutral-200 shrink-0"
              />
              <div>
                <div className="font-bold text-neutral-900 text-sm line-clamp-1">{product.name}</div>
                <div className="text-neutral-500 flex items-center gap-2 mt-0.5">
                  <span className="font-semibold text-blue-700">${effectivePrice.toFixed(2)}</span>
                  <span>•</span>
                  <span>{product.category}</span>
                  <span>•</span>
                  <span className="text-emerald-700 font-medium">
                    {product.totalStock > 0 ? 'In Stock' : 'Out of Stock'}
                  </span>
                </div>
              </div>
            </div>

            <button
              onClick={handleCopyLink}
              className="flex items-center gap-1.5 px-3 py-2 bg-white hover:bg-neutral-100 text-neutral-800 rounded-xl font-semibold border border-neutral-200 shadow-xs transition-all shrink-0 active:scale-95"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Link Copied!' : 'Copy Link'}</span>
            </button>
          </div>

          {/* Tab 1: Google Search SERP Snippet Preview */}
          {activeTab === 'google' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs text-neutral-500">
                <span>Google Desktop / Mobile Search Result Snippet</span>
                <span className="text-emerald-700 font-medium flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Rich Snippets Enabled
                </span>
              </div>

              <div className="p-4 bg-white rounded-2xl border border-neutral-200 shadow-sm space-y-1.5 font-sans">
                <div className="flex items-center gap-2 text-xs text-neutral-600">
                  <div className="w-4 h-4 rounded-full bg-neutral-900 text-white text-[9px] flex items-center justify-center font-bold">
                    A
                  </div>
                  <span className="font-medium text-neutral-800">Aura Commerce</span>
                  <span className="text-neutral-400">›</span>
                  <span className="text-neutral-500">{product.category}</span>
                  <span className="text-neutral-400">›</span>
                  <span className="text-neutral-400 truncate">{product.name.toLowerCase().replace(/\s+/g, '-')}</span>
                </div>

                <h4 className="text-blue-800 hover:underline text-lg font-medium cursor-pointer line-clamp-1 leading-snug">
                  {seo.title}
                </h4>

                <div className="flex items-center gap-2 text-xs text-neutral-700 py-0.5">
                  <div className="flex items-center text-amber-500">
                    <Star className="w-3.5 h-3.5 fill-amber-500" />
                    <span className="ml-1 font-bold text-neutral-800">Rating: {product.rating}</span>
                  </div>
                  <span className="text-neutral-300">•</span>
                  <span>{product.reviewCount} reviews</span>
                  <span className="text-neutral-300">•</span>
                  <span className="font-semibold text-neutral-900">${effectivePrice.toFixed(2)}</span>
                  <span className="text-neutral-300">•</span>
                  <span className="text-emerald-700">{product.totalStock > 0 ? 'In stock' : 'Out of stock'}</span>
                </div>

                <p className="text-xs text-neutral-600 line-clamp-2 leading-relaxed">
                  {seo.description}
                </p>
              </div>
            </div>
          )}

          {/* Tab 2: Facebook / Open Graph Card Preview */}
          {activeTab === 'facebook' && (
            <div className="space-y-3">
              <div className="text-xs text-neutral-500">
                Facebook / LinkedIn Open Graph Card Preview (1200 × 630 px display ratio)
              </div>

              <div className="rounded-2xl border border-neutral-200 overflow-hidden bg-neutral-50 shadow-sm max-w-lg mx-auto">
                <div className="aspect-16/9 bg-neutral-200 relative overflow-hidden">
                  <img
                    src={seo.ogImage}
                    alt={seo.ogTitle}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-3 right-3 bg-black/70 backdrop-blur-sm text-white text-xs font-bold px-2.5 py-1 rounded-lg">
                    ${effectivePrice.toFixed(2)} USD
                  </div>
                </div>
                <div className="p-3.5 bg-white border-t border-neutral-200 space-y-1">
                  <div className="text-[10px] uppercase font-semibold text-neutral-400 tracking-wider">
                    {seo.ogSiteName?.toUpperCase()}
                  </div>
                  <h4 className="font-bold text-sm text-neutral-900 line-clamp-1">
                    {seo.ogTitle}
                  </h4>
                  <p className="text-xs text-neutral-500 line-clamp-2 leading-relaxed">
                    {seo.ogDescription}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Tab 3: Twitter / X Summary Large Image Card Preview */}
          {activeTab === 'twitter' && (
            <div className="space-y-3">
              <div className="text-xs text-neutral-500">
                Twitter / X Summary Large Image Card Preview
              </div>

              <div className="rounded-2xl border border-neutral-200 overflow-hidden bg-neutral-50 shadow-sm max-w-lg mx-auto">
                <div className="aspect-16/9 bg-neutral-200 relative overflow-hidden">
                  <img
                    src={seo.twitterImage}
                    alt={seo.twitterTitle}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute bottom-2.5 left-2.5 bg-black/80 backdrop-blur-md text-white text-[11px] font-semibold px-2.5 py-0.5 rounded-md">
                    aura-commerce.com
                  </div>
                </div>
                <div className="p-3.5 bg-white border-t border-neutral-200 space-y-1">
                  <h4 className="font-bold text-sm text-neutral-900 line-clamp-1">
                    {seo.twitterTitle}
                  </h4>
                  <p className="text-xs text-neutral-500 line-clamp-2 leading-relaxed">
                    {seo.twitterDescription}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Tab 4: WhatsApp / iMessage Chat Preview */}
          {activeTab === 'whatsapp' && (
            <div className="space-y-3">
              <div className="text-xs text-neutral-500">
                WhatsApp & Messaging Link Card Preview
              </div>

              <div className="p-4 bg-[#efeae2] rounded-2xl flex justify-center">
                <div className="bg-white p-2.5 rounded-2xl shadow-sm border border-neutral-200 max-w-sm w-full space-y-2">
                  <div className="aspect-16/9 rounded-xl overflow-hidden bg-neutral-100">
                    <img src={seo.ogImage} alt={seo.ogTitle} className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <h5 className="font-bold text-xs text-neutral-900 line-clamp-1">{seo.ogTitle}</h5>
                    <p className="text-[11px] text-neutral-500 line-clamp-2 mt-0.5">{seo.ogDescription}</p>
                    <span className="text-[10px] text-neutral-400 block mt-1">aura-commerce.com</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Tab 5: Raw Meta HTML & JSON-LD */}
          {activeTab === 'raw_tags' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs text-neutral-500">
                <span>Injected HTML Document Head Tags & Structured Schema</span>
                <button
                  onClick={handleCopyTags}
                  className="flex items-center gap-1 text-blue-600 hover:text-blue-700 font-semibold cursor-pointer"
                >
                  {copiedTags ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedTags ? 'Copied HTML!' : 'Copy Code'}
                </button>
              </div>

              <div className="bg-neutral-900 text-neutral-100 p-4 rounded-2xl text-xs font-mono overflow-x-auto max-h-60 leading-relaxed border border-neutral-800">
                <pre>{rawMetaTagsHtml}</pre>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-neutral-100 bg-neutral-50/80">
          <div className="text-xs text-neutral-500">
            Open Graph tags automatically adapt on variant or stock change.
          </div>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-neutral-900 hover:bg-neutral-800 text-white rounded-xl text-xs font-semibold transition-all cursor-pointer"
          >
            Close Preview
          </button>
        </div>
      </div>
    </div>
  );
};
