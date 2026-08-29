import { Product, SEOConfig } from '../types';

export const DEFAULT_STORE_SEO: SEOConfig = {
  title: 'Aura Commerce Platform | Curated Modern E-Commerce',
  description: 'Discover premium lifestyle essentials, apparel, electronics, and accessories with same-day dispatch and guaranteed quality at Aura Commerce.',
  keywords: ['e-commerce', 'online store', 'shopping', 'lifestyle', 'electronics', 'apparel', 'aura commerce'],
  canonicalUrl: typeof window !== 'undefined' ? window.location.origin : 'https://aura-commerce.com',
  ogTitle: 'Aura Commerce Platform | Curated Modern E-Commerce',
  ogDescription: 'Discover premium lifestyle essentials, apparel, electronics, and accessories with same-day dispatch and guaranteed quality at Aura Commerce.',
  ogImage: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1200&h=630&fit=crop&q=80',
  ogImageAlt: 'Aura Commerce Storefront Showcase',
  ogUrl: typeof window !== 'undefined' ? window.location.origin : 'https://aura-commerce.com',
  ogType: 'website',
  ogSiteName: 'Aura Commerce',
  twitterCard: 'summary_large_image',
  twitterTitle: 'Aura Commerce Platform | Curated Modern E-Commerce',
  twitterDescription: 'Discover premium lifestyle essentials, apparel, electronics, and accessories with same-day dispatch and guaranteed quality at Aura Commerce.',
  twitterImage: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1200&h=630&fit=crop&q=80'
};

/**
 * Safely find or create a meta tag in document head
 */
function setOrCreateMeta(attrName: 'name' | 'property', attrValue: string, content: string | undefined): void {
  if (typeof document === 'undefined') return;

  const selector = `meta[${attrName}="${attrValue}"]`;
  let element = document.head.querySelector(selector) as HTMLMetaElement | null;

  if (content !== undefined && content !== null && content !== '') {
    if (!element) {
      element = document.createElement('meta');
      element.setAttribute(attrName, attrValue);
      document.head.appendChild(element);
    }
    element.setAttribute('content', content);
  } else if (element) {
    // If content is explicitly empty or undefined, remove the obsolete meta element
    element.remove();
  }
}

/**
 * Safely set or create canonical link in document head
 */
function setOrCreateCanonical(url: string | undefined): void {
  if (typeof document === 'undefined') return;

  let element = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;

  if (url) {
    if (!element) {
      element = document.createElement('link');
      element.setAttribute('rel', 'canonical');
      document.head.appendChild(element);
    }
    element.setAttribute('href', url);
  } else if (element) {
    element.remove();
  }
}

/**
 * Injects or updates the JSON-LD Schema.org script tag for Google Rich Results
 */
function updateJsonLdSchema(config: SEOConfig): void {
  if (typeof document === 'undefined') return;

  const scriptId = 'aura-jsonld-schema';
  let script = document.getElementById(scriptId) as HTMLScriptElement | null;

  let schemaData: Record<string, any>;

  if (config.ogType === 'product' && config.productPrice !== undefined) {
    schemaData = {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: config.ogTitle || config.title,
      description: config.ogDescription || config.description,
      image: config.ogImage ? [config.ogImage] : undefined,
      sku: config.productSku || 'SKU-GENERIC',
      brand: {
        '@type': 'Brand',
        name: config.productBrand || 'Aura Signature'
      },
      category: config.productCategory,
      offers: {
        '@type': 'Offer',
        url: config.canonicalUrl || config.ogUrl,
        priceCurrency: config.productCurrency || 'USD',
        price: config.productPrice.toFixed(2),
        priceValidUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        itemCondition: 'https://schema.org/NewCondition',
        availability: config.productAvailability === 'out of stock'
          ? 'https://schema.org/OutOfStock'
          : 'https://schema.org/InStock',
        seller: {
          '@type': 'Organization',
          name: config.ogSiteName || 'Aura Commerce'
        }
      },
      aggregateRating: config.productRating ? {
        '@type': 'AggregateRating',
        ratingValue: config.productRating.toString(),
        reviewCount: (config.productReviewCount || 24).toString(),
        bestRating: '5',
        worstRating: '1'
      } : undefined
    };
  } else {
    schemaData = {
      '@context': 'https://schema.org',
      '@type': 'OnlineStore',
      name: config.ogSiteName || 'Aura Commerce',
      url: config.canonicalUrl || (typeof window !== 'undefined' ? window.location.origin : 'https://aura-commerce.com'),
      description: config.description,
      potentialAction: {
        '@type': 'SearchAction',
        target: `${typeof window !== 'undefined' ? window.location.origin : ''}/?search={search_term_string}`,
        'query-input': 'required name=search_term_string'
      }
    };
  }

  if (!script) {
    script = document.createElement('script');
    script.id = scriptId;
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }

  script.textContent = JSON.stringify(schemaData, null, 2);
}

