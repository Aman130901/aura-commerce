import React, { useState } from 'react';
import { Order, OrderStatus } from '../types';
import { api } from '../services/api';
import { 
  Package, 
  Truck, 
  CheckCircle2, 
  XCircle, 
  RotateCcw, 
  Clock, 
  ExternalLink, 
  FileText, 
  AlertCircle,
  RefreshCw,
  Archive,
  Info,
  ShieldCheck
} from 'lucide-react';

const FulfillmentProgress: React.FC<{ status: OrderStatus }> = ({ status }) => {
  const normalizedStatus = (status || 'pending').toLowerCase() as OrderStatus;
  
  if (normalizedStatus === 'cancelled') {
    return (
      <div className="py-3 px-4 bg-rose-50/70 border border-rose-200 rounded-2xl flex items-center gap-3 text-xs text-rose-800">
        <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
        <div>
          <span className="font-semibold">Fulfillment Terminated:</span> Order was cancelled and payment has been fully refunded.
        </div>
      </div>
    );
  }

  const steps = [
    { key: 'pending', label: 'Placed', icon: FileText },
    { key: 'processing', label: 'Processing', icon: Package },
    { key: 'shipped', label: 'Shipped', icon: Truck },
    { key: 'delivered', label: 'Delivered', icon: CheckCircle2 }
  ];

  const getStepIndex = (s: OrderStatus) => {
    switch (s) {
      case 'pending': return 0;
      case 'processing': return 1;
      case 'shipped': return 2;
      case 'delivered': 
      case 'return_requested':
      case 'refunded':
        return 3;
      default: return 0;
    }
  };

  const currentIdx = getStepIndex(normalizedStatus);

  // If return or refund is requested, the final step changes slightly in meaning
  const getStepLabel = (stepKey: string, s: OrderStatus) => {
    if (stepKey === 'delivered') {
      if (s === 'return_requested') return 'Return Requested';
      if (s === 'refunded') return 'Refunded';
    }
    return steps.find(st => st.key === stepKey)?.label || stepKey;
  };

  const getStepIcon = (stepKey: string, s: OrderStatus) => {
    if (stepKey === 'delivered') {
      if (s === 'return_requested') return RotateCcw;
      if (s === 'refunded') return CheckCircle2;
    }
    return steps.find(st => st.key === stepKey)?.icon || CheckCircle2;
  };

  return (
    <div className="py-4 px-5 bg-neutral-50/90 rounded-2xl border border-neutral-200/80 space-y-5 overflow-hidden">
      <div className="flex flex-wrap items-center justify-between text-xs gap-3">
        <span className="font-bold text-neutral-900 flex items-center gap-1.5">
          <Truck className="w-3.5 h-3.5 text-neutral-600" />
          Fulfillment Timeline
        </span>
        <span className="px-2.5 py-0.5 bg-neutral-200/70 text-neutral-800 rounded-full font-semibold capitalize whitespace-nowrap">
          {normalizedStatus.replace('_', ' ')}
        </span>
      </div>

      {/* Progress Bar & Steps */}
      <div className="relative px-2">
        <div className="relative z-10 flex justify-between w-full">
          {steps.map((step, idx) => {
            const isCompleted = idx <= currentIdx;
            const isCurrent = idx === currentIdx;
            const StepIcon = getStepIcon(step.key, normalizedStatus);
            const label = getStepLabel(step.key, normalizedStatus);

            return (
              <div key={step.key} className="flex flex-col items-center relative flex-1 group">
                {/* Connector line */}
                {idx !== steps.length - 1 && (
                  <div className={`absolute top-4 left-[50%] w-full h-1 -translate-y-1/2 z-[-1] transition-colors duration-700 ${
                    idx < currentIdx ? 'bg-emerald-600' : 'bg-neutral-200'
                  }`} />
                )}
                
                <div 
                  className={`relative w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all shadow-xs z-10 ${
                    isCompleted 
                      ? 'bg-emerald-600 text-white ring-4 ring-neutral-50' 
                      : 'bg-white text-neutral-400 border border-neutral-300 ring-4 ring-neutral-50'
                  } ${isCurrent && normalizedStatus !== 'delivered' && normalizedStatus !== 'refunded' ? 'animate-pulse ring-emerald-50' : ''}`}
                >
                  <StepIcon className="w-3.5 h-3.5" />
                </div>
                <span className={`text-[11px] mt-2 font-medium text-center absolute top-8 whitespace-nowrap ${isCompleted ? 'text-neutral-900 font-semibold' : 'text-neutral-400'}`}>
                  {label}
                </span>
              </div>
            );
          })}
        </div>
        {/* Spacer for absolute positioned labels */}
        <div className="h-6 w-full"></div>
      </div>
    </div>
  );
};

