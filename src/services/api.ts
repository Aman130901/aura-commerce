import { Product, Order, Coupon, AuditLog, NotificationItem, UserProfile, SoftDeleteImpactReport, ShippingAddress, CartItem, RateLimitTelemetryReport } from '../types';

async function parseErrorText(res: Response, defaultMessage: string): Promise<string> {
  const text = await res.text();
  if (!text) return defaultMessage;
  try {
    const json = JSON.parse(text);
    return json.error || json.message || text;
  } catch {
    return text;
  }
}

export const api = {
  // Products
  async getProducts(params?: {
    includeDeleted?: boolean;
    category?: string;
    search?: string;
    tag?: string;
    inStockOnly?: boolean;
    sort?: string;
  }): Promise<{ data: Product[]; meta: { total: number; totalActive: number; totalSoftDeleted: number; lowStockCount: number } }> {
    const query = new URLSearchParams();
    if (params?.includeDeleted) query.append('includeDeleted', 'true');
    if (params?.category) query.append('category', params.category);
    if (params?.search) query.append('search', params.search);
    if (params?.tag) query.append('tag', params.tag);
    if (params?.inStockOnly) query.append('inStockOnly', 'true');
    if (params?.sort) query.append('sort', params.sort);

    const res = await fetch(`/api/products?${query.toString()}`);
    if (!res.ok) throw new Error(await parseErrorText(res, 'Failed to fetch products'));
    return res.json();
  },

  async getProduct(id: string): Promise<{ data: Product }> {
    const res = await fetch(`/api/products/${id}`);
    if (!res.ok) throw new Error(await parseErrorText(res, 'Failed to fetch product'));
    return res.json();
  },

  async createProduct(product: Partial<Product>): Promise<{ data: Product }> {
    const res = await fetch('/api/products', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(product)
    });
    if (!res.ok) {
      throw new Error(await parseErrorText(res, 'Failed to create product'));
    }
    return res.json();
  },

  async updateProduct(id: string, product: Partial<Product>): Promise<{ data: Product }> {
    const res = await fetch(`/api/products/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(product)
    });
    if (!res.ok) throw new Error(await parseErrorText(res, 'Failed to update product'));
    return res.json();
  },

  // Soft-delete impact assessment
  async getSoftDeleteImpact(id: string): Promise<{ data: SoftDeleteImpactReport }> {
    const res = await fetch(`/api/products/${id}/soft-delete-impact`);
    if (!res.ok) throw new Error(await parseErrorText(res, 'Failed to check soft-delete impact'));
    return res.json();
  },

  async softDeleteProduct(id: string, reason: string, actorEmail?: string): Promise<{ data: Product; message: string }> {
    const res = await fetch(`/api/products/${id}/soft-delete`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reason, actorEmail })
    });
    if (!res.ok) throw new Error(await parseErrorText(res, 'Failed to soft-delete product'));
    return res.json();
  },

  async restoreProduct(id: string, actorEmail?: string): Promise<{ data: Product; message: string }> {
    const res = await fetch(`/api/products/${id}/restore`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ actorEmail })
    });
    if (!res.ok) throw new Error(await parseErrorText(res, 'Failed to restore product'));
    return res.json();
  },

  async hardDeleteProduct(id: string): Promise<{ message: string }> {
    const res = await fetch(`/api/products/${id}/hard-delete`, {
      method: 'DELETE'
    });
    if (!res.ok) {
      throw new Error(await parseErrorText(res, 'Failed to hard delete product'));
    }
    return res.json();
  },

  async restockProduct(id: string, addedStock: number, variantId?: string): Promise<{ data: Product }> {
    const res = await fetch(`/api/products/${id}/restock`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ addedStock, variantId })
    });
    if (!res.ok) throw new Error(await parseErrorText(res, 'Failed to restock product'));
    return res.json();
  },

  async bulkUploadCsv(csvContent: string): Promise<{ message: string; importedCount: number; errors: string[] }> {
    const res = await fetch('/api/products/bulk-upload', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ csvContent })
    });
    if (!res.ok) {
      throw new Error(await parseErrorText(res, 'Bulk upload failed'));
    }
    return res.json();
  },

  // Orders
  async getOrders(params?: { userId?: string; status?: string }): Promise<{ data: Order[] }> {
    const query = new URLSearchParams();
    if (params?.userId) query.append('userId', params.userId);
    if (params?.status) query.append('status', params.status);

    const res = await fetch(`/api/orders?${query.toString()}`);
    if (!res.ok) throw new Error(await parseErrorText(res, 'Failed to fetch orders'));
    return res.json();
  },

  async createOrder(orderPayload: any): Promise<{ data: Order }> {
    const res = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(orderPayload)
    });
    if (!res.ok) {
      throw new Error(await parseErrorText(res, 'Failed to place order'));
    }
    return res.json();
  },

  async cancelOrder(orderId: string, reason: string): Promise<{ data: Order; message: string }> {
    const res = await fetch(`/api/orders/${orderId}/cancel`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reason })
    });
    if (!res.ok) {
      throw new Error(await parseErrorText(res, 'Failed to cancel order'));
    }
    return res.json();
  },

  async requestReturn(orderId: string, reason: string, comment: string): Promise<{ data: Order; message: string }> {
    const res = await fetch(`/api/orders/${orderId}/request-return`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reason, comment })
    });
    if (!res.ok) {
      throw new Error(await parseErrorText(res, 'Failed to submit return request'));
    }
    return res.json();
  },

  async updateOrderStatus(orderId: string, status: string, trackingNumber?: string, carrier?: string): Promise<{ data: Order }> {
    const res = await fetch(`/api/orders/${orderId}/status`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, trackingNumber, carrier })
    });
    if (!res.ok) throw new Error(await parseErrorText(res, 'Failed to update order status'));
    return res.json();
  },

  // Coupons
  async getCoupons(): Promise<{ data: Coupon[] }> {
    const res = await fetch('/api/coupons');
    if (!res.ok) throw new Error(await parseErrorText(res, 'Failed to fetch coupons'));
    return res.json();
  },

  async validateCoupon(code: string, cartSubtotal: number): Promise<{ data: { coupon: Coupon; discountAmount: number } }> {
    const res = await fetch('/api/coupons/validate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code, cartSubtotal })
    });
    if (!res.ok) {
      throw new Error(await parseErrorText(res, 'Coupon validation failed'));
    }
    return res.json();
  },

  async createCoupon(coupon: Partial<Coupon>): Promise<{ data: Coupon }> {
    const res = await fetch('/api/coupons', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(coupon)
    });
    if (!res.ok) throw new Error(await parseErrorText(res, 'Failed to create coupon'));
    return res.json();
  },

  // Audit Logs
  async getAuditLogs(): Promise<{ data: AuditLog[] }> {
    const res = await fetch('/api/audit-logs');
    if (!res.ok) throw new Error(await parseErrorText(res, 'Failed to fetch audit logs'));
    return res.json();
  },

  // Notifications
  async getNotifications(): Promise<{ data: NotificationItem[] }> {
    const res = await fetch('/api/notifications');
    if (!res.ok) throw new Error(await parseErrorText(res, 'Failed to fetch notifications'));
    return res.json();
  },

  async markNotificationRead(id: string): Promise<void> {
    await fetch(`/api/notifications/${id}/read`, { method: 'POST' });
  },

  async sendAbandonedCartReminder(itemsCount: number, cartTotal: number): Promise<any> {
    const res = await fetch('/api/notifications/abandoned-cart', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ itemsCount, cartTotal })
    });
    if (!res.ok) {
      throw new Error(await parseErrorText(res, 'Failed to send cart reminder'));
    }
    return res.json();
  },

  // User Profile & Addresses
  async getUserProfile(): Promise<{ data: UserProfile }> {
    const res = await fetch('/api/user/profile');
    if (!res.ok) throw new Error(await parseErrorText(res, 'Failed to fetch profile'));
    return res.json();
  },

  async saveAddress(address: Partial<ShippingAddress>): Promise<{ data: ShippingAddress; allAddresses: ShippingAddress[] }> {
    const res = await fetch('/api/user/addresses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(address)
    });
    if (!res.ok) throw new Error(await parseErrorText(res, 'Failed to save address'));
    return res.json();
  },

  async deleteAddress(id: string): Promise<{ data: ShippingAddress[] }> {
    const res = await fetch(`/api/user/addresses/${id}`, { method: 'DELETE' });
    if (!res.ok) throw new Error(await parseErrorText(res, 'Failed to delete address'));
    return res.json();
  },

  // CI status
  async getCiStatus(): Promise<any> {
    const res = await fetch('/api/devops/ci-status');
    if (!res.ok) throw new Error(await parseErrorText(res, 'Failed to fetch CI status'));
    return res.json();
  },

  // Rate Limiting & Abuse Defense Telemetry
  async getRateLimits(): Promise<RateLimitTelemetryReport> {
    const res = await fetch('/api/devops/rate-limits');
    if (!res.ok) throw new Error(await parseErrorText(res, 'Failed to fetch rate limiting status'));
    return res.json();
  },

  async testRateLimitProbe(): Promise<{ success: boolean; message: string; testPolicy: string; probeCount: number; maxAllowed: number; windowSeconds: number }> {
    const res = await fetch('/api/devops/test-rate-limit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    });
    if (!res.ok) {
      throw new Error(await parseErrorText(res, 'Rate limit reached on test probe'));
    }
    return res.json();
  },

  async getStylingRecommendation(prompt: string): Promise<{ stylingAdvice: string; stylingTheme: string; recommendedProductIds: string[]; isLiveAI: boolean }> {
    const res = await fetch('/api/stylist/recommend', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt })
    });
    if (!res.ok) {
      throw new Error(await parseErrorText(res, 'Failed to fetch styling recommendations'));
    }
    return res.json();
  },

  async getSentimentAnalysis(): Promise<{
    success: boolean;
    sentimentScore: number;
    keyPleasures: string[];
    areasOfImprovement: string[];
    executiveSummary: string;
    totalAnalyzed: number;
    modelUsed?: string;
    isOffline: boolean;
  }> {
    const res = await fetch('/api/admin/sentiment-analysis', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    });
    if (!res.ok) {
      throw new Error(await parseErrorText(res, 'Failed to perform sentiment analysis'));
    }
    return res.json();
  }
};