/**
 * Main function to dynamically update document title, meta description, Open Graph, Twitter Cards, and JSON-LD schema
 */
export function updateMetaTags(config: SEOConfig): void {
  if (typeof document === 'undefined') return;

  const fullConfig: SEOConfig = {
    ...DEFAULT_STORE_SEO,
    ...config
  };

  // 1. Update Document Title
  if (fullConfig.title) {
    document.title = fullConfig.title;
  }

  // 2. Standard Meta Tags
  setOrCreateMeta('name', 'description', fullConfig.description);
  if (fullConfig.keywords && fullConfig.keywords.length > 0) {
    setOrCreateMeta('name', 'keywords', fullConfig.keywords.join(', '));
  }

  // 3. Canonical Link
  setOrCreateCanonical(fullConfig.canonicalUrl || fullConfig.ogUrl);

  // 4. Open Graph Tags (Facebook, LinkedIn, Pinterest, iMessage, WhatsApp)
  setOrCreateMeta('property', 'og:title', fullConfig.ogTitle || fullConfig.title);
  setOrCreateMeta('property', 'og:description', fullConfig.ogDescription || fullConfig.description);
  setOrCreateMeta('property', 'og:image', fullConfig.ogImage);
  setOrCreateMeta('property', 'og:image:alt', fullConfig.ogImageAlt || fullConfig.title);
  setOrCreateMeta('property', 'og:url', fullConfig.ogUrl || fullConfig.canonicalUrl);
  setOrCreateMeta('property', 'og:type', fullConfig.ogType || 'website');
  setOrCreateMeta('property', 'og:site_name', fullConfig.ogSiteName || 'Aura Commerce');

  // Product-specific Open Graph tags
  if (fullConfig.ogType === 'product') {
    if (fullConfig.productPrice !== undefined) {
      setOrCreateMeta('property', 'product:price:amount', fullConfig.productPrice.toFixed(2));
      setOrCreateMeta('property', 'product:price:currency', fullConfig.productCurrency || 'USD');
    }
    if (fullConfig.productAvailability) {
      setOrCreateMeta('property', 'product:availability', fullConfig.productAvailability);
    }
    if (fullConfig.productBrand) {
      setOrCreateMeta('property', 'product:brand', fullConfig.productBrand);
    }
    if (fullConfig.productCategory) {
      setOrCreateMeta('property', 'product:category', fullConfig.productCategory);
    }
    if (fullConfig.productSku) {
      setOrCreateMeta('property', 'product:retailer_item_id', fullConfig.productSku);
    }
  } else {
    // Remove product-specific tags when viewing non-product pages
    setOrCreateMeta('property', 'product:price:amount', undefined);
    setOrCreateMeta('property', 'product:price:currency', undefined);
    setOrCreateMeta('property', 'product:availability', undefined);
    setOrCreateMeta('property', 'product:brand', undefined);
    setOrCreateMeta('property', 'product:category', undefined);
    setOrCreateMeta('property', 'product:retailer_item_id', undefined);
  }

  // 5. Twitter Card Tags (X, Slack, Discord)
  setOrCreateMeta('name', 'twitter:card', fullConfig.twitterCard || 'summary_large_image');
  setOrCreateMeta('name', 'twitter:title', fullConfig.twitterTitle || fullConfig.ogTitle || fullConfig.title);
  setOrCreateMeta('name', 'twitter:description', fullConfig.twitterDescription || fullConfig.ogDescription || fullConfig.description);
  setOrCreateMeta('name', 'twitter:image', fullConfig.twitterImage || fullConfig.ogImage);

  // 6. JSON-LD Structured Data
  updateJsonLdSchema(fullConfig);
}

