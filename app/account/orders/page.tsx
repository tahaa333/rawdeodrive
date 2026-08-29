'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Package, Truck, ArrowRight, ExternalLink, RefreshCw } from 'lucide-react';
import { formatPrice, formatDate } from '@/lib/utils';
import OrderTimeline from '@/components/tracking/OrderTimeline';

export default function AccountOrdersPage() {
  const [selectedTab, setSelectedTab] = useState<'active' | 'past'>('active');
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchOrders = () => {
    setLoading(true);
    fetch('/api/account/orders')
      .then((res) => res.json())
      .then((json) => {
        if (json.success && Array.isArray(json.orders)) {
          setOrders(json.orders);
        }
      })
      .catch((err) => console.error('Error loading account orders:', err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const allOrders = orders;
  const activeOrders = allOrders.filter(
    (o) => !['DELIVERED', 'CANCELLED', 'REFUNDED'].includes(o.orderStatus)
  );
  const pastOrders = allOrders.filter((o) =>
    ['DELIVERED', 'CANCELLED', 'REFUNDED'].includes(o.orderStatus)
  );

  const displayedOrders = selectedTab === 'active' ? activeOrders : pastOrders;

  return (
    <div className="space-y-8">
      {/* Header & Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-zinc-200 dark:border-zinc-800">
        <div>
          <h2 className="font-serif-luxury text-2xl font-bold text-zinc-900 dark:text-white">
            Order & Shipment History
          </h2>
          <p className="text-xs text-zinc-600 dark:text-zinc-400 font-light">
            Track real-time courier statuses, download invoices, and inspect order details.
          </p>
        </div>

        {/* Tab Selector */}
        <div className="flex space-x-2 bg-zinc-100 dark:bg-zinc-950 p-1 rounded border border-zinc-200 dark:border-zinc-800">
          <button
            onClick={() => setSelectedTab('active')}
            className={`px-4 py-2 text-xs font-bold uppercase tracking-wider rounded transition-all ${
              selectedTab === 'active'
                ? 'bg-amber-400 text-black shadow'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-black dark:hover:text-white'
            }`}
          >
            Active Orders ({activeOrders.length})
          </button>
          <button
            onClick={() => setSelectedTab('past')}
            className={`px-4 py-2 text-xs font-bold uppercase tracking-wider rounded transition-all ${
              selectedTab === 'past'
                ? 'bg-amber-400 text-black shadow'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-black dark:hover:text-white'
            }`}
          >
            Past Delivered ({pastOrders.length})
          </button>
        </div>
      </div>

      {displayedOrders.length === 0 ? (
        <div className="bg-white dark:bg-[#0C0C0E] border border-zinc-200 dark:border-zinc-800 rounded-lg p-12 text-center space-y-4 shadow-sm">
          <Package className="w-8 h-8 text-zinc-400 dark:text-zinc-600 mx-auto" />
          <h3 className="font-serif-luxury text-lg text-zinc-800 dark:text-zinc-300">
            No {selectedTab === 'active' ? 'Active' : 'Past'} Orders Found
          </h3>
          <p className="text-xs text-zinc-500">
            {selectedTab === 'active'
              ? 'You have no orders currently in transit.'
              : 'Completed and delivered formulations will appear here.'}
          </p>
          <Link
            href="/shop"
            className="inline-block px-6 py-2.5 bg-gold-gradient text-black font-bold text-xs uppercase tracking-wider rounded"
          >
            Explore Apothecary
          </Link>
        </div>
      ) : (
        <div className="space-y-8">
          {displayedOrders.map((order) => {
            const shipment = order.shipments?.[0];
            return (
              <div
                key={order.id}
                className="bg-white dark:bg-[#0C0C0E] border border-[#D4AF37]/35 dark:border-amber-500/20 rounded-lg p-6 sm:p-8 space-y-6 shadow-[0_10px_35px_rgba(184,134,11,0.06)] dark:shadow-xl"
              >
                {/* Order Top Bar */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-zinc-200 dark:border-zinc-800 gap-2">
                  <div>
                    <span className="text-[10px] uppercase tracking-widest text-amber-800 dark:text-amber-400 font-bold block">
                      Order Reference
                    </span>
                    <h3 className="font-mono text-lg font-bold text-zinc-900 dark:text-white">
                      {order.orderNumber}
                    </h3>
                    <span className="text-xs text-zinc-500 font-mono">
                      Ordered on {formatDate(order.createdAt)} · Total {formatPrice(order.totalAmount)}
                    </span>
                  </div>

                  <div className="flex items-center space-x-3">
                    {order.orderStatus === 'REFUNDED' || order.paymentStatus === 'REFUNDED' ? (
                      <span className="px-3 py-1 bg-red-100 dark:bg-red-950/80 border border-red-500 text-red-800 dark:text-red-300 text-xs font-bold uppercase tracking-wider rounded">
                        REFUNDED & CANCELLED
                      </span>
                    ) : (
                      <span className="px-3 py-1 bg-amber-50 dark:bg-zinc-950 border border-amber-500/40 text-amber-900 dark:text-amber-300 text-xs font-bold uppercase tracking-wider rounded">
                        {order.orderStatus.replace(/_/g, ' ')}
                      </span>
                    )}
                    <Link
                      href={`/track-order?orderNumber=${order.orderNumber}`}
                      className="p-2 bg-zinc-100 dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 hover:text-amber-700 dark:hover:text-amber-400 rounded transition-colors"
                      title="Open Live Telemetry"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </Link>
                  </div>
                </div>

                {/* Items in this order */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {(order.items || []).map((item: any, idx: number) => (
                    <div
                      key={idx}
                      className="p-3 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded flex items-center space-x-3"
                    >
                      <div className="relative w-12 h-14 bg-white dark:bg-zinc-900 rounded p-1 flex-shrink-0 border border-zinc-200 dark:border-transparent">
                        <Image
                          src={item.thumbnailUrl || '/assets/images/s3x-cophee.png'}
                          alt={item.productName || 'Order item'}
                          fill
                          className="object-contain"
                        />
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-zinc-900 dark:text-white">{item.productName}</h4>
                        <span className="text-[11px] text-zinc-500 font-mono">
                          Qty: {item.quantity} · {formatPrice(Number(item.priceSnapshot || item.price || 0))}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Visual Shipment Timeline or Refund Notice */}
                <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800">
                  {order.orderStatus === 'REFUNDED' || order.paymentStatus === 'REFUNDED' ? (
                    <div className="p-4 bg-red-50 dark:bg-red-950/20 border border-red-300 dark:border-red-500/40 rounded text-center text-xs text-red-800 dark:text-red-300">
                      This order was refunded and cancelled. Fulfillment delivery has been deactivated.
                    </div>
                  ) : (
                    <OrderTimeline
                      currentStatus={order.shipmentStatus}
                      events={shipment?.events}
                      courierName={shipment?.courierName}
                      trackingNumber={shipment?.trackingNumber}
                      trackingUrl={shipment?.trackingUrl}
                    />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