interface Props {
  orders: Order[];
  onRefreshOrders: () => void;
  onSelectProductById: (productId: string) => void;
}

export const OrderHistory: React.FC<Props> = ({
  orders,
  onRefreshOrders,
  onSelectProductById
}) => {
  const [cancellingOrderId, setCancellingOrderId] = useState<string | null>(null);
  const [cancelReason, setCancelReason] = useState('Found better alternative / change of mind');
  const [returnOrderId, setReturnOrderId] = useState<string | null>(null);
  const [returnReason, setReturnReason] = useState('Incorrect size / variant');
  const [returnComment, setReturnComment] = useState('');
  const [processingAction, setProcessingAction] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);
  const [isStoreManager, setIsStoreManager] = useState(false);

  const handleStatusChange = async (orderId: string, newStatus: string) => {
    try {
      setProcessingAction(true);
      setStatusMessage(null);
      const res = await api.updateOrderStatus(orderId, newStatus, newStatus === 'shipped' ? 'TRK' + Math.floor(Math.random() * 100000000) : undefined);
      setStatusMessage({ text: 'Status updated to ' + newStatus, type: 'success' });
      onRefreshOrders();
    } catch (err: any) {
      setStatusMessage({ text: err.message || 'Update failed', type: 'error' });
    } finally {
      setProcessingAction(false);
    }
  };

  const handleCancelOrder = async (orderId: string) => {
    try {
      setProcessingAction(true);
      setStatusMessage(null);
      const res = await api.cancelOrder(orderId, cancelReason);
      setStatusMessage({ text: res.message, type: 'success' });
      setCancellingOrderId(null);
      onRefreshOrders();
    } catch (err: any) {
      setStatusMessage({ text: err.message || 'Cancellation failed', type: 'error' });
    } finally {
      setProcessingAction(false);
    }
  };

  const handleReturnRequest = async (orderId: string) => {
    try {
      setProcessingAction(true);
      setStatusMessage(null);
      const res = await api.requestReturn(orderId, returnReason, returnComment);
      setStatusMessage({ text: res.message, type: 'success' });
      setReturnOrderId(null);
      setReturnComment('');
      onRefreshOrders();
    } catch (err: any) {
      setStatusMessage({ text: err.message || 'Return request failed', type: 'error' });
    } finally {
      setProcessingAction(false);
    }
  };

  const getStatusBadge = (status: OrderStatus) => {
    switch (status) {
      case 'processing':
        return (
          <span className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-semibold border border-blue-200">
            <Clock className="w-3 h-3" /> Processing Order
          </span>
        );
      case 'shipped':
        return (
          <span className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-purple-50 text-purple-700 text-xs font-semibold border border-purple-200">
            <Truck className="w-3 h-3" /> In Transit
          </span>
        );
      case 'delivered':
        return (
          <span className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold border border-emerald-200">
            <CheckCircle2 className="w-3 h-3" /> Delivered
          </span>
        );
      case 'cancelled':
        return (
          <span className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-50 text-rose-700 text-xs font-semibold border border-rose-200">
            <XCircle className="w-3 h-3" /> Cancelled & Refunded
          </span>
        );
      case 'return_requested':
        return (
          <span className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 text-xs font-semibold border border-amber-200">
            <RotateCcw className="w-3 h-3" /> Return Reviewing
          </span>
        );
      case 'refunded':
        return (
          <span className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-neutral-100 text-neutral-700 text-xs font-semibold border border-neutral-300">
            <CheckCircle2 className="w-3 h-3" /> Refund Completed
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-1 rounded-full bg-neutral-100 text-neutral-700 text-xs font-semibold">
            {status}
          </span>
        );
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 bg-white rounded-3xl border border-neutral-200 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-neutral-900">Orders & Return Center</h1>
          <p className="text-xs text-neutral-500 mt-1">
            Track live consignments, initiate pre-dispatch cancellations, or request post-delivery returns.
          </p>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          <button
            onClick={() => setIsStoreManager(!isStoreManager)}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-colors w-fit border ${
              isStoreManager 
                ? 'bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100' 
                : 'bg-white text-neutral-700 border-neutral-300 hover:bg-neutral-50'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            {isStoreManager ? 'Exit Admin Mode' : 'Admin Toggle'}
          </button>
          <button
            onClick={onRefreshOrders}
            className="flex items-center gap-1.5 px-4 py-2 bg-neutral-100 hover:bg-neutral-200 rounded-xl text-xs font-semibold text-neutral-800 transition-colors w-fit"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Refresh Orders
          </button>
        </div>
      </div>

      {statusMessage && (
        <div
          className={`p-4 rounded-2xl text-xs font-medium border ${
            statusMessage.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
              : 'bg-rose-50 text-rose-800 border-rose-200'
          }`}
        >
          {statusMessage.text}
        </div>
      )}

      {/* Orders List */}
      <div className="space-y-4">
        {orders.length === 0 ? (
          <div className="p-12 text-center bg-white rounded-3xl border border-neutral-200 space-y-3">
            <Package className="w-10 h-10 text-neutral-300 mx-auto" />
            <h3 className="text-sm font-semibold text-neutral-900">No orders placed yet</h3>
            <p className="text-xs text-neutral-500">Your recent orders will appear here with live tracking.</p>
          </div>
        ) : (
          orders.map((order) => (
            <div
              key={order.id}
              className="bg-white rounded-3xl border border-neutral-200/90 shadow-xs overflow-hidden transition-all"
            >
              {/* Order Header Bar */}
              <div className="p-5 bg-neutral-50/80 border-b border-neutral-200 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-3">
                  <span className="font-mono font-bold text-neutral-900 text-sm">
                    #{order.id}
                  </span>
                  <span className="text-neutral-400">•</span>
                  <span className="text-neutral-500">
                    {new Date(order.createdAt).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric'
                    })}
                  </span>
                  {order.isGuest && (
                    <span className="px-2 py-0.5 rounded bg-neutral-200 text-neutral-700 text-[10px] font-semibold">
                      Guest Checkout
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  {getStatusBadge(order.status)}
                  <span className="font-bold text-neutral-900 text-sm">
                    ${order.total.toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Order Body */}
              <div className="p-5 space-y-4">
                {/* Line Items */}
                <div className="divide-y divide-neutral-100">
                  {order.items.map((item, idx) => (
                    <div key={idx} className="py-3 first:pt-0 last:pb-0 flex items-center gap-4">
                      <img
                        src={item.image}
                        alt={item.productName}
                        className="w-14 h-14 rounded-xl object-cover border border-neutral-200 shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <button
                          onClick={() => onSelectProductById(item.productId)}
                          className="font-semibold text-xs text-neutral-900 hover:underline text-left block truncate"
                        >
                          {item.productName}
                        </button>
                        <div className="text-[11px] text-neutral-500 mt-0.5">
                          Variant: {item.variantName} • Qty: {item.quantity}
                        </div>
                        <div className="text-[10px] font-mono text-neutral-400">
                          SKU: {item.productSku}
                        </div>
                      </div>
                      <div className="text-xs font-semibold text-neutral-900">
                        ${item.total.toFixed(2)}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Tracking & Address Summary */}
                <div className="p-3.5 bg-neutral-50 rounded-2xl border border-neutral-200/70 text-xs flex flex-wrap justify-between items-center gap-3">
                  <div className="space-y-0.5">
                    <span className="text-[11px] font-semibold uppercase text-neutral-400">Dispatch Details</span>
                    <div className="font-medium text-neutral-800">
                      Carrier: {order.carrier || 'FedEx Express'} • Tracking: <span className="font-mono text-neutral-900 font-bold">{order.trackingNumber || 'Pending'}</span>
                    </div>
                  </div>

                  <div className="text-right space-y-0.5">
                    <span className="text-[11px] font-semibold uppercase text-neutral-400">Shipping Destination</span>
                    <div className="text-neutral-800">
                      {order.shippingAddress.fullName} ({order.shippingAddress.city}, {order.shippingAddress.country})
                    </div>
                  </div>
                </div>

                {/* Visual Fulfillment Progress Timeline */}
                <FulfillmentProgress status={order.status} />

                {/* Order Actions: Cancellation, Return Request */}
                <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                  {/* Customer-Initiated Cancellation for Pending / Processing Orders */}
                  {['pending', 'processing'].includes(order.status) && !isStoreManager && (
                    <div className="flex items-center gap-2">
                      {cancellingOrderId === order.id ? (
                        <div className="flex items-center gap-2 bg-neutral-100 p-2 rounded-xl border border-neutral-300">
                          <select
                            value={cancelReason}
                            onChange={(e) => setCancelReason(e.target.value)}
                            className="text-xs bg-white px-2.5 py-1.5 rounded-lg border border-neutral-300"
                          >
                            <option value="Found better alternative / change of mind">Change of mind</option>
                            <option value="Ordered incorrect variant / size">Incorrect variant</option>
                            <option value="Delivery address error">Address error</option>
                            <option value="Found lower price elsewhere">Price reason</option>
                          </select>
                          <button
                            onClick={() => handleCancelOrder(order.id)}
                            disabled={processingAction}
                            className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-semibold"
                          >
                            Confirm Cancel
                          </button>
                          <button
                            onClick={() => setCancellingOrderId(null)}
                            className="px-2 py-1.5 text-neutral-500 hover:text-neutral-900 text-xs"
                          >
                            Dismiss
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setCancellingOrderId(order.id)}
                          className="px-3.5 py-2 rounded-xl text-xs font-medium text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition-colors"
                        >
                          Cancel Order (Pre-Dispatch)
                        </button>
                      )}
                    </div>
                  )}

                  {/* Customer Return Request for Delivered Orders */}
                  {order.status === 'delivered' && !isStoreManager && (
                    <div className="flex items-center gap-2">
                      {returnOrderId === order.id ? (
                        <div className="flex flex-col gap-2 bg-neutral-100 p-3 rounded-2xl border border-neutral-300 w-full sm:w-auto">
                          <div className="flex gap-2">
                            <select
                              value={returnReason}
                              onChange={(e) => setReturnReason(e.target.value)}
                              className="text-xs bg-white px-2.5 py-1.5 rounded-lg border border-neutral-300"
                            >
                              <option value="Incorrect size / variant">Incorrect size / variant</option>
                              <option value="Defective or damaged in shipping">Defective / damaged</option>
                              <option value="Item not as pictured">Item not as pictured</option>
                            </select>
                            <button
                              onClick={() => handleReturnRequest(order.id)}
                              disabled={processingAction}
                              className="px-3 py-1.5 bg-neutral-900 hover:bg-neutral-800 text-white rounded-lg text-xs font-semibold"
                            >
                              Submit Return
                            </button>
                            <button
                              onClick={() => setReturnOrderId(null)}
                              className="px-2 text-neutral-500 hover:text-neutral-900 text-xs"
                            >
                              Cancel
                            </button>
                          </div>
                          <input
                            type="text"
                            value={returnComment}
                            onChange={(e) => setReturnComment(e.target.value)}
                            placeholder="Optional return notes or defect details"
                            className="text-xs bg-white px-2.5 py-1.5 rounded-lg border border-neutral-300 w-full"
                          />
                        </div>
                      ) : (
                        <button
                          onClick={() => setReturnOrderId(order.id)}
                          className="px-3.5 py-2 rounded-xl text-xs font-medium text-neutral-700 bg-neutral-100 hover:bg-neutral-200 transition-colors"
                        >
                          Request Return / Refund
                        </button>
                      )}
                    </div>
                  )}

                  {/* Admin Store Manager Quick Actions */}
                  {isStoreManager && (
                    <div className="flex items-center gap-3 p-3 bg-indigo-50 border border-indigo-100 rounded-xl w-full sm:w-auto">
                      <ShieldCheck className="w-4 h-4 text-indigo-500" />
                      <span className="text-xs font-semibold text-indigo-900">Admin Controls:</span>
                      <select
                        value={order.status}
                        onChange={(e) => handleStatusChange(order.id, e.target.value)}
                        disabled={processingAction}
                        className="text-xs bg-white px-2.5 py-1.5 rounded-lg border border-indigo-200 focus:ring-1 focus:ring-indigo-500"
                      >
                        <option value="pending">Pending</option>
                        <option value="processing">Processing</option>
                        <option value="shipped">Shipped</option>
                        <option value="delivered">Delivered</option>
                        <option value="cancelled">Cancelled</option>
                        <option value="return_requested">Return Requested</option>
                        <option value="refunded">Refunded</option>
                      </select>
                    </div>
                  )}

                  {/* Cancellation Reason Note */}
                  {order.status === 'cancelled' && order.cancellationReason && (
                    <div className="text-xs text-neutral-500 italic">
                      Cancelled: "{order.cancellationReason}"
                    </div>
                  )}

                  {/* Return Reason Note */}
                  {order.status === 'return_requested' && order.returnReason && (
                    <div className="text-xs text-amber-700 italic">
                      Return Under Review: "{order.returnReason}"
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
