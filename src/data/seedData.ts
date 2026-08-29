import { Product, Coupon, Order, AuditLog, ShippingAddress, UserProfile, NotificationItem } from '../types';
import { PRODUCTS_1200 } from './generate1200Products';

export const INITIAL_PRODUCTS: Product[] = PRODUCTS_1200;

export const INITIAL_COUPONS: Coupon[] = [
  {
    id: 'coup-1',
    code: 'WELCOME20',
    description: '20% off your entire first order',
    discountType: 'percentage',
    discountValue: 20,
    minOrderValue: 50,
    maxDiscount: 60,
    expiresAt: '2026-12-31T23:59:59Z',
    isActive: true,
    usageCount: 142,
    usageLimit: 500
  },
  {
    id: 'coup-2',
    code: 'FLASH50',
    description: '$50 off orders over $200',
    discountType: 'fixed',
    discountValue: 50,
    minOrderValue: 200,
    expiresAt: '2026-09-30T23:59:59Z',
    isActive: true,
    usageCount: 48,
    usageLimit: 100
  },
  {
    id: 'coup-3',
    code: 'AURA10',
    description: '10% off storewide',
    discountType: 'percentage',
    discountValue: 10,
    minOrderValue: 25,
    expiresAt: '2026-11-30T23:59:59Z',
    isActive: true,
    usageCount: 89
  }
];

export const INITIAL_ADDRESSES: ShippingAddress[] = [
  {
    id: 'addr-1',
    userId: 'usr-default',
    title: 'Home (Primary)',
    fullName: 'Alex Morgan',
    phone: '+1 (555) 234-8901',
    addressLine1: '742 Evergreen Terrace, Suite 4B',
    city: 'San Francisco',
    state: 'California',
    postalCode: '94107',
    country: 'United States',
    isDefault: true
  },
  {
    id: 'addr-2',
    userId: 'usr-default',
    title: 'Studio / Office',
    fullName: 'Alex Morgan',
    phone: '+1 (555) 876-5432',
    addressLine1: '100 Innovation Way, Floor 8',
    city: 'San Francisco',
    state: 'California',
    postalCode: '94105',
    country: 'United States',
    isDefault: false
  }
];

export const INITIAL_ORDERS: Order[] = [
  {
    id: 'ORD-89412',
    userId: 'usr-default',
    customerName: 'Alex Morgan',
    customerEmail: 'alex.morgan@designco.io',
    customerPhone: '+1 (555) 234-8901',
    isGuest: false,
    items: [
      {
        productId: 'prod-1',
        variantId: 'v1-1',
        productName: 'Aura Minimalist Mechanical Keyboard',
        variantName: 'Charcoal Grey / Brown Tactile',
        image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=400&q=80',
        price: 129,
        quantity: 1,
        total: 129,
        productSku: 'KB-75-GRY-TAC'
      },
      {
        productId: 'prod-5',
        variantId: 'v5-1',
        productName: 'Minimalist Ceramic Pour-Over & Thermal Carafe',
        variantName: 'Stone Matte White',
        image: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=400&q=80',
        price: 52,
        quantity: 1,
        total: 52,
        productSku: 'CF-PO-WHT'
      }
    ],
    subtotal: 181,
    discountAmount: 20,
    couponCode: 'WELCOME20',
    loyaltyPointsEarned: 161,
    shippingFee: 0,
    taxAmount: 14.49,
    total: 175.49,
    status: 'delivered',
    shippingAddress: INITIAL_ADDRESSES[0],
    paymentMethod: 'card',
    paymentStatus: 'paid',
    trackingNumber: 'TRK-982173491US',
    carrier: 'FedEx Express',
    createdAt: '2026-08-20T14:22:00Z',
    updatedAt: '2026-08-23T16:00:00Z'
  },
  {
    id: 'ORD-92044',
    userId: 'usr-default',
    customerName: 'Alex Morgan',
    customerEmail: 'alex.morgan@designco.io',
    customerPhone: '+1 (555) 234-8901',
    isGuest: false,
    items: [
      {
        productId: 'prod-2',
        variantId: 'v2-1',
        productName: 'Merino Wool Structured Overshirt',
        variantName: 'Navy / S',
        image: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=400&q=80',
        price: 165,
        quantity: 1,
        total: 165,
        productSku: 'AP-WSH-NVY-S'
      }
    ],
    subtotal: 165,
    discountAmount: 0,
    loyaltyPointsEarned: 165,
    shippingFee: 12,
    taxAmount: 14.85,
    total: 191.85,
    status: 'processing', // Eligible for customer-initiated cancellation!
    shippingAddress: INITIAL_ADDRESSES[0],
    paymentMethod: 'upi',
    paymentStatus: 'paid',
    trackingNumber: 'PENDING_DISPATCH',
    carrier: 'DHL Express',
    createdAt: new Date(Date.now() - 1000 * 60 * 45).toISOString(), // 45 mins ago
    updatedAt: new Date(Date.now() - 1000 * 60 * 45).toISOString()
  },
  {
    id: 'ORD-77192',
    userId: 'usr-guest-sample',
    customerName: 'Claire Dupont',
    customerEmail: 'claire.dupont@paris.fr',
    isGuest: true,
    items: [
      {
        productId: 'prod-legacy-9', // referencing soft-deleted product!
        variantId: 'v9-1',
        productName: 'Heritage Canvas Tote (Archived Edition)',
        variantName: 'Olive Drab',
        image: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=400&q=80',
        price: 55,
        quantity: 2,
        total: 110,
        productSku: 'BG-TOT-OLV'
      }
    ],
    subtotal: 110,
    discountAmount: 11,
    couponCode: 'AURA10',
    loyaltyPointsEarned: 99,
    shippingFee: 15,
    taxAmount: 9.9,
    total: 123.9,
    status: 'delivered',
    shippingAddress: {
      id: 'addr-guest-1',
      title: 'Paris Apartment',
      fullName: 'Claire Dupont',
      phone: '+33 6 12 34 56 78',
      addressLine1: '14 Rue de Rivoli',
      city: 'Paris',
      state: 'Île-de-France',
      postalCode: '75001',
      country: 'France',
      isDefault: true
    },
    paymentMethod: 'card',
    paymentStatus: 'paid',
    trackingNumber: 'LA-POSTE-FR88192',
    carrier: 'Colissimo International',
    createdAt: '2026-08-10T09:12:00Z',
    updatedAt: '2026-08-14T11:00:00Z'
  }
];

