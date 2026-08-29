import { useEffect } from 'react';
import { Product, SEOConfig } from '../types';
import { updateMetaTags, generateProductSEO, resetToDefaultSEO, DEFAULT_STORE_SEO } from '../utils/seo';

/**
 * Hook to dynamically manage document head metadata, Open Graph, and Twitter tags
 */
export function useSEO(config: SEOConfig | null, fallback?: SEOConfig) {
  useEffect(() => {
    if (config) {
      updateMetaTags(config);
    } else if (fallback) {
      updateMetaTags(fallback);
    } else {
      resetToDefaultSEO();
    }

    return () => {
      // Restore on unmount
      if (fallback) {
        updateMetaTags(fallback);
      } else {
        resetToDefaultSEO();
      }
    };
  }, [
    config?.title,
    config?.description,
    config?.ogImage,
    config?.ogUrl,
    config?.productPrice,
    config?.productAvailability
  ]);
}

/**
 * Dedicated hook for Product pages and detail modals
 */
export function useProductSEO(product: Product | null, options?: { autoRestore?: boolean; storeName?: string }) {
  useEffect(() => {
    if (!product) {
      if (options?.autoRestore !== false) {
        resetToDefaultSEO();
      }
      return;
    }

    const seoConfig = generateProductSEO(product, {
      storeName: options?.storeName
    });

    updateMetaTags(seoConfig);

    return () => {
      if (options?.autoRestore !== false) {
        resetToDefaultSEO();
      }
    };
  }, [product?.id, product?.name, product?.basePrice, product?.discountPrice, product?.totalStock]);
}

/**
 * Hook for general app pages (Catalog, Orders, Admin, Search)
 */
export function usePageSEO(title: string, description?: string, keywords?: string[]) {
  useEffect(() => {
    updateMetaTags({
      title: `${title} | Aura Commerce`,
      description: description || DEFAULT_STORE_SEO.description,
      keywords: keywords || DEFAULT_STORE_SEO.keywords,
      ogTitle: `${title} | Aura Commerce`,
      ogDescription: description || DEFAULT_STORE_SEO.ogDescription,
      ogType: 'website'
    });

    return () => {
      resetToDefaultSEO();
    };
  }, [title, description]);
}