/**
 * Helper to generate complete SEOConfig for a Product model
 */
export function generateProductSEO(
  product: Product,
  options?: {
    storeName?: string;
    originUrl?: string;
  }
): SEOConfig {
  const storeName = options?.storeName || 'Aura Commerce';
  const origin = options?.originUrl || (typeof window !== 'undefined' ? window.location.origin : 'https://aura-commerce.com');
  const productUrl = `${origin}/#product-${product.id}`;

  const effectivePrice = product.discountPrice !== undefined ? product.discountPrice : product.basePrice;
  const isOutOfStock = product.totalStock <= 0;
  const primaryImage = product.images[0] || 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1200&h=630&fit=crop&q=80';

  // Build high-converting, keyword-rich description
  const featuresSummary = product.tags && product.tags.length > 0
    ? ` Tags: ${product.tags.slice(0, 3).join(', ')}.`
    : '';

  const discountText = product.discountPrice
    ? ` Save ${(product.basePrice - product.discountPrice).toFixed(0)}$ off original $${product.basePrice.toFixed(2)}.`
    : '';

  const formattedDescription = `${product.description} Available for $${effectivePrice.toFixed(2)} in ${product.category}.${discountText}${featuresSummary} Rated ${product.rating}/5 stars by ${product.reviewCount} customers. Fast shipping & easy returns.`;

  const pageTitle = `${product.name} | $${effectivePrice.toFixed(2)} | ${storeName}`;

  return {
    title: pageTitle,
    description: formattedDescription.slice(0, 160), // standard SEO meta length
    keywords: [
      product.name.toLowerCase(),
      product.category.toLowerCase(),
      ...(product.tags || []),
      'buy online',
      'free shipping',
      'aura commerce',
      ...product.variants.map(v => v.name.toLowerCase())
    ],
    canonicalUrl: productUrl,
    ogTitle: `${product.name} - $${effectivePrice.toFixed(2)} at ${storeName}`,
    ogDescription: formattedDescription.slice(0, 200),
    ogImage: primaryImage,
    ogImageAlt: `${product.name} product photo`,
    ogUrl: productUrl,
    ogType: 'product',
    ogSiteName: storeName,
    twitterCard: 'summary_large_image',
    twitterTitle: `${product.name} ($${effectivePrice.toFixed(2)}) | ${storeName}`,
    twitterDescription: product.tagline ? `${product.tagline} — ${formattedDescription.slice(0, 150)}` : formattedDescription.slice(0, 150),
    twitterImage: primaryImage,
    productPrice: effectivePrice,
    productCurrency: 'USD',
    productAvailability: isOutOfStock ? 'out of stock' : 'in stock',
    productCategory: product.category,
    productBrand: 'Aura Premium Essentials',
    productSku: product.variants[0]?.sku || `SKU-${product.id}`,
    productRating: product.rating,
    productReviewCount: product.reviewCount
  };
}

/**
 * Resets document metadata back to the default storefront baseline
 */
export function resetToDefaultSEO(): void {
  updateMetaTags(DEFAULT_STORE_SEO);
}
