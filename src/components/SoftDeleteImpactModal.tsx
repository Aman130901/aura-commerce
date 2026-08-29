import React, { useEffect, useState } from 'react';
import { Product, SoftDeleteImpactReport } from '../types';
import { api } from '../services/api';
import { AlertTriangle, Archive, CheckCircle2, DollarSign, Package, RefreshCw, ShieldAlert, X } from 'lucide-react';

interface Props {
  product: Product;
  onClose: () => void;
  onSuccess: (updatedProduct: Product) => void;
}

export const SoftDeleteImpactModal: React.FC<Props> = ({ product, onClose, onSuccess }) => {
  const [loading, setLoading] = useState(true);
  const [report, setReport] = useState<SoftDeleteImpactReport | null>(null);
  const [reason, setReason] = useState('Product discontinued / end of seasonal inventory');
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadImpact() {
      try {
        setLoading(true);
        const res = await api.getSoftDeleteImpact(product.id);
        setReport(res.data);
      } catch (err: any) {
        setError(err.message || 'Failed to load impact report');
      } finally {
        setLoading(false);
      }
    }
    loadImpact();
  }, [product.id]);

  const handleSoftDelete = async () => {
    try {
      setIsProcessing(true);
      setError(null);
      const res = await api.softDeleteProduct(product.id, reason, 'admin@aura.io');
      onSuccess(res.data);
    } catch (err: any) {
      setError(err.message || 'Failed to soft delete');
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl overflow-hidden border border-neutral-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 bg-neutral-900 text-white">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-amber-500/20 text-amber-400 rounded-lg">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-semibold tracking-tight">Soft-Delete Impact Assessment</h2>
              <p className="text-xs text-neutral-400">Auditing database relationships and foreign key dependencies</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-neutral-400 hover:text-white rounded-lg hover:bg-neutral-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          {/* Target Product Summary */}
          <div className="flex items-center gap-4 p-4 bg-neutral-50 rounded-xl border border-neutral-200/80">
            <img
              src={product.images[0]}
              alt={product.name}
              className="w-16 h-16 rounded-lg object-cover border border-neutral-200"
            />
            <div className="flex-1 min-w-0">
              <span className="text-xs font-semibold px-2 py-0.5 rounded bg-neutral-200 text-neutral-800 uppercase tracking-wide">
                {product.category}
              </span>
              <h3 className="font-medium text-neutral-900 truncate mt-1">{product.name}</h3>
              <p className="text-xs text-neutral-500 font-mono">ID: {product.id} • SKU: {product.variants[0]?.sku || 'N/A'}</p>
            </div>
            <div className="text-right">
              <div className="text-sm font-semibold text-neutral-900">${product.discountPrice || product.basePrice}</div>
              <div className="text-xs text-neutral-500">{product.totalStock} units in stock</div>
            </div>
          </div>

          {loading ? (
            <div className="py-12 flex flex-col items-center justify-center gap-3 text-neutral-500">
              <RefreshCw className="w-6 h-6 animate-spin text-neutral-900" />
              <p className="text-sm">Scanning order history and foreign key references...</p>
            </div>
          ) : error ? (
            <div className="p-4 bg-rose-50 text-rose-700 rounded-xl text-sm border border-rose-200">
              {error}
            </div>
          ) : report ? (
            <>
              {/* Impact Metrics */}
              <div className="grid grid-cols-3 gap-3">
                <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-200">
                  <div className="flex items-center gap-2 text-neutral-500 text-xs font-medium uppercase tracking-wider mb-1">
                    <Package className="w-4 h-4 text-blue-600" />
                    Orders Linked
                  </div>
                  <div className="text-2xl font-bold text-neutral-900">
                    {report.totalOrdersReferencing}
                  </div>
                  <div className="text-xs text-neutral-500 mt-1">
                    {report.activeOrdersPending} active / {report.deliveredOrders} delivered
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-200">
                  <div className="flex items-center gap-2 text-neutral-500 text-xs font-medium uppercase tracking-wider mb-1">
                    <DollarSign className="w-4 h-4 text-emerald-600" />
                    Historical Revenue
                  </div>
                  <div className="text-2xl font-bold text-emerald-700">
                    ${report.totalRevenueGenerated.toLocaleString()}
                  </div>
                  <div className="text-xs text-neutral-500 mt-1">Generated from this SKU</div>
                </div>

                <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-200">
                  <div className="flex items-center gap-2 text-neutral-500 text-xs font-medium uppercase tracking-wider mb-1">
                    <ShieldAlert className="w-4 h-4 text-amber-600" />
                    Orphan Risk
                  </div>
                  <div className="text-sm font-bold flex items-center gap-1.5 mt-1 text-amber-700">
                    {report.hasOrphanRiskIfHardDeleted ? (
                      <span className="text-rose-600 flex items-center gap-1">
                        <AlertTriangle className="w-4 h-4" /> High Risk (Hard Delete)
                      </span>
                    ) : (
                      <span className="text-emerald-600 flex items-center gap-1">
                        <CheckCircle2 className="w-4 h-4" /> Zero Dependencies
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-neutral-500 mt-1">
                    {report.hasOrphanRiskIfHardDeleted ? 'FK Cascade would break receipts' : 'Safe for permanent purge'}
                  </div>
                </div>
              </div>

              {/* Technical Analysis Callout */}
              <div className={`p-4 rounded-xl border text-sm leading-relaxed ${
                report.hasOrphanRiskIfHardDeleted 
                  ? 'bg-amber-50/80 border-amber-200 text-amber-900' 
                  : 'bg-emerald-50/80 border-emerald-200 text-emerald-900'
              }`}>
                <div className="font-semibold mb-1 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
                  Engineering & Architectural Assessment:
                </div>
                <p className="text-xs">{report.recommendation}</p>
                {report.affectedOrderIds.length > 0 && (
                  <div className="mt-2.5 pt-2.5 border-t border-amber-200/80 text-xs">
                    <span className="font-medium">Referenced Order IDs: </span>
                    <span className="font-mono">{report.affectedOrderIds.join(', ')}</span>
                  </div>
                )}
              </div>

              {/* Reason Input */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-neutral-700 mb-1.5">
                  Reason for Soft Deletion / Archival (Recorded in Audit Log)
                </label>
                <input
                  type="text"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="e.g. Seasonal phase-out, supplier discontinued, quality review"
                  className="w-full px-3.5 py-2.5 bg-neutral-50 border border-neutral-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-neutral-900"
                />
              </div>

              {/* Explanation of Soft-Delete Benefits */}
              <div className="p-3.5 bg-neutral-100/70 rounded-xl border border-neutral-200 text-xs text-neutral-600 space-y-1.5">
                <div className="font-semibold text-neutral-900">What happens during Soft Delete:</div>
                <ul className="list-disc pl-4 space-y-1">
                  <li>Immediately unlisted from public storefront catalog and search suggestions.</li>
                  <li>Blocks users from adding this product to new shopping carts.</li>
                  <li><strong>Preserves all historical customer order line items, invoices, and analytics.</strong></li>
                  <li>Logged in Admin Audit Trail with timestamp and actor identity.</li>
                  <li>Can be instantly restored at any time with 1-click in the Admin Archive view.</li>
                </ul>
              </div>
            </>
          ) : null}
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between px-6 py-4 bg-neutral-50 border-t border-neutral-200">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 text-sm font-medium text-neutral-700 hover:bg-neutral-200/70 rounded-xl transition-colors"
          >
            Cancel
          </button>
          
          <button
            type="button"
            onClick={handleSoftDelete}
            disabled={isProcessing || loading}
            className="flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-amber-600 hover:bg-amber-700 rounded-xl transition-colors disabled:opacity-50 shadow-sm"
          >
            {isProcessing ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                Soft-Deleting...
              </>
            ) : (
              <>
                <Archive className="w-4 h-4" />
                Safe Soft-Delete (Archive)
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
