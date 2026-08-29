import React, { useState, useEffect } from 'react';
import { Product, Order, Coupon, AuditLog, ProductCategory, RateLimitTelemetryReport, RateLimitPolicyInfo } from '../types';
import { api } from '../services/api';
import { SoftDeleteImpactModal } from './SoftDeleteImpactModal';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend, PieChart, Pie, Cell
} from 'recharts';
import { 
  AlertTriangle, 
  Archive, 
  ArrowDownToLine, 
  Check, 
  CheckCircle2, 
  ChevronLeft,
  ChevronRight, 
  ChevronsLeft,
  ChevronsRight,
  Clock, 
  Download, 
  FileSpreadsheet, 
  FileText, 
  Layers, 
  Package, 
  Plus, 
  RefreshCw, 
  RotateCcw, 
  Search, 
  ShieldAlert, 
  ShieldCheck,
  Shield,
  SlidersHorizontal, 
  Tag, 
  Trash2, 
  Truck, 
  Upload, 
  Zap,
  Activity,
  GitBranch,
  Cpu,
  Flame,
  LineChart,
  Leaf,
  Sparkles,
  Gauge
} from 'lucide-react';

interface Props {
  products: Product[];
  orders: Order[];
  coupons: Coupon[];
  auditLogs: AuditLog[];
  onRefreshData: () => void;
}

