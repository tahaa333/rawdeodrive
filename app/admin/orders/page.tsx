'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  ShoppingCart,
  DollarSign,
  Truck,
  RotateCcw,
  CheckCircle2,
  ExternalLink,
  ShieldCheck,
  RefreshCw,
  Loader2,
  AlertCircle,
  XCircle,
} from 'lucide-react';
import { formatPrice, formatDate } from '@/lib/utils';

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/admin/orders');
      const json = await res.json();
      if (json.success && Array.isArray(json.orders)) {
        setOrders(json.orders);
        if (json.orders.length > 0) {
          setSelectedOrder((prev: any) => {
            if (prev) {
              const matched = json.orders.find((o: any) => o.id === prev.id);
              return matched || json.orders[0];
            }
            return json.orders[0];
          });
        }
      }
    } catch (err) {
      console.error('Failed to fetch live orders:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleRefund = async (orderId: string) => {
    const reason = prompt('Please enter the administrative reason for issuing this refund:');
    if (!reason) return;

    try {
      const res = await fetch('/api/admin/orders', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId,
          orderStatus: 'REFUNDED',
          paymentStatus: 'REFUNDED',
          reason,
        }),
      });

      const json = await res.json();
      if (json.success) {
        setOrders((prev) =>
          prev.map((o) =>
            o.id === orderId
              ? { ...o, orderStatus: 'REFUNDED', paymentStatus: 'REFUNDED' }
              : o
          )
        );
        if (selectedOrder?.id === orderId) {
          setSelectedOrder((prev: any) => ({
            ...prev,
            orderStatus: 'REFUNDED',
            paymentStatus: 'REFUNDED',
          }));
        }
        alert('Refund recorded successfully. Transaction status updated to REFUNDED in MySQL and audit trail logged.');
      } else {
        alert(json.error || 'Failed to record refund.');
      }
    } catch (err: any) {
      alert('Error recording refund: ' + err.message);
    }
  };

  const getPaymentBadge = (status: string) => {
    if (status === 'REFUNDED') {
      return 'bg-red-950/80 border border-red-500 text-red-400 font-bold';
    }
    if (status === 'PAID') {
      return 'bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 font-bold';
    }
    if (status === 'FAILED') {
      return 'bg-red-950/80 border border-red-500/50 text-red-400 font-bold';
    }
    return 'bg-amber-950/60 border border-amber-500/40 text-amber-300 font-bold';
  };

  const getOrderStatusBadge = (status: string) => {
    if (status === 'REFUNDED') {
      return 'bg-red-950/80 border border-red-500 text-red-400 font-bold';
    }
    if (status === 'DELIVERED' || status === 'CONFIRMED') {
      return 'bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 font-bold';
    }
    if (status === 'CANCELLED') {
      return 'bg-red-950/80 border border-red-500/50 text-red-400 font-bold';
    }
    return 'bg-zinc-900 border border-zinc-700 text-zinc-300 font-bold';
  };

  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="pb-6 border-b border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-2 text-[10px] uppercase tracking-[0.3em] text-amber-400 font-bold mb-1">
            <ShoppingCart className="w-3.5 h-3.5" />
            <span>Commerce Order Vault</span>
          </div>
          <h1 className="font-serif-luxury text-3xl font-black text-white">
            Client Transactions & Orders
          </h1>
          <p className="text-xs text-zinc-400 font-light">
            Live database sync with Azure MySQL. Real-time telemetry, payment verifications, tracking assignments, and refund administration.
          </p>
        </div>

        <button
          onClick={fetchOrders}
          disabled={loading}
          className="px-4 py-2.5 bg-zinc-900 border border-zinc-700 hover:border-amber-400 text-zinc-300 hover:text-white text-xs rounded transition-all flex items-center space-x-2 self-start sm:self-auto"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-amber-400' : ''}`} />
          <span>{loading ? 'Syncing...' : 'Sync Orders'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Orders Table (7 cols) */}
        <div className="lg:col-span-7 bg-[#0A0A0D] border border-zinc-800 rounded-lg overflow-hidden shadow-xl">
          <div className="p-4 border-b border-zinc-800 bg-zinc-950 font-bold text-xs uppercase tracking-wider text-amber-400 flex items-center justify-between">
            <span>All Commercial Orders ({orders.length})</span>
            <span className="text-[10px] text-zinc-500 font-mono">Live Stream</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-zinc-300">
              <thead className="border-b border-zinc-800 text-[10px] uppercase tracking-wider text-zinc-500 font-mono bg-zinc-950/50">
                <tr>
                  <th className="p-4">Reference</th>
                  <th className="p-4">Customer</th>
                  <th className="p-4">Amount</th>
                  <th className="p-4">Payment</th>
                  <th className="p-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-900 font-light">
                {orders.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-zinc-500">
                      No orders found in database.
                    </td>
                  </tr>
                ) : (
                  orders.map((order) => {
                    const isSelected = selectedOrder?.id === order.id;
                    const isRefunded = order.orderStatus === 'REFUNDED' || order.paymentStatus === 'REFUNDED';
                    return (
                      <tr
                        key={order.id}
                        onClick={() => setSelectedOrder(order)}
                        className={`cursor-pointer transition-colors ${
                          isSelected ? 'bg-amber-950/30' : 'hover:bg-zinc-950/60'
                        }`}
                      >
                        <td className="p-4 font-mono font-bold text-amber-300">
                          {order.orderNumber}
                        </td>
                        <td className="p-4">
                          <strong className="text-white block">{order.customerName}</strong>
                          <span className="text-[10px] text-zinc-500">{order.customerEmail}</span>
                        </td>
                        <td className="p-4 font-bold text-white font-mono">
                          {formatPrice(order.totalAmount)}
                        </td>
                        <td className="p-4">
                          <span className={`px-2 py-0.5 text-[10px] uppercase rounded font-mono ${getPaymentBadge(order.paymentStatus)}`}>
                            {order.paymentStatus}
                          </span>
                        </td>
                        <td className="p-4">
                          <span className={`px-2 py-0.5 text-[10px] uppercase rounded font-mono ${getOrderStatusBadge(order.orderStatus)}`}>
                            {order.orderStatus.replace(/_/g, ' ')}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Selected Order Inspector (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          {selectedOrder ? (
            <div className="bg-[#0A0A0D] border border-amber-500/30 rounded-lg p-6 sm:p-8 space-y-6 shadow-2xl">
              <div className="flex items-center justify-between pb-4 border-b border-zinc-800">
                <div>
                  <span className="text-[10px] uppercase tracking-widest text-amber-400 font-bold block">
                    Order Details
                  </span>
                  <h3 className="font-mono text-xl font-bold text-white">
                    {selectedOrder.orderNumber}
                  </h3>
                </div>

                <div className="flex space-x-2">
                  {selectedOrder.orderStatus === 'REFUNDED' || selectedOrder.paymentStatus === 'REFUNDED' ? (
                    <span className="px-3 py-1.5 bg-red-950/80 border border-red-500 text-red-300 text-[11px] font-bold uppercase tracking-wider rounded flex items-center space-x-1">
                      <XCircle className="w-3.5 h-3.5 text-red-400" />
                      <span>REFUNDED</span>
                    </span>
                  ) : (
                    <button
                      onClick={() => handleRefund(selectedOrder.id)}
                      className="px-3 py-1.5 bg-red-950/60 border border-red-500/40 text-red-300 hover:bg-red-900/60 text-[11px] font-bold uppercase tracking-wider rounded transition-colors flex items-center space-x-1"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Refund Order</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Refund Banner if already refunded */}
              {(selectedOrder.orderStatus === 'REFUNDED' || selectedOrder.paymentStatus === 'REFUNDED') && (
                <div className="p-3 bg-red-950/50 border border-red-500/60 rounded flex items-center space-x-2 text-xs text-red-300">
                  <AlertCircle className="w-4 h-4 flex-shrink-0 text-red-400" />
                  <span>This transaction has been refunded and cancelled in database.</span>
                </div>
              )}

              {/* Items Breakdown */}
              <div className="space-y-3">
                <h4 className="text-xs uppercase tracking-wider text-amber-400 font-bold">
                  Ordered Items ({selectedOrder.items?.length || 0})
                </h4>
                <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                  {(selectedOrder.items || []).map((item: any, idx: number) => (
                    <div
                      key={idx}
                      className="flex justify-between items-center p-2.5 bg-zinc-950 border border-zinc-800 rounded text-xs"
                    >
                      <div>
                        <strong className="text-white block">{item.productName}</strong>
                        <span className="text-[10px] text-zinc-500 font-mono">
                          SKU: {item.sku} · Qty: {item.quantity}
                        </span>
                      </div>
                      <span className="font-mono text-amber-300 font-bold">
                        {formatPrice(item.subtotal || item.priceSnapshot * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Financial Breakdown */}
              <div className="p-4 bg-zinc-950 border border-zinc-800 rounded space-y-2 text-xs">
                <div className="flex justify-between text-zinc-400">
                  <span>Product Subtotal:</span>
                  <span className="text-white font-mono">{formatPrice(selectedOrder.subtotal)}</span>
                </div>
                {Number(selectedOrder.discountAmount) > 0 && (
                  <div className="flex justify-between text-emerald-400">
                    <span>Discount Applied ({selectedOrder.couponCode || 'Offer'}):</span>
                    <span className="font-mono">-{formatPrice(selectedOrder.discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-zinc-400">
                  <span>Sales Tax:</span>
                  <span className="text-white font-mono">{formatPrice(selectedOrder.taxAmount)}</span>
                </div>
                <div className="flex justify-between text-zinc-400">
                  <span>Shipping Fee:</span>
                  <span className="text-white font-mono">{formatPrice(selectedOrder.shippingAmount)}</span>
                </div>
                <div className="border-t border-zinc-800 pt-2 flex justify-between font-bold text-sm text-white">
                  <span>Final Total:</span>
                  <span className="text-amber-400 font-mono">{formatPrice(selectedOrder.totalAmount)}</span>
                </div>
              </div>

              {/* Destination Snapshot */}
              <div className="p-4 bg-zinc-950 border border-zinc-800 rounded space-y-1 text-xs">
                <span className="text-[10px] uppercase tracking-wider text-amber-400 font-bold block mb-1">
                  Delivery Destination:
                </span>
                <p className="text-white font-medium">{selectedOrder.customerName}</p>
                <p className="text-zinc-400">
                  {selectedOrder.shippingAddressSnapshot?.addressLine1 || selectedOrder.shippingAddress?.addressLine1 || 'N/A'}
                </p>
                <p className="text-zinc-400">
                  {selectedOrder.shippingAddressSnapshot?.city || selectedOrder.shippingAddress?.city},{' '}
                  {selectedOrder.shippingAddressSnapshot?.state || selectedOrder.shippingAddress?.state}{' '}
                  {selectedOrder.shippingAddressSnapshot?.zipCode || selectedOrder.shippingAddress?.zipCode}
                </p>
                <p className="text-zinc-500 uppercase font-mono text-[10px]">
                  {selectedOrder.shippingAddressSnapshot?.country || selectedOrder.shippingAddress?.country || 'US'}
                </p>
              </div>

              {/* Quick Shipment Link */}
              {selectedOrder.orderStatus !== 'REFUNDED' && selectedOrder.paymentStatus !== 'REFUNDED' && (
                <Link
                  href="/admin/shipments"
                  className="w-full py-3 bg-zinc-900 border border-amber-500/40 text-amber-300 hover:bg-amber-400 hover:text-black font-bold text-xs uppercase tracking-widest rounded flex items-center justify-center space-x-2 transition-all"
                >
                  <Truck className="w-4 h-4" />
                  <span>Update Tracking & Send Notification</span>
                </Link>
              )}
            </div>
          ) : (
            <div className="bg-[#0A0A0D] border border-zinc-800 rounded-lg p-8 text-center text-zinc-500 text-xs">
              Select an order from the list on the left to inspect complete transaction details.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
