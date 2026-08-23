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
        alert('Refund recorded successfully. Transaction status updated to REFUNDED in MySQL.');
      } else {
        alert(json.error || 'Failed to record refund.');
      }
    } catch (err: any) {
      alert('Error recording refund: ' + err.message);
    }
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
            Order & Payment Ledger
          </h1>
          <p className="text-xs text-zinc-400 font-light">
            Examine transactional payment details, order items, shipping snapshots, and refund controls.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Orders Table (7 cols) */}
        <div className="lg:col-span-7 bg-[#0A0A0D] border border-zinc-800 rounded-lg overflow-hidden shadow-xl">
          <div className="p-4 border-b border-zinc-800 bg-zinc-950 font-bold text-xs uppercase tracking-wider text-amber-400">
            All Commercial Orders ({orders.length})
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-zinc-300">
              <thead className="border-b border-zinc-800 text-[10px] uppercase tracking-wider text-zinc-500 font-mono">
                <tr>
                  <th className="p-4">Reference</th>
                  <th className="p-4">Customer</th>
                  <th className="p-4">Amount</th>
                  <th className="p-4">Payment</th>
                  <th className="p-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-900 font-light">
                {orders.map((order) => {
                  const isSelected = selectedOrder?.id === order.id;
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
                        <span className="px-2 py-0.5 bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 text-[10px] font-bold rounded">
                          {order.paymentStatus}
                        </span>
                      </td>
                      <td className="p-4">
                        <span className="px-2 py-0.5 bg-zinc-900 border border-zinc-700 text-zinc-300 text-[10px] font-bold rounded">
                          {order.orderStatus.replace(/_/g, ' ')}
                        </span>
                      </td>
                    </tr>
                  );
                })}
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
                  <button
                    onClick={() => handleRefund(selectedOrder.id)}
                    disabled={selectedOrder.orderStatus === 'REFUNDED'}
                    className="px-3 py-1.5 bg-red-950/60 border border-red-500/40 text-red-300 hover:bg-red-900/60 text-[11px] font-bold uppercase tracking-wider rounded transition-colors flex items-center space-x-1 disabled:opacity-40"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Refund</span>
                  </button>
                </div>
              </div>

              {/* Items Breakdown */}
              <div className="space-y-3">
                <h4 className="text-xs uppercase tracking-wider text-amber-400 font-bold">
                  Ordered Items ({selectedOrder.items?.length || 0})
                </h4>
                <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                  {(selectedOrder.items || []).map((item: any, idx: number) => (
                    <div
                      key={idx}
                      className="p-3 bg-zinc-950 border border-zinc-800 rounded flex justify-between text-xs"
                    >
                      <div>
                        <strong className="text-white">{item.productName}</strong>
                        <span className="text-[10px] text-zinc-500 block">
                          SKU: {item.sku} · Qty: {item.quantity}
                        </span>
                      </div>
                      <span className="font-mono font-bold text-amber-400">
                        {formatPrice(Number(item.subtotal || (item.priceSnapshot || item.price || 0) * item.quantity))}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Financial Breakdown */}
              <div className="space-y-2 text-xs text-zinc-400 border-t border-zinc-800 pt-4">
                <div className="flex justify-between">
                  <span>Product Subtotal</span>
                  <span className="text-white font-mono">{formatPrice(selectedOrder.subtotal)}</span>
                </div>
                {selectedOrder.discountAmount > 0 && (
                  <div className="flex justify-between text-amber-300">
                    <span>Coupon Discount ({selectedOrder.couponCode})</span>
                    <span>-{formatPrice(selectedOrder.discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Sales Tax</span>
                  <span className="text-white font-mono">{formatPrice(selectedOrder.taxAmount)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Shipping Fee</span>
                  <span className="text-white font-mono">{formatPrice(selectedOrder.shippingAmount)}</span>
                </div>
                <div className="flex justify-between text-base font-bold text-amber-400 pt-2 border-t border-zinc-800">
                  <span>Final Total</span>
                  <span>{formatPrice(selectedOrder.totalAmount)}</span>
                </div>
              </div>

              {/* Shipping Address Snapshot */}
              <div className="p-4 bg-zinc-950 rounded border border-zinc-800 text-xs space-y-1">
                <span className="text-[10px] uppercase tracking-widest text-amber-400 font-bold block">
                  Delivery Destination:
                </span>
                <p className="text-white font-medium">
                  {selectedOrder.shippingAddress?.fullName ||
                    selectedOrder.shippingAddressSnapshot?.fullName ||
                    selectedOrder.customerName}
                </p>
                <p className="text-zinc-400">
                  {selectedOrder.shippingAddress?.addressLine1 ||
                    selectedOrder.shippingAddressSnapshot?.addressLine1}
                </p>
                <p className="text-zinc-400">
                  {selectedOrder.shippingAddress?.city || selectedOrder.shippingAddressSnapshot?.city},{' '}
                  {selectedOrder.shippingAddress?.state || selectedOrder.shippingAddressSnapshot?.state}{' '}
                  {selectedOrder.shippingAddress?.zipCode || selectedOrder.shippingAddressSnapshot?.zipCode}
                </p>
                <p className="text-zinc-500">
                  {selectedOrder.shippingAddress?.country ||
                    selectedOrder.shippingAddressSnapshot?.country ||
                    'United States'}
                </p>
              </div>

              <div className="pt-2">
                <Link
                  href="/admin/shipments"
                  className="w-full py-3 bg-zinc-900 border border-amber-500/40 text-amber-300 hover:text-white hover:border-amber-400 text-xs font-bold uppercase tracking-wider rounded flex items-center justify-center space-x-2 transition-colors"
                >
                  <Truck className="w-4 h-4" />
                  <span>Update Tracking & Send Notification</span>
                </Link>
              </div>
            </div>
          ) : (
            <div className="p-8 text-center text-xs text-zinc-500">
              Select an order to inspect.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
