export type ProductCategory = 'Electronics' | 'Apparel' | 'Footwear' | 'Home & Living' | 'Accessories';

export interface ProductVariant {
  id: string;
  name: string; // e.g. "Size M / Obsidian Black"
  size?: string; // "S", "M", "L", "XL", "One Size"
  color?: string; // "Black", "Navy", "Olive", "Sand", "White"
  colorHex?: string;
  sku: string;
  stock: number;
  priceModifier?: number; // delta to base price
  image?: string;
}

export interface ProductReview {
  id: string;
  userId: string;
  userName: string;
  rating: number; // 1-5
  comment: string;
  createdAt: string;
  verifiedPurchase: boolean;
}

export interface Product {
  id: string;
  name: string;
  tagline: string;
  description: string;
  category: ProductCategory;
  basePrice: number;
  discountPrice?: number;
  isFlashSale?: boolean;
  flashSaleEndsAt?: string;
  images: string[];
  variants: ProductVariant[];
  totalStock: number;
  lowStockThreshold: number;
  rating: number;
  reviewCount: number;
  reviews: ProductReview[];
  tags: string[];
  featured?: boolean;
  
  // Soft Delete fields
  isDeleted: boolean;
  deletedAt?: string | null;
  deletedBy?: string | null;
  deleteReason?: string | null;
  
  createdAt: string;
  updatedAt: string;
}

export interface CartItem {
  productId: string;
  variantId: string;
  quantity: number;
  product: Product;
  selectedVariant: ProductVariant;
  unitPrice: number;
}

export type OrderStatus = 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'return_requested' | 'refunded';

export interface OrderItem {
  productId: string;
  variantId: string;
  productName: string;
  variantName: string;
  image: string;
  price: number;
  quantity: number;
  total: number;
  // Snapshot data to guarantee order integrity even if product changes or is soft-deleted
  productSku: string;
}

export interface ShippingAddress {
  id: string;
  userId?: string;
  title: string; // e.g., "Home", "Work"
  fullName: string;
  phone: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
}

export interface Order {
  id: string;
  userId?: string; // empty if guest
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  isGuest: boolean;
  items: OrderItem[];
  subtotal: number;
  discountAmount: number;
  couponCode?: string;
  loyaltyPointsUsed?: number;
  loyaltyPointsDiscount?: number;
  loyaltyPointsEarned: number;
  shippingFee: number;
  taxAmount: number;
  total: number;
  isGift?: boolean;
  giftMessage?: string;
  status: OrderStatus;
  shippingAddress: ShippingAddress;
  paymentMethod: 'card' | 'upi' | 'cod' | 'paypal';
  paymentStatus: 'paid' | 'pending' | 'refunded';
  trackingNumber?: string;
  carrier?: string;
  cancellationReason?: string;
  cancelledAt?: string;
  returnReason?: string;
  returnRequestedAt?: string;
  refundedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Coupon {
  id: string;
  code: string;
  description: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number; // e.g., 20 for 20% or 15 for $15
  minOrderValue: number;
  maxDiscount?: number;
  expiresAt: string;
  isActive: boolean;
  usageCount: number;
  usageLimit?: number;
}

export interface AuditLog {
  id: string;
  action: 'PRODUCT_CREATED' | 'PRODUCT_UPDATED' | 'PRODUCT_SOFT_DELETED' | 'PRODUCT_RESTORED' | 'PRODUCT_PRICE_CHANGED' | 'STOCK_RESTOCKED' | 'ORDER_STATUS_UPDATED' | 'ORDER_CANCELLED' | 'REFUND_PROCESSED' | 'COUPON_CREATED' | 'BULK_IMPORT';
  entityType: 'PRODUCT' | 'ORDER' | 'COUPON' | 'INVENTORY' | 'SYSTEM';
  entityId: string;
  entityName: string;
  actorEmail: string;
  details: string;
  previousState?: any;
  newState?: any;
  timestamp: string;
}

export interface SoftDeleteImpactReport {
  productId: string;
  productName: string;
  productSku: string;
  totalOrdersReferencing: number;
  activeOrdersPending: number;
  deliveredOrders: number;
  totalRevenueGenerated: number;
  affectedOrderIds: string[];
  hasOrphanRiskIfHardDeleted: boolean;
  recommendation: string;
  canHardDelete: boolean;
}

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  role: 'customer' | 'admin';
  loyaltyPoints: number;
  referralCode: string;
  referredCount: number;
  savedAddresses: ShippingAddress[];
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: 'order' | 'sale' | 'abandoned_cart' | 'stock' | 'system';
  linkTarget?: string;
  read: boolean;
  createdAt: string;
}

export interface RateLimitPolicyInfo {
  name: string;
  description: string;
  windowMs: number;
  windowSeconds: number;
  maxRequests: number;
  remaining: number;
  currentCount: number;
  resetEpoch: number;
  resetIso: string;
}

export interface RateLimitTelemetryReport {
  status: string;
  ip: string;
  totalEvaluatedRequests: number;
  totalBlockedRequests: number;
  activeClientBuckets: number;
  policies: Record<string, RateLimitPolicyInfo>;
  serverUptimeSeconds: number;
  lastGarbageCollectionIso: string;
}

export interface SEOConfig {
  title?: string;
  description?: string;
  keywords?: string[];
  canonicalUrl?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  ogImageAlt?: string;
  ogUrl?: string;
  ogType?: 'website' | 'product' | 'article';
  ogSiteName?: string;
  twitterCard?: 'summary' | 'summary_large_image' | 'app' | 'player';
  twitterTitle?: string;
  twitterDescription?: string;
  twitterImage?: string;
  // E-commerce product specific
  productPrice?: number;
  productCurrency?: string;
  productAvailability?: 'in stock' | 'out of stock' | 'preorder';
  productCategory?: string;
  productBrand?: string;
  productSku?: string;
  productRating?: number;
  productReviewCount?: number;
}