export const INITIAL_AUDIT_LOGS: AuditLog[] = [
  {
    id: 'aud-1',
    action: 'PRODUCT_SOFT_DELETED',
    entityType: 'PRODUCT',
    entityId: 'prod-legacy-9',
    entityName: 'Heritage Canvas Tote (Archived Edition)',
    actorEmail: 'admin@aura.io',
    details: 'Soft-deleted product to prevent breaking 14 historical orders (including ORD-77192). Preserved foreign key integrity.',
    previousState: { isDeleted: false },
    newState: { isDeleted: true, deletedAt: '2026-08-15T09:00:00Z' },
    timestamp: '2026-08-15T09:00:00Z'
  },
  {
    id: 'aud-2',
    action: 'PRODUCT_PRICE_CHANGED',
    entityType: 'PRODUCT',
    entityId: 'prod-1',
    entityName: 'Aura Minimalist Mechanical Keyboard',
    actorEmail: 'merchandising@aura.io',
    details: 'Applied flash sale discount: Base $149 -> Sale $129 (13.4% off).',
    previousState: { basePrice: 149, discountPrice: undefined },
    newState: { basePrice: 149, discountPrice: 129, isFlashSale: true },
    timestamp: '2026-08-28T08:00:00Z'
  },
  {
    id: 'aud-3',
    action: 'STOCK_RESTOCKED',
    entityType: 'INVENTORY',
    entityId: 'prod-3',
    entityName: 'Acoustic Studio Active Noise Cancelling Headphones (v3-1)',
    actorEmail: 'warehouse@aura.io',
    details: 'Received batch shipment #WH-402: Restocked +10 units of Matte Obsidian variant.',
    previousState: { stock: 5 },
    newState: { stock: 15 },
    timestamp: '2026-08-27T14:30:00Z'
  },
  {
    id: 'aud-4',
    action: 'COUPON_CREATED',
    entityType: 'COUPON',
    entityId: 'coup-2',
    entityName: 'FLASH50',
    actorEmail: 'marketing@aura.io',
    details: 'Created promotional discount coupon: $50 off orders over $200.',
    previousState: null,
    newState: { code: 'FLASH50', discountValue: 50, minOrderValue: 200 },
    timestamp: '2026-08-26T10:00:00Z'
  }
];

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-1',
    title: 'Order Processing #ORD-92044',
    message: 'Your Merino Wool Structured Overshirt is being packed by our fulfillment center.',
    type: 'order',
    linkTarget: 'orders',
    read: false,
    createdAt: new Date(Date.now() - 1000 * 60 * 30).toISOString()
  },
  {
    id: 'notif-2',
    title: '⚡ Flash Sale Live: 18 Hours Remaining',
    message: 'Limited inventory flash deals on Mechanical Keyboards and Planar ANC Headphones.',
    type: 'sale',
    linkTarget: 'catalog',
    read: false,
    createdAt: new Date(Date.now() - 1000 * 60 * 120).toISOString()
  },
  {
    id: 'notif-3',
    title: '300 Loyalty Points Available',
    message: 'You have earned 326 total loyalty points! Redeem up to $15 off your next checkout.',
    type: 'system',
    linkTarget: 'cart',
    read: true,
    createdAt: '2026-08-24T10:00:00Z'
  }
];

export const DEFAULT_USER: UserProfile = {
  id: 'usr-default',
  email: 'alex.morgan@designco.io',
  name: 'Alex Morgan',
  role: 'customer',
  loyaltyPoints: 326,
  referralCode: 'ALEX-AURA-77',
  referredCount: 3,
  savedAddresses: INITIAL_ADDRESSES
};