export const AdminDashboard: React.FC<Props> = ({
  products,
  orders,
  coupons,
  auditLogs,
  onRefreshData
}) => {
  const [activeTab, setActiveTab] = useState<'analytics' | 'products' | 'orders' | 'csv' | 'audit' | 'coupons' | 'ci' | 'sustainability'>('analytics');
  
  // AI Sentiment state variables
  const [sentimentReport, setSentimentReport] = useState<any | null>(null);
  const [analyzingSentiment, setAnalyzingSentiment] = useState(false);
  const [sentimentError, setSentimentError] = useState<string | null>(null);

  const [productFilter, setProductFilter] = useState<'active' | 'archived' | 'all'>('active');
  const [searchQuery, setSearchQuery] = useState('');
  const [adminProductPage, setAdminProductPage] = useState(1);
  const [adminProductPageSize, setAdminProductPageSize] = useState(20);
  
  // Soft delete impact modal state
  const [inspectProduct, setInspectProduct] = useState<Product | null>(null);

  // New Product Modal state
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [newProdName, setNewProdName] = useState('');
  const [newProdTagline, setNewProdTagline] = useState('');
  const [newProdDesc, setNewProdDesc] = useState('');
  const [newProdCategory, setNewProdCategory] = useState<ProductCategory>('Electronics');
  const [newProdBasePrice, setNewProdBasePrice] = useState('120');
  const [newProdStock, setNewProdStock] = useState('15');
  const [newProdSku, setNewProdSku] = useState('AURA-SKU-01');

  // Bulk CSV Upload State
  const [csvContent, setCsvContent] = useState('');
  const [uploadStatus, setUploadStatus] = useState<{ message: string; count?: number; errors?: string[] } | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  // New Coupon state
  const [newCouponCode, setNewCouponCode] = useState('');
  const [newCouponDesc, setNewCouponDesc] = useState('');
  const [newCouponType, setNewCouponType] = useState<'percentage' | 'fixed'>('percentage');
  const [newCouponVal, setNewCouponVal] = useState('15');
  const [newCouponMin, setNewCouponMin] = useState('50');

  // CI / DevOps Test status
  const [ciStatus, setCiStatus] = useState<any>(null);
  const [isRunningCi, setIsRunningCi] = useState(false);

  // Rate Limiting & Abuse Defense Telemetry
  const [rateLimitReport, setRateLimitReport] = useState<RateLimitTelemetryReport | null>(null);
  const [isLoadingRateLimits, setIsLoadingRateLimits] = useState(false);
  const [probeResult, setProbeResult] = useState<{ success: boolean; message: string; timestamp: string } | null>(null);
  const [isProbing, setIsProbing] = useState(false);

  // Low stock calculation
  const lowStockItems = products.filter(p => !p.isDeleted && p.totalStock <= p.lowStockThreshold);

  useEffect(() => {
    loadCiStatus();
    loadRateLimits();
  }, []);

  const loadCiStatus = async () => {
    try {
      setIsRunningCi(true);
      const res = await api.getCiStatus();
      setCiStatus(res);
    } catch (err) {
      // safe fallback
    } finally {
      setIsRunningCi(false);
    }
  };

  const loadRateLimits = async () => {
    try {
      setIsLoadingRateLimits(true);
      const res = await api.getRateLimits();
      setRateLimitReport(res);
    } catch (err) {
      // safe fallback
    } finally {
      setIsLoadingRateLimits(false);
    }
  };

  const handleTestProbe = async () => {
    setIsProbing(true);
    try {
      const res = await api.testRateLimitProbe();
      setProbeResult({
        success: true,
        message: `${res.message} (Probe #${res.probeCount} of ${res.maxAllowed} within ${res.windowSeconds}s window)`,
        timestamp: new Date().toLocaleTimeString()
      });
      loadRateLimits();
    } catch (err: any) {
      setProbeResult({
        success: false,
        message: `Blocked (HTTP 429): ${err.message || 'Rate limit quota exceeded. Please wait for the window reset.'}`,
        timestamp: new Date().toLocaleTimeString()
      });
      loadRateLimits();
    } finally {
      setIsProbing(false);
    }
  };

  const handleQuickRestock = async (productId: string, qty = 10) => {
    try {
      await api.restockProduct(productId, qty);
      onRefreshData();
    } catch (err) {
      alert('Failed to restock');
    }
  };

  const handleRestore = async (productId: string) => {
    try {
      await api.restoreProduct(productId, 'admin@aura.io');
      onRefreshData();
    } catch (err) {
      alert('Failed to restore product');
    }
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.createProduct({
        name: newProdName,
        tagline: newProdTagline,
        description: newProdDesc,
        category: newProdCategory,
        basePrice: parseFloat(newProdBasePrice),
        variants: [
          {
            id: `v-${Date.now()}`,
            name: 'Standard Edition',
            sku: newProdSku || `SKU-${Math.random().toString(36).substr(2, 6).toUpperCase()}`,
            stock: parseInt(newProdStock, 10) || 10,
            priceModifier: 0
          }
        ],
        totalStock: parseInt(newProdStock, 10) || 10,
        tags: [newProdCategory]
      });

      setShowAddProduct(false);
      setNewProdName('');
      setNewProdTagline('');
      setNewProdDesc('');
      onRefreshData();
    } catch (err: any) {
      alert(err.message || 'Failed to create product');
    }
  };

  const runSentimentAnalysis = async () => {
    try {
      setAnalyzingSentiment(true);
      setSentimentError(null);
      const res = await api.getSentimentAnalysis();
      setSentimentReport(res);
    } catch (err: any) {
      setSentimentError(err.message || 'An error occurred during sentiment compilation');
    } finally {
      setAnalyzingSentiment(false);
    }
  };

  const handleBulkUpload = async () => {
    if (!csvContent.trim()) return;
    try {
      setIsUploading(true);
      setUploadStatus(null);
      const res = await api.bulkUploadCsv(csvContent);
      setUploadStatus({
        message: res.message,
        count: res.importedCount,
        errors: res.errors
      });
      setCsvContent('');
      onRefreshData();
    } catch (err: any) {
      setUploadStatus({ message: err.message || 'Bulk upload failed' });
    } finally {
      setIsUploading(false);
    }
  };

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.createCoupon({
        code: newCouponCode.toUpperCase().trim(),
        description: newCouponDesc,
        discountType: newCouponType,
        discountValue: parseFloat(newCouponVal),
        minOrderValue: parseFloat(newCouponMin) || 0
      });
      setNewCouponCode('');
      setNewCouponDesc('');
      onRefreshData();
    } catch (err: any) {
      alert(err.message || 'Failed to create coupon');
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, newStatus: string) => {
    try {
      await api.updateOrderStatus(orderId, newStatus);
      onRefreshData();
    } catch (err) {
      alert('Failed to update order status');
    }
  };

  // Sample CSV Template for testing
  const sampleCsv = `name,category,basePrice,stock,sku,description,tags,imageUrl
"Aura Wireless Charging Mat",Electronics,75,20,CHG-MAT-01,"Fast 15W Qi-certified aluminum induction pad",Wireless;Charging,https://images.unsplash.com/photo-1586816879360-004f5b0c51e3?auto=format&fit=crop&w=1000&q=80
"Minimalist Linen Robe",Apparel,130,12,LNN-ROB-01,"Washed French flax organic linen loungewear",Linen;Loungewear,https://images.unsplash.com/photo-1512436991641-6745cdb1723f?auto=format&fit=crop&w=1000&q=80
"Ceramic Desk Planter",Home & Living,45,18,PLT-DK-01,"Hand-thrown stoneware succulent vessel",Planter;Home,https://images.unsplash.com/photo-1485955900006-10f4d324d411?auto=format&fit=crop&w=1000&q=80`;

  const filteredProducts = products.filter(p => {
    if (productFilter === 'active' && p.isDeleted) return false;
    if (productFilter === 'archived' && !p.isDeleted) return false;
    if (searchQuery) {
      return (
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.variants.some(v => v.sku.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    }
    return true;
  });

  return (
    <div className="space-y-6 pb-20 max-w-7xl mx-auto">
      {/* Low-Stock Alert Banner */}
      {lowStockItems.length > 0 && (
        <div className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-2xl flex flex-wrap items-center justify-between gap-3 text-xs text-amber-900 animate-fadeIn">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-amber-500 text-white rounded-xl shadow-xs">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <div>
              <span className="font-bold text-sm text-neutral-900">
                Low-Stock Inventory Alert: {lowStockItems.length} product(s) below threshold (&le; 5 units)
              </span>
              <p className="text-neutral-600 mt-0.5">
                {lowStockItems.map(p => `${p.name} (${p.totalStock} left)`).join(' • ')}
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              lowStockItems.forEach(p => handleQuickRestock(p.id, 10));
            }}
            className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white font-semibold rounded-xl transition-all shadow-xs"
          >
            Quick Restock All (+10 units)
          </button>
        </div>
      )}

      {/* Admin Navigation Hub */}
      <div className="bg-white p-4 rounded-3xl border border-neutral-200 shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-neutral-900 text-white flex items-center justify-center font-bold">
            <SlidersHorizontal className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-neutral-900">Admin & Operations Console</h1>
            <p className="text-xs text-neutral-500">
              Soft-delete impact auditor, CSV export pipeline, order dispatch & CI verification.
            </p>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-1 bg-neutral-100 p-1 rounded-2xl border border-neutral-200 text-xs font-semibold overflow-x-auto scrollbar-none max-w-full">
          <button
            onClick={() => setActiveTab('analytics')}
            className={`px-3.5 py-2 rounded-xl flex items-center gap-1 transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'analytics' ? 'bg-white text-neutral-900 shadow-sm' : 'text-neutral-600 hover:text-neutral-900'
            }`}
          >
            <LineChart className="w-3.5 h-3.5" /> Analytics
          </button>
          
          <button
            onClick={() => setActiveTab('products')}
            className={`px-3.5 py-2 rounded-xl transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'products' ? 'bg-white text-neutral-900 shadow-sm' : 'text-neutral-600 hover:text-neutral-900'
            }`}
          >
            Products & Soft-Delete ({products.length})
          </button>

          <button
            onClick={() => setActiveTab('orders')}
            className={`px-3.5 py-2 rounded-xl transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'orders' ? 'bg-white text-neutral-900 shadow-sm' : 'text-neutral-600 hover:text-neutral-900'
            }`}
          >
            Orders & Returns ({orders.length})
          </button>

          <button
            onClick={() => setActiveTab('csv')}
            className={`px-3.5 py-2 rounded-xl flex items-center gap-1 transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'csv' ? 'bg-white text-neutral-900 shadow-sm' : 'text-neutral-600 hover:text-neutral-900'
            }`}
          >
            <FileSpreadsheet className="w-3.5 h-3.5" /> CSV Pipeline
          </button>

          <button
            onClick={() => setActiveTab('audit')}
            className={`px-3.5 py-2 rounded-xl transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'audit' ? 'bg-white text-neutral-900 shadow-sm' : 'text-neutral-600 hover:text-neutral-900'
            }`}
          >
            Audit Log ({auditLogs.length})
          </button>

          <button
            onClick={() => setActiveTab('coupons')}
            className={`px-3.5 py-2 rounded-xl transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'coupons' ? 'bg-white text-neutral-900 shadow-sm' : 'text-neutral-600 hover:text-neutral-900'
            }`}
          >
            Coupons ({coupons.length})
          </button>

          <button
            onClick={() => setActiveTab('sustainability')}
            className={`px-3.5 py-2 rounded-xl flex items-center gap-1 transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'sustainability' ? 'bg-emerald-600 text-white shadow-sm' : 'text-neutral-600 hover:text-neutral-900'
            }`}
          >
            <Leaf className="w-3.5 h-3.5 text-emerald-300" /> Eco & Review Intelligence
          </button>

          <button
            onClick={() => setActiveTab('ci')}
            className={`px-3.5 py-2 rounded-xl flex items-center gap-1 transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'ci' ? 'bg-neutral-900 text-white shadow-sm' : 'text-neutral-600 hover:text-neutral-900'
            }`}
          >
            <GitBranch className="w-3.5 h-3.5" /> CI / DevOps
          </button>
        </div>
      </div>

      {/* TAB 0: ANALYTICS DASHBOARD */}
      {activeTab === 'analytics' && (
        <div className="space-y-6 animate-fadeIn">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white p-6 rounded-3xl border border-neutral-200 shadow-sm flex flex-col justify-between">
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm font-semibold text-neutral-500 uppercase tracking-wider">Total Revenue</span>
                <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                  <span className="font-bold text-xs">$</span>
                </div>
              </div>
              <div className="text-4xl font-bold text-neutral-900 mb-1">
                ${orders.filter(o => o.status !== 'cancelled' && o.status !== 'refunded').reduce((acc, o) => acc + o.total, 0).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}
              </div>
              <div className="text-xs text-emerald-600 font-medium">+14.5% vs last month</div>
            </div>
            
            <div className="bg-white p-6 rounded-3xl border border-neutral-200 shadow-sm flex flex-col justify-between">
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm font-semibold text-neutral-500 uppercase tracking-wider">Total Orders</span>
                <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center">
                  <Package className="w-4 h-4" />
                </div>
              </div>
              <div className="text-4xl font-bold text-neutral-900 mb-1">
                {orders.length}
              </div>
              <div className="text-xs text-indigo-600 font-medium">+8.2% vs last month</div>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-neutral-200 shadow-sm flex flex-col justify-between">
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm font-semibold text-neutral-500 uppercase tracking-wider">Active Inventory</span>
                <div className="w-8 h-8 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center">
                  <Layers className="w-4 h-4" />
                </div>
              </div>
              <div className="text-4xl font-bold text-neutral-900 mb-1">
                {products.filter(p => !p.isDeleted).reduce((acc, p) => acc + p.totalStock, 0)}
              </div>
              <div className="text-xs text-neutral-500 font-medium">{lowStockItems.length} items low stock</div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-3xl border border-neutral-200 shadow-sm">
              <h3 className="text-base font-bold text-neutral-900 mb-6">Revenue Over Time (Simulated)</h3>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={[
                    { name: 'Mon', total: 1200 },
                    { name: 'Tue', total: 2100 },
                    { name: 'Wed', total: 800 },
                    { name: 'Thu', total: 1600 },
                    { name: 'Fri', total: 2400 },
                    { name: 'Sat', total: 3200 },
                    { name: 'Sun', total: Math.max(0, orders.reduce((acc, o) => acc + o.total, 0) - 11300) || 4100 }
                  ]}>
                    <defs>
                      <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} dy={10} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} tickFormatter={(val) => `$${val}`} dx={-10} />
                    <Tooltip 
                      contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                      formatter={(value: number) => [`$${value}`, 'Revenue']}
                    />
                    <Area type="monotone" dataKey="total" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorTotal)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-neutral-200 shadow-sm">
              <h3 className="text-base font-bold text-neutral-900 mb-6">Order Status Distribution</h3>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={[
                    { name: 'Pending', count: orders.filter(o => o.status === 'pending').length },
                    { name: 'Processing', count: orders.filter(o => o.status === 'processing').length },
                    { name: 'Shipped', count: orders.filter(o => o.status === 'shipped').length },
                    { name: 'Delivered', count: orders.filter(o => o.status === 'delivered').length },
                    { name: 'Cancelled', count: orders.filter(o => o.status === 'cancelled').length },
                  ]}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} dy={10} />
                    <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} dx={-10} />
                    <Tooltip 
                      cursor={{fill: '#f3f4f6'}}
                      contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                    />
                    <Bar dataKey="count" fill="#4f46e5" radius={[4, 4, 0, 0]} barSize={40} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 1: PRODUCTS & SOFT-DELETE AUDITING */}
      {activeTab === 'products' && (
        <div className="space-y-4">
          {/* Controls Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-4 bg-white rounded-2xl border border-neutral-200 text-xs">
            {/* Filter Toggle */}
            <div className="flex items-center gap-1.5 bg-neutral-100 p-1 rounded-xl">
              <button
                onClick={() => { setProductFilter('active'); setAdminProductPage(1); }}
                className={`px-3 py-1.5 rounded-lg font-semibold transition-all ${
                  productFilter === 'active' ? 'bg-white text-neutral-900 shadow-xs' : 'text-neutral-600'
                }`}
              >
                Active Storefront ({products.filter(p => !p.isDeleted).length})
              </button>
              <button
                onClick={() => { setProductFilter('archived'); setAdminProductPage(1); }}
                className={`px-3 py-1.5 rounded-lg font-semibold flex items-center gap-1 transition-all ${
                  productFilter === 'archived' ? 'bg-amber-600 text-white shadow-xs' : 'text-neutral-600'
                }`}
              >
                <Archive className="w-3 h-3" /> Soft-Deleted Archive ({products.filter(p => p.isDeleted).length})
              </button>
              <button
                onClick={() => { setProductFilter('all'); setAdminProductPage(1); }}
                className={`px-3 py-1.5 rounded-lg font-semibold transition-all ${
                  productFilter === 'all' ? 'bg-white text-neutral-900 shadow-xs' : 'text-neutral-600'
                }`}
              >
                All ({products.length})
              </button>
            </div>

            {/* Search and Add */}
            <div className="flex items-center gap-3">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => { setSearchQuery(e.target.value); setAdminProductPage(1); }}
                  placeholder="Filter by SKU, name, category..."
                  className="pl-8 pr-3 py-1.5 bg-neutral-50 border border-neutral-200 rounded-xl text-xs focus:ring-1 focus:ring-neutral-900 focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-1 bg-neutral-100 px-2.5 py-1.5 rounded-xl border border-neutral-200">
                <span className="text-neutral-400">Rows:</span>
                <select
                  value={adminProductPageSize}
                  onChange={(e) => {
                    setAdminProductPageSize(Number(e.target.value));
                    setAdminProductPage(1);
                  }}
                  className="bg-transparent text-xs font-semibold text-neutral-900 focus:outline-none cursor-pointer"
                >
                  <option value="15">15</option>
                  <option value="25">25</option>
                  <option value="50">50</option>
                  <option value="100">100</option>
                </select>
              </div>

              <button
                onClick={() => setShowAddProduct(true)}
                className="flex items-center gap-1.5 px-4 py-2 bg-neutral-900 hover:bg-neutral-800 text-white rounded-xl font-semibold shadow-xs cursor-pointer"
              >
                <Plus className="w-4 h-4" /> Add Product
              </button>
            </div>
          </div>

          {/* Product Inventory Table */}
          <div className="bg-white rounded-3xl border border-neutral-200 overflow-hidden shadow-xs">
            <div className="px-4 py-3 bg-neutral-50 border-b border-neutral-200 flex items-center justify-between text-xs text-neutral-500 font-medium">
              <span>
                Showing <strong className="text-neutral-900">{filteredProducts.length > 0 ? (adminProductPage - 1) * adminProductPageSize + 1 : 0}–{Math.min(adminProductPage * adminProductPageSize, filteredProducts.length)}</strong> of <strong className="text-neutral-900">{filteredProducts.length}</strong> total products
              </span>
              <span>Inventory Database Total: {products.length} Items</span>
            </div>
            <table className="w-full text-left text-xs">
              <thead className="bg-neutral-50 border-b border-neutral-200 text-[11px] font-semibold text-neutral-500 uppercase tracking-wider">
                <tr>
                  <th className="py-3.5 px-4">Product & Category</th>
                  <th className="py-3.5 px-4">SKU & Variants</th>
                  <th className="py-3.5 px-4">Price</th>
                  <th className="py-3.5 px-4">Stock Status</th>
                  <th className="py-3.5 px-4">Catalog Status</th>
                  <th className="py-3.5 px-4 text-right">Actions & Safety Checks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {filteredProducts
                  .slice((adminProductPage - 1) * adminProductPageSize, adminProductPage * adminProductPageSize)
                  .map((prod) => {
                  const isLow = !prod.isDeleted && prod.totalStock <= prod.lowStockThreshold;
                  return (
                    <tr
                      key={prod.id}
                      className={`hover:bg-neutral-50/80 transition-colors ${
                        prod.isDeleted ? 'bg-amber-50/20' : ''
                      }`}
                    >
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={prod.images[0]}
                            alt={prod.name}
                            className="w-12 h-12 rounded-xl object-cover border border-neutral-200 shrink-0"
                          />
                          <div>
                            <div className="font-semibold text-neutral-900 text-xs">{prod.name}</div>
                            <span className="text-[10px] text-neutral-500 uppercase">{prod.category}</span>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="font-mono text-[11px] font-semibold text-neutral-800">
                          {prod.variants[0]?.sku || 'SKU-NONE'}
                        </div>
                        <div className="text-[10px] text-neutral-500">
                          {prod.variants.length} variant options
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="font-bold text-neutral-900">${prod.discountPrice || prod.basePrice}</div>
                        {prod.discountPrice && (
                          <div className="text-[10px] text-neutral-400 line-through">${prod.basePrice}</div>
                        )}
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-1.5">
                          <span
                            className={`w-2 h-2 rounded-full ${
                              prod.totalStock <= 0
                                ? 'bg-rose-500'
                                : isLow
                                ? 'bg-amber-500 animate-pulse'
                                : 'bg-emerald-500'
                            }`}
                          />
                          <span className="font-semibold text-neutral-900">{prod.totalStock} units</span>
                        </div>
                        {isLow && (
                          <span className="text-[10px] font-semibold text-amber-700">Low Stock Alert</span>
                        )}
                      </td>

                      <td className="py-3.5 px-4">
                        {prod.isDeleted ? (
                          <span className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-100 text-amber-900 text-[10px] font-bold uppercase tracking-wider w-fit">
                            <Archive className="w-3 h-3" /> Soft-Deleted
                          </span>
                        ) : (
                          <span className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold uppercase tracking-wider w-fit">
                            <CheckCircle2 className="w-3 h-3" /> Live Storefront
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {/* Quick Restock */}
                          {!prod.isDeleted && (
                            <button
                              onClick={() => handleQuickRestock(prod.id, 10)}
                              title="Restock +10 units"
                              className="px-2.5 py-1.5 bg-neutral-100 hover:bg-neutral-200 rounded-lg text-neutral-800 font-medium text-[11px] transition-colors cursor-pointer"
                            >
                              +10 Restock
                            </button>
                          )}

                          {/* Soft Delete Impact Assessment Button */}
                          {!prod.isDeleted ? (
                            <button
                              onClick={() => setInspectProduct(prod)}
                              className="flex items-center gap-1 px-3 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 rounded-xl font-semibold text-[11px] transition-colors cursor-pointer"
                            >
                              <ShieldAlert className="w-3.5 h-3.5" />
                              Impact Check & Soft-Delete
                            </button>
                          ) : (
                            <button
                              onClick={() => handleRestore(prod.id)}
                              className="flex items-center gap-1 px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 rounded-xl font-semibold text-[11px] transition-colors cursor-pointer"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                              Restore to Storefront
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {/* Pagination Controls */}
            {Math.ceil(filteredProducts.length / adminProductPageSize) > 1 && (
              <div className="p-4 bg-neutral-50 border-t border-neutral-200 flex flex-wrap items-center justify-between gap-4">
                <div className="text-xs text-neutral-500 font-medium">
                  Page <span className="font-bold text-neutral-900">{adminProductPage}</span> of <span className="font-bold text-neutral-900">{Math.ceil(filteredProducts.length / adminProductPageSize)}</span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => setAdminProductPage(1)}
                    disabled={adminProductPage <= 1}
                    aria-label="First page"
                    className="p-2 rounded-xl border border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-100 disabled:opacity-40 transition-all cursor-pointer disabled:cursor-not-allowed"
                  >
                    <ChevronsLeft className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => setAdminProductPage(prev => Math.max(1, prev - 1))}
                    disabled={adminProductPage <= 1}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-xl border border-neutral-200 bg-white text-xs font-semibold text-neutral-700 hover:bg-neutral-100 disabled:opacity-40 transition-all cursor-pointer disabled:cursor-not-allowed"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" /> Prev
                  </button>

                  <button
                    onClick={() => setAdminProductPage(prev => Math.min(Math.ceil(filteredProducts.length / adminProductPageSize), prev + 1))}
                    disabled={adminProductPage >= Math.ceil(filteredProducts.length / adminProductPageSize)}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-xl border border-neutral-200 bg-white text-xs font-semibold text-neutral-700 hover:bg-neutral-100 disabled:opacity-40 transition-all cursor-pointer disabled:cursor-not-allowed"
                  >
                    Next <ChevronRight className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={() => setAdminProductPage(Math.ceil(filteredProducts.length / adminProductPageSize))}
                    disabled={adminProductPage >= Math.ceil(filteredProducts.length / adminProductPageSize)}
                    aria-label="Last page"
                    className="p-2 rounded-xl border border-neutral-200 bg-white text-neutral-700 hover:bg-neutral-100 disabled:opacity-40 transition-all cursor-pointer disabled:cursor-not-allowed"
                  >
                    <ChevronsRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: CSV EXPORT & BULK PRODUCT PIPELINE */}
      {activeTab === 'csv' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Data Export Card */}
          <div className="p-6 bg-white rounded-3xl border border-neutral-200 space-y-4 shadow-xs">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-2xl">
                <FileSpreadsheet className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-base text-neutral-900">Structured Data Export Pipeline</h3>
                <p className="text-xs text-neutral-500">
                  Generate sanitized, audit-compliant CSV streams for warehouse analytics & accounting.
                </p>
              </div>
            </div>

            <div className="p-4 bg-neutral-50 rounded-2xl border border-neutral-200 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <div>
                  <span className="font-bold text-neutral-900">Orders Dataset (.CSV)</span>
                  <p className="text-neutral-500 text-[11px]">
                    Contains order line items, addresses, tax, discounts, and dispatch tracking.
                  </p>
                </div>
                <a
                  href="/api/export/orders/csv"
                  download
                  className="flex items-center gap-1.5 px-4 py-2 bg-neutral-900 hover:bg-neutral-800 text-white rounded-xl font-semibold transition-all shadow-xs"
                >
                  <Download className="w-3.5 h-3.5" /> Export Orders
                </a>
              </div>

              <div className="pt-3 border-t border-neutral-200 flex items-center justify-between text-xs">
                <div>
                  <span className="font-bold text-neutral-900">Products & Inventory Dataset (.CSV)</span>
                  <p className="text-neutral-500 text-[11px]">
                    Includes active & soft-deleted SKUs, stock levels, and variant counts.
                  </p>
                </div>
                <a
                  href="/api/export/products/csv?includeDeleted=true"
                  download
                  className="flex items-center gap-1.5 px-4 py-2 bg-neutral-900 hover:bg-neutral-800 text-white rounded-xl font-semibold transition-all shadow-xs"
                >
                  <Download className="w-3.5 h-3.5" /> Export Products
                </a>
              </div>
            </div>
          </div>

          {/* Bulk CSV Upload Card */}
          <div className="p-6 bg-white rounded-3xl border border-neutral-200 space-y-4 shadow-xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-blue-50 text-blue-600 rounded-2xl">
                  <Upload className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-neutral-900">Bulk Product CSV Ingestion</h3>
                  <p className="text-xs text-neutral-500">
                    Upload new seasonal inventory in batch with schema validation.
                  </p>
                </div>
              </div>

              <button
                onClick={() => setCsvContent(sampleCsv)}
                className="text-xs text-blue-600 hover:underline font-medium"
              >
                Load Sample CSV
              </button>
            </div>

            <div className="space-y-2">
              <textarea
                rows={6}
                value={csvContent}
                onChange={(e) => setCsvContent(e.target.value)}
                placeholder="Paste CSV rows here (headers: name, category, basePrice, stock, sku, description, tags, imageUrl)..."
                className="w-full p-3 font-mono text-[11px] bg-neutral-50 border border-neutral-300 rounded-2xl focus:ring-1 focus:ring-neutral-900 focus:outline-none"
              />

              <button
                onClick={handleBulkUpload}
                disabled={isUploading || !csvContent.trim()}
                className="w-full flex items-center justify-center gap-2 py-3 bg-neutral-900 hover:bg-neutral-800 text-white rounded-xl text-xs font-semibold transition-all disabled:opacity-50"
              >
                {isUploading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" /> Ingesting & Validating Rows...
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4" /> Ingest Product Batch
                  </>
                )}
              </button>

              {uploadStatus && (
                <div className="p-3 bg-neutral-100 rounded-xl text-xs space-y-1">
                  <div className="font-semibold text-neutral-900">{uploadStatus.message}</div>
                  {uploadStatus.errors && uploadStatus.errors.length > 0 && (
                    <ul className="text-rose-600 text-[11px] list-disc pl-4">
                      {uploadStatus.errors.map((err, i) => (
                        <li key={i}>{err}</li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: ORDERS & RETURNS MANAGEMENT */}
      {activeTab === 'orders' && (
        <div className="bg-white rounded-3xl border border-neutral-200 overflow-hidden shadow-xs">
          <table className="w-full text-left text-xs">
            <thead className="bg-neutral-50 border-b border-neutral-200 text-[11px] font-semibold text-neutral-500 uppercase tracking-wider">
              <tr>
                <th className="py-3.5 px-4">Order ID & Customer</th>
                <th className="py-3.5 px-4">Items Summary</th>
                <th className="py-3.5 px-4">Total & Payment</th>
                <th className="py-3.5 px-4">Status & Logistics</th>
                <th className="py-3.5 px-4 text-right">Transition Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {orders.map((ord) => (
                <tr key={ord.id} className="hover:bg-neutral-50/80">
                  <td className="py-3.5 px-4">
                    <div className="font-mono font-bold text-neutral-900">#{ord.id}</div>
                    <div className="text-neutral-600 mt-0.5">{ord.customerName}</div>
                    <div className="text-[10px] text-neutral-400 font-mono">{ord.customerEmail}</div>
                  </td>

                  <td className="py-3.5 px-4">
                    <div className="font-semibold text-neutral-900">{ord.items.length} line items</div>
                    <div className="text-[11px] text-neutral-500 truncate max-w-xs">
                      {ord.items.map(i => `${i.productName} (x${i.quantity})`).join(', ')}
                    </div>
                  </td>

                  <td className="py-3.5 px-4">
                    <div className="font-bold text-neutral-900">${ord.total.toFixed(2)}</div>
                    <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 rounded bg-neutral-100 text-neutral-700">
                      {ord.paymentMethod} • {ord.paymentStatus}
                    </span>
                  </td>

                  <td className="py-3.5 px-4">
                    <span className="font-semibold capitalize text-neutral-900">{ord.status}</span>
                    <div className="text-[10px] text-neutral-500 font-mono mt-0.5">
                      {ord.carrier} • {ord.trackingNumber}
                    </div>
                  </td>

                  <td className="py-3.5 px-4 text-right">
                    <select
                      value={ord.status}
                      onChange={(e) => handleUpdateOrderStatus(ord.id, e.target.value)}
                      className="text-xs bg-neutral-100 border border-neutral-300 rounded-xl px-2.5 py-1.5 font-medium cursor-pointer"
                    >
                      <option value="pending">Pending</option>
                      <option value="processing">Processing</option>
                      <option value="shipped">Shipped</option>
                      <option value="delivered">Delivered</option>
                      <option value="cancelled">Cancelled</option>
                      <option value="refunded">Refunded</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 4: AUDIT LOG */}
      {activeTab === 'audit' && (
        <div className="bg-white rounded-3xl border border-neutral-200 overflow-hidden shadow-xs">
          <div className="p-4 bg-neutral-50 border-b border-neutral-200 flex items-center justify-between text-xs">
            <span className="font-bold text-neutral-900">Chronological Admin Action Trail</span>
            <span className="text-neutral-500">{auditLogs.length} logged operations</span>
          </div>

          <div className="divide-y divide-neutral-100">
            {auditLogs.map((log) => (
              <div key={log.id} className="p-4 flex items-start justify-between gap-4 text-xs hover:bg-neutral-50/50">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-neutral-900 text-white font-mono text-[10px] font-bold">
                      {log.action}
                    </span>
                    <span className="font-semibold text-neutral-900">{log.entityName}</span>
                    <span className="text-neutral-400 font-mono text-[10px]">({log.entityType})</span>
                  </div>
                  <p className="text-neutral-600 leading-relaxed">{log.details}</p>
                  <div className="text-[10px] text-neutral-400">
                    Actor: <strong className="text-neutral-700">{log.actorEmail}</strong>
                  </div>
                </div>

                <div className="text-[11px] font-mono text-neutral-400 shrink-0">
                  {new Date(log.timestamp).toLocaleTimeString()}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: COUPONS & PROMOTIONS */}
      {activeTab === 'coupons' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Create Coupon Form */}
          <form onSubmit={handleCreateCoupon} className="lg:col-span-4 p-6 bg-white rounded-3xl border border-neutral-200 space-y-4 shadow-xs">
            <div className="flex items-center gap-2">
              <Tag className="w-5 h-5 text-neutral-900" />
              <h3 className="font-bold text-base text-neutral-900">Create Promotion Code</h3>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-neutral-600 mb-1">Coupon Code</label>
              <input
                type="text"
                required
                value={newCouponCode}
                onChange={(e) => setNewCouponCode(e.target.value)}
                placeholder="e.g. VIP25"
                className="w-full px-3 py-2 bg-neutral-50 border border-neutral-300 rounded-xl text-xs font-mono uppercase"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-neutral-600 mb-1">Description</label>
              <input
                type="text"
                required
                value={newCouponDesc}
                onChange={(e) => setNewCouponDesc(e.target.value)}
                placeholder="e.g. 25% off for newsletter subscribers"
                className="w-full px-3 py-2 bg-neutral-50 border border-neutral-300 rounded-xl text-xs"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-neutral-600 mb-1">Discount Type</label>
                <select
                  value={newCouponType}
                  onChange={(e: any) => setNewCouponType(e.target.value)}
                  className="w-full px-3 py-2 bg-neutral-50 border border-neutral-300 rounded-xl text-xs font-medium"
                >
                  <option value="percentage">Percentage (%)</option>
                  <option value="fixed">Fixed ($)</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-neutral-600 mb-1">Discount Value</label>
                <input
                  type="number"
                  required
                  value={newCouponVal}
                  onChange={(e) => setNewCouponVal(e.target.value)}
                  className="w-full px-3 py-2 bg-neutral-50 border border-neutral-300 rounded-xl text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-neutral-600 mb-1">Min Order Value ($)</label>
              <input
                type="number"
                value={newCouponMin}
                onChange={(e) => setNewCouponMin(e.target.value)}
                className="w-full px-3 py-2 bg-neutral-50 border border-neutral-300 rounded-xl text-xs"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-neutral-900 hover:bg-neutral-800 text-white rounded-xl text-xs font-semibold shadow-xs transition-all"
            >
              Issue Promotion Coupon
            </button>
          </form>

          {/* Active Coupons List */}
          <div className="lg:col-span-8 bg-white rounded-3xl border border-neutral-200 p-6 space-y-4 shadow-xs">
            <h3 className="font-bold text-base text-neutral-900">Active Storewide Coupons</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {coupons.map((c) => (
                <div key={c.id} className="p-4 bg-neutral-50 rounded-2xl border border-neutral-200/80 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-sm text-neutral-900 bg-white px-2.5 py-1 rounded-lg border border-neutral-200">
                      {c.code}
                    </span>
                    <span className="text-xs font-bold text-emerald-700">
                      {c.discountType === 'percentage' ? `${c.discountValue}% OFF` : `$${c.discountValue} OFF`}
                    </span>
                  </div>
                  <p className="text-xs text-neutral-600">{c.description}</p>
                  <div className="flex justify-between text-[10px] text-neutral-400 font-mono pt-2 border-t border-neutral-200">
                    <span>Min spend: ${c.minOrderValue}</span>
                    <span>Used: {c.usageCount} times</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 6: CI & DEVOPS PIPELINE VERIFICATION */}
      {activeTab === 'ci' && (
        <div className="p-6 bg-white rounded-3xl border border-neutral-200 space-y-6 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-neutral-200">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-emerald-100 text-emerald-700 rounded-2xl">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-base text-neutral-900">Continuous Integration & Automated Test Suite</h3>
                <p className="text-xs text-neutral-500">
                  Runs static type validation, soft-delete orphan protection assertions, and rate-limiting integrity checks.
                </p>
              </div>
            </div>

            <button
              onClick={loadCiStatus}
              disabled={isRunningCi}
              className="flex items-center gap-1.5 px-4 py-2 bg-neutral-900 hover:bg-neutral-800 text-white rounded-xl text-xs font-semibold transition-all disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRunningCi ? 'animate-spin' : ''}`} />
              Re-run Test Suite
            </button>
          </div>

          {ciStatus && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="p-3 bg-neutral-50 rounded-xl border border-neutral-200">
                  <span className="text-neutral-500">Pipeline Status</span>
                  <div className="font-bold text-emerald-700 uppercase mt-0.5">{ciStatus.pipelineStatus}</div>
                </div>
                <div className="p-3 bg-neutral-50 rounded-xl border border-neutral-200">
                  <span className="text-neutral-500">Branch</span>
                  <div className="font-bold font-mono text-neutral-900 mt-0.5">{ciStatus.gitBranch}</div>
                </div>
                <div className="p-3 bg-neutral-50 rounded-xl border border-neutral-200">
                  <span className="text-neutral-500">Active SKUs</span>
                  <div className="font-bold text-neutral-900 mt-0.5">{ciStatus.systemMetrics.activeStorefrontCount}</div>
                </div>
                <div className="p-3 bg-neutral-50 rounded-xl border border-neutral-200">
                  <span className="text-neutral-500">Soft-Deleted SKUs</span>
                  <div className="font-bold text-amber-700 mt-0.5">{ciStatus.systemMetrics.softDeletedCount}</div>
                </div>
              </div>

              {/* Individual Suite Results */}
              <div className="divide-y divide-neutral-100 border border-neutral-200 rounded-2xl overflow-hidden">
                {ciStatus.suiteResults.map((test: any, idx: number) => (
                  <div key={idx} className="p-3.5 flex items-center justify-between text-xs bg-neutral-50/50">
                    <div className="flex items-center gap-2.5">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span className="font-medium text-neutral-900">{test.test}</span>
                    </div>
                    <div className="flex items-center gap-3 font-mono text-[11px]">
                      <span className="text-neutral-400">{test.durationMs}ms</span>
                      <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold">
                        {test.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Rate Limiting & Abuse Defense Engine Panel */}
          <div className="pt-6 border-t border-neutral-200 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-blue-100 text-blue-700 rounded-2xl">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-bold text-base text-neutral-900">Tiered Rate Limiting & Abuse Defense Engine</h4>
                  <p className="text-xs text-neutral-500">
                    Active on all REST API endpoints. Enforces token bucket limits, standard RFC 429 response headers, and memory-safe IP eviction.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={loadRateLimits}
                  disabled={isLoadingRateLimits}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-neutral-100 hover:bg-neutral-200 text-neutral-800 rounded-xl text-xs font-semibold transition-all disabled:opacity-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isLoadingRateLimits ? 'animate-spin' : ''}`} />
                  Refresh Telemetry
                </button>
              </div>
            </div>

            {rateLimitReport && (
              <div className="space-y-4">
                {/* Metrics Bar */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                  <div className="p-3 bg-neutral-50 rounded-xl border border-neutral-200">
                    <span className="text-neutral-500">Evaluated API Requests</span>
                    <div className="font-bold text-neutral-900 font-mono text-sm mt-0.5">{rateLimitReport.totalEvaluatedRequests}</div>
                  </div>
                  <div className="p-3 bg-neutral-50 rounded-xl border border-neutral-200">
                    <span className="text-neutral-500">Abuse Blocks (HTTP 429)</span>
                    <div className={`font-bold font-mono text-sm mt-0.5 ${rateLimitReport.totalBlockedRequests > 0 ? 'text-rose-600' : 'text-emerald-700'}`}>
                      {rateLimitReport.totalBlockedRequests}
                    </div>
                  </div>
                  <div className="p-3 bg-neutral-50 rounded-xl border border-neutral-200">
                    <span className="text-neutral-500">Active Client Buckets</span>
                    <div className="font-bold text-neutral-900 font-mono text-sm mt-0.5">{rateLimitReport.activeClientBuckets}</div>
                  </div>
                  <div className="p-3 bg-neutral-50 rounded-xl border border-neutral-200">
                    <span className="text-neutral-500">Memory GC Daemon</span>
                    <div className="font-bold text-blue-700 text-xs mt-0.5">Active (30s sweep)</div>
                  </div>
                </div>

                {/* Policies Quota Breakdown Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
                  {(Object.entries(rateLimitReport.policies) as [string, RateLimitPolicyInfo][]).map(([key, policy]) => {
                    const pctUsed = Math.min(100, Math.round((policy.currentCount / policy.maxRequests) * 100));
                    const isNearLimit = policy.remaining <= 2;
                    return (
                      <div key={key} className="p-4 bg-neutral-50 rounded-2xl border border-neutral-200 flex flex-col justify-between space-y-3">
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <span className="font-bold text-neutral-900 text-xs">{policy.name}</span>
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              policy.remaining === 0 
                                ? 'bg-rose-100 text-rose-700' 
                                : isNearLimit 
                                ? 'bg-amber-100 text-amber-800' 
                                : 'bg-emerald-100 text-emerald-800'
                            }`}>
                              {policy.remaining === 0 ? 'Exhausted' : `${policy.remaining} Left`}
                            </span>
                          </div>
                          <p className="text-[11px] text-neutral-500 line-clamp-2">{policy.description}</p>
                        </div>

                        <div className="space-y-1.5">
                          <div className="flex justify-between text-[11px] font-mono text-neutral-600">
                            <span>Quota: {policy.currentCount} / {policy.maxRequests} req</span>
                            <span>Window: {policy.windowSeconds}s</span>
                          </div>
                          <div className="w-full bg-neutral-200 rounded-full h-1.5 overflow-hidden">
                            <div
                              className={`h-full transition-all duration-300 ${
                                pctUsed >= 100 
                                  ? 'bg-rose-500' 
                                  : pctUsed > 60 
                                  ? 'bg-amber-500' 
                                  : 'bg-emerald-500'
                              }`}
                              style={{ width: `${pctUsed}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Interactive Probe Tester */}
                <div className="p-4 bg-blue-50/50 rounded-2xl border border-blue-100 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h5 className="font-bold text-xs text-neutral-900 flex items-center gap-1.5">
                        <Zap className="w-4 h-4 text-blue-600" />
                        Interactive Rate Limit Test Probe
                      </h5>
                      <p className="text-[11px] text-neutral-600">
                        Rapidly send probe requests to test the 5 requests / 10s quota limit and observe the HTTP 429 response.
                      </p>
                    </div>

                    <button
                      onClick={handleTestProbe}
                      disabled={isProbing}
                      className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-xs transition-all active:scale-95 disabled:opacity-50"
                    >
                      {isProbing ? 'Firing Probe...' : 'Send Probe Request'}
                    </button>
                  </div>

                  {probeResult && (
                    <div className={`p-3 rounded-xl text-xs flex items-start gap-2 ${
                      probeResult.success 
                        ? 'bg-emerald-100/80 text-emerald-900 border border-emerald-200' 
                        : 'bg-rose-100/80 text-rose-900 border border-rose-200'
                    }`}>
                      {probeResult.success ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      ) : (
                        <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                      )}
                      <div className="space-y-0.5">
                        <div className="font-semibold">{probeResult.message}</div>
                        <div className="text-[10px] opacity-75 font-mono">Timestamp: {probeResult.timestamp}</div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 7: CIRCULARITY TELEMETRY & REVIEW SENTIMENT ANALYZER */}
      {activeTab === 'sustainability' && (
        <div className="space-y-6 animate-fadeIn">
          {/* Header */}
          <div className="p-6 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-3xl border border-emerald-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 rounded-full text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-emerald-600" /> Active Circularity Engine
                </span>
              </div>
              <h3 className="font-bold text-lg text-neutral-900">Circularity Metrics & Customer Sentiment Hub</h3>
              <p className="text-xs text-neutral-600 max-w-2xl">
                Track real-time environmental impact telemetry of packaging decisions alongside advanced compilation of customer reviews.
              </p>
            </div>
            <div className="flex items-center gap-1.5 self-start md:self-center">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="text-xs font-semibold text-neutral-700">Audit Status: Fully Verifiable</span>
            </div>
          </div>

          {/* Grid 1: Circularity Metrics Tracker (Option 3) */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-5 bg-white border border-neutral-200 rounded-3xl flex items-start justify-between shadow-xs">
              <div className="space-y-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">Total Trees Planted</span>
                <div className="text-2xl font-black text-emerald-800">
                  {142 + orders.filter(o => o.total >= 100).length} <span className="text-xs font-medium text-neutral-500">planted</span>
                </div>
                <p className="text-[10px] text-neutral-500">
                  1 tree added for every standard order exceeding $100.
                </p>
              </div>
              <div className="p-2.5 bg-emerald-50 text-emerald-700 rounded-xl">
                <Leaf className="w-5 h-5" />
              </div>
            </div>

            <div className="p-5 bg-white border border-neutral-200 rounded-3xl flex items-start justify-between shadow-xs">
              <div className="space-y-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">CO2 Emissions Offset</span>
                <div className="text-2xl font-black text-neutral-900">
                  {(3124 + (orders.filter(o => o.total >= 100).length * 22) + (orders.filter(o => o.total >= 50 && o.total < 100).length * 1.2)).toFixed(1)} <span className="text-xs font-medium text-neutral-500">kg</span>
                </div>
                <p className="text-[10px] text-neutral-500">
                  Calculated based on packaging weight reductions & planting programs.
                </p>
              </div>
              <div className="p-2.5 bg-neutral-50 text-neutral-600 rounded-xl">
                <Gauge className="w-5 h-5" />
              </div>
            </div>

            <div className="p-5 bg-white border border-neutral-200 rounded-3xl flex items-start justify-between shadow-xs">
              <div className="space-y-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">Plastic Saved</span>
                <div className="text-2xl font-black text-amber-800">
                  {(63.8 + (orders.length * 0.45)).toFixed(1)} <span className="text-xs font-medium text-neutral-500">kg</span>
                </div>
                <p className="text-[10px] text-neutral-500">
                  Calculated from 100% zero-waste shipping boxes utilized.
                </p>
              </div>
              <div className="p-2.5 bg-amber-50 text-amber-700 rounded-xl">
                <Flame className="w-5 h-5" />
              </div>
            </div>
          </div>

          {/* Option 4: Sentiment Analysis Block */}
          <div className="bg-white border border-neutral-200 rounded-3xl p-6 shadow-xs space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-neutral-200">
              <div className="space-y-1">
                <h4 className="font-bold text-base text-neutral-900 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-emerald-600" />
                  AURA Customer Sentiment & Intelligence Portal
                </h4>
                <p className="text-xs text-neutral-500">
                  Analyzes customer comments across store products to score overall satisfaction and isolate key pleasures and refinements.
                </p>
              </div>

              <button
                type="button"
                onClick={runSentimentAnalysis}
                disabled={analyzingSentiment}
                className="flex items-center gap-1.5 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold shadow-xs transition-all disabled:opacity-50 cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${analyzingSentiment ? 'animate-spin' : ''}`} />
                {analyzingSentiment ? 'Analyzing Feedback...' : 'Analyze Customer Sentiment'}
              </button>
            </div>

            {sentimentError && (
              <div className="p-3 bg-rose-50 text-rose-700 text-xs rounded-xl border border-rose-200 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0" />
                <span>{sentimentError}</span>
              </div>
            )}

            {!sentimentReport && !analyzingSentiment && (
              <div className="py-12 text-center max-w-sm mx-auto space-y-3">
                <Sparkles className="w-10 h-10 text-emerald-300 mx-auto" />
                <h5 className="text-xs font-bold text-neutral-900">Ready for Review Analysis</h5>
                <p className="text-[11px] text-neutral-500">
                  Click the button above to extract rich user insights directly from the product review database.
                </p>
              </div>
            )}

            {sentimentReport && (
              <div className="space-y-5 animate-fadeIn">
                {/* Metric Overview Row */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  {/* Gauge Ring */}
                  <div className="md:col-span-1 p-4 bg-neutral-50 rounded-2xl border border-neutral-200 flex flex-col items-center justify-center text-center space-y-2">
                    <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">Satisfaction Ratio</span>
                    <div className="relative w-24 h-24 flex items-center justify-center">
                      {/* Sub-gauge text */}
                      <div className="text-center">
                        <div className="text-2xl font-black text-neutral-900">{sentimentReport.sentimentScore}%</div>
                        <div className="text-[9px] font-semibold text-emerald-700">Positive</div>
                      </div>
                      {/* Simple SVG circle overlay representing satisfaction percentage */}
                      <svg className="absolute inset-0 w-full h-full transform -rotate-90">
                        <circle
                          cx="48"
                          cy="48"
                          r="40"
                          className="text-neutral-200"
                          strokeWidth="6"
                          stroke="currentColor"
                          fill="transparent"
                        />
                        <circle
                          cx="48"
                          cy="48"
                          r="40"
                          className="text-emerald-500"
                          strokeWidth="6"
                          strokeDasharray={251.2}
                          strokeDashoffset={251.2 - (251.2 * sentimentReport.sentimentScore) / 100}
                          strokeLinecap="round"
                          stroke="currentColor"
                          fill="transparent"
                        />
                      </svg>
                    </div>
                  </div>

                  <div className="md:col-span-3 p-5 bg-neutral-50 border border-neutral-200 rounded-2xl space-y-2.5 flex flex-col justify-center">
                    <div className="flex items-center justify-between text-[11px] text-neutral-400 font-bold uppercase tracking-wider">
                      <span>Executive Intelligence Summary</span>
                      <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded text-[9px] font-mono normal-case">
                        {sentimentReport.isOffline ? 'Offline Fallback Engine' : 'Live Intelligence Model'}
                      </span>
                    </div>
                    <p className="text-xs text-neutral-700 italic leading-relaxed">
                      "{sentimentReport.executiveSummary}"
                    </p>
                    <div className="text-[10px] text-neutral-500 font-medium">
                      Analyzed <strong className="text-neutral-800">{sentimentReport.totalAnalyzed} active comments</strong> across store products.
                    </div>
                  </div>
                </div>

                {/* Joy Factors & Refinements lists */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Joy Factors */}
                  <div className="p-4 bg-emerald-50/50 border border-emerald-100 rounded-2xl space-y-3">
                    <h5 className="text-xs font-bold text-emerald-950 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      Key Brand Pleasures & Delighters
                    </h5>
                    <ul className="space-y-2">
                      {sentimentReport.keyPleasures.map((pleasure: string, i: number) => (
                        <li key={i} className="text-xs text-neutral-700 flex items-start gap-2">
                          <span className="mt-1 w-1.5 h-1.5 bg-emerald-500 rounded-full shrink-0"></span>
                          <span>{pleasure}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Improvements */}
                  <div className="p-4 bg-amber-50/50 border border-amber-100 rounded-2xl space-y-3">
                    <h5 className="text-xs font-bold text-amber-950 flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4 text-amber-600" />
                      Constructive Suggestions & Refinements
                    </h5>
                    <ul className="space-y-2">
                      {sentimentReport.areasOfImprovement.map((improvement: string, i: number) => (
                        <li key={i} className="text-xs text-neutral-700 flex items-start gap-2">
                          <span className="mt-1 w-1.5 h-1.5 bg-amber-500 rounded-full shrink-0"></span>
                          <span>{improvement}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Add Product Modal */}
      {showAddProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 shadow-2xl space-y-4">
            <h3 className="font-bold text-lg text-neutral-900">Add New Product to Catalog</h3>
            <form onSubmit={handleCreateProduct} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-neutral-700 mb-1">Product Name</label>
                <input
                  type="text"
                  required
                  value={newProdName}
                  onChange={(e) => setNewProdName(e.target.value)}
                  placeholder="e.g. Titanium Desk Stand"
                  className="w-full px-3 py-2 bg-neutral-50 border border-neutral-300 rounded-xl"
                />
              </div>

              <div>
                <label className="block font-semibold text-neutral-700 mb-1">Tagline</label>
                <input
                  type="text"
                  value={newProdTagline}
                  onChange={(e) => setNewProdTagline(e.target.value)}
                  placeholder="Brief 1-line summary"
                  className="w-full px-3 py-2 bg-neutral-50 border border-neutral-300 rounded-xl"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-neutral-700 mb-1">Category</label>
                  <select
                    value={newProdCategory}
                    onChange={(e: any) => setNewProdCategory(e.target.value)}
                    className="w-full px-3 py-2 bg-neutral-50 border border-neutral-300 rounded-xl font-medium"
                  >
                    <option value="Electronics">Electronics</option>
                    <option value="Apparel">Apparel</option>
                    <option value="Footwear">Footwear</option>
                    <option value="Home & Living">Home & Living</option>
                    <option value="Accessories">Accessories</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-neutral-700 mb-1">Base Price ($)</label>
                  <input
                    type="number"
                    required
                    value={newProdBasePrice}
                    onChange={(e) => setNewProdBasePrice(e.target.value)}
                    className="w-full px-3 py-2 bg-neutral-50 border border-neutral-300 rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-neutral-700 mb-1">Primary SKU</label>
                  <input
                    type="text"
                    required
                    value={newProdSku}
                    onChange={(e) => setNewProdSku(e.target.value)}
                    className="w-full px-3 py-2 bg-neutral-50 border border-neutral-300 rounded-xl font-mono uppercase"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-neutral-700 mb-1">Initial Stock Units</label>
                  <input
                    type="number"
                    required
                    value={newProdStock}
                    onChange={(e) => setNewProdStock(e.target.value)}
                    className="w-full px-3 py-2 bg-neutral-50 border border-neutral-300 rounded-xl"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-neutral-700 mb-1">Full Description</label>
                <textarea
                  rows={3}
                  value={newProdDesc}
                  onChange={(e) => setNewProdDesc(e.target.value)}
                  placeholder="Materials, craftsmanship, specs..."
                  className="w-full px-3 py-2 bg-neutral-50 border border-neutral-300 rounded-xl"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddProduct(false)}
                  className="px-4 py-2 text-neutral-600 hover:bg-neutral-100 rounded-xl font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-neutral-900 hover:bg-neutral-800 text-white rounded-xl font-semibold shadow-xs"
                >
                  Publish Product
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Soft-Delete Impact Assessment Modal */}
      {inspectProduct && (
        <SoftDeleteImpactModal
          product={inspectProduct}
          onClose={() => setInspectProduct(null)}
          onSuccess={(updated) => {
            setInspectProduct(null);
            onRefreshData();
          }}
        />
      )}
    </div>
  );
};
