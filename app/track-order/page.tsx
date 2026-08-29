'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Search, Package, AlertCircle, RefreshCw } from 'lucide-react';
import OrderTimeline from '@/components/tracking/OrderTimeline';
import { formatPrice, formatDate } from '@/lib/utils';
import Image from 'next/image';

function TrackOrderContent() {
  const searchParams = useSearchParams();
  const initialOrderNum = searchParams?.get('orderNumber') || '';

  const [orderNumber, setOrderNumber] = useState(initialOrderNum);
  const [email, setEmail] = useState('');
  const [orderData, setOrderData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchTracking = async (searchNum: string, searchEmail?: string) => {
    if (!searchNum) return;
    setIsLoading(true);
    setError(null);

    try {
      const url = `/api/tracking?orderNumber=${encodeURIComponent(searchNum)}${
        searchEmail ? `&email=${encodeURIComponent(searchEmail)}` : ''
      }`;
      const res = await fetch(url);
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Unable to find tracking records for that order.');
      }

      setOrderData(data.order);
    } catch (err: any) {
      setError(err.message || 'Tracking lookup error.');
      setOrderData(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (initialOrderNum) {
      fetchTracking(initialOrderNum);
    }
  }, [initialOrderNum]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchTracking(orderNumber.trim(), email.trim());
  };

  return (
    <div className="space-y-12">
      {/* Tracking Search Form */}
      <div className="bg-white dark:bg-[#0C0C0E] border border-[#D4AF37]/35 dark:border-amber-500/30 p-6 sm:p-8 rounded-lg shadow-[0_10px_35px_rgba(184,134,11,0.06)] dark:shadow-xl">
        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-12 gap-4">
          <div className="sm:col-span-6">
            <label className="block text-xs uppercase tracking-wider text-zinc-600 dark:text-zinc-400 mb-1.5 font-medium">
              Order Reference Number *
            </label>
            <input
              type="text"
              value={orderNumber}
              onChange={(e) => setOrderNumber(e.target.value.toUpperCase())}
              placeholder="e.g. RDD-2026-881920"
              required
              className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded px-3.5 py-2.5 text-xs text-zinc-900 dark:text-white uppercase tracking-wider focus:outline-none focus:border-amber-500 placeholder:text-zinc-400 dark:placeholder:text-zinc-600 font-mono"
            />
          </div>

          <div className="sm:col-span-4">
            <label className="block text-xs uppercase tracking-wider text-zinc-600 dark:text-zinc-400 mb-1.5 font-medium">
              Email Address (Optional)
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="v.sterling@luxurymail.com"
              className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-700 rounded px-3.5 py-2.5 text-xs text-zinc-900 dark:text-white focus:outline-none focus:border-amber-500 placeholder:text-zinc-400 dark:placeholder:text-zinc-600"
            />
          </div>

          <div className="sm:col-span-2 flex items-end">
            <button
              type="submit"
              disabled={isLoading || !orderNumber.trim()}
              className="w-full py-2.5 bg-gold-gradient text-black font-bold text-xs uppercase tracking-widest rounded hover:brightness-110 active:scale-95 transition-all flex items-center justify-center space-x-2 shadow-md disabled:opacity-50"
            >
              {isLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
              <span>Track</span>
            </button>
          </div>
        </form>

        <div className="mt-4 pt-4 border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-between text-[11px] text-zinc-500">
          <span>Demo Reference: <button type="button" onClick={() => { setOrderNumber('RDD-2026-881920'); fetchTracking('RDD-2026-881920'); }} className="text-amber-700 dark:text-amber-400 underline font-mono">RDD-2026-881920</button></span>
          <span>Direct United States Courier Dispatch</span>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-100 dark:bg-red-950/60 border border-red-500/40 rounded-lg flex items-center space-x-3 text-red-900 dark:text-red-300 text-xs">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {orderData && (
        <div className="bg-white dark:bg-[#0C0C0E] border border-[#D4AF37]/35 dark:border-amber-500/30 rounded-lg p-6 sm:p-10 space-y-8 shadow-[0_15px_45px_rgba(184,134,11,0.08)] dark:shadow-2xl animate-in fade-in duration-300">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-zinc-200 dark:border-zinc-800">
            <div>
              <span className="text-[10px] text-zinc-500 uppercase tracking-widest block">
                Order Reference
              </span>
              <h2 className="font-mono text-2xl font-bold text-gold-gradient">
                {orderData.orderNumber}
              </h2>
              <span className="text-xs text-zinc-600 dark:text-zinc-400">
                Placed on {formatDate(orderData.createdAt)} · Total {formatPrice(orderData.totalAmount)}
              </span>
            </div>

            <div className="flex items-center space-x-3">
              {orderData.orderStatus === 'REFUNDED' || orderData.paymentStatus === 'REFUNDED' ? (
                <span className="px-3 py-1 bg-red-100 dark:bg-red-950/80 border border-red-500 text-red-900 dark:text-red-300 text-xs font-bold uppercase tracking-wider rounded">
                  Status: REFUNDED & CANCELLED
                </span>
              ) : (
                <span className="px-3 py-1 bg-amber-100 dark:bg-amber-950/60 border border-amber-500/50 text-amber-900 dark:text-amber-300 text-xs font-bold uppercase tracking-wider rounded">
                  Status: {orderData.shipmentStatus.replace(/_/g, ' ')}
                </span>
              )}
            </div>
          </div>

          {orderData.orderStatus === 'REFUNDED' || orderData.paymentStatus === 'REFUNDED' ? (
            <div className="p-6 bg-red-100/60 dark:bg-red-950/30 border border-red-500/50 rounded-lg text-center space-y-2">
              <AlertCircle className="w-8 h-8 text-red-600 dark:text-red-400 mx-auto" />
              <h3 className="font-serif-luxury text-lg font-bold text-red-900 dark:text-red-300 uppercase tracking-wider">
                Order Refunded & Cancelled
              </h3>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 max-w-md mx-auto">
                This transaction has been refunded and cancelled. Fulfillment telemetry and courier dispatch have been deactivated.
              </p>
            </div>
          ) : (
            <OrderTimeline
              currentStatus={orderData.shipmentStatus}
              events={orderData.events}
              courierName={orderData.courierName}
              trackingNumber={orderData.trackingNumber}
              trackingUrl={orderData.trackingUrl}
            />
          )}

          <div className="pt-6 border-t border-zinc-200 dark:border-zinc-800 space-y-4">
            <h4 className="text-xs uppercase tracking-[0.2em] font-bold text-amber-800 dark:text-amber-400">
              Formulations in this Shipment
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {orderData.items?.map((item: any, idx: number) => (
                <div
                  key={idx}
                  className="p-3 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded flex items-center space-x-3"
                >
                  <div className="relative w-12 h-12 bg-white dark:bg-zinc-900 rounded p-1 flex-shrink-0 border border-zinc-200 dark:border-transparent">
                    <Image
                      src={item.thumbnailUrl || '/assets/images/s3x-cophee.png'}
                      alt={item.productName}
                      fill
                      className="object-contain"
                    />
                  </div>
                  <div>
                    <h5 className="text-xs font-bold text-zinc-900 dark:text-white">{item.productName}</h5>
                    <span className="text-[11px] text-zinc-600 dark:text-zinc-400">
                      Qty: {item.quantity} · {formatPrice(item.priceSnapshot)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function TrackOrderPage() {
  return (
    <div className="bg-[#050505] dark:bg-[#050505] bg-[#FAF4EB] text-[#18130E] dark:text-white pt-28 pb-28 min-h-screen transition-colors duration-500">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center space-y-3">
          <div className="inline-flex items-center space-x-2 text-xs uppercase tracking-[0.3em] text-amber-800 dark:text-amber-400 font-semibold">
            <Package className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            <span>Fulfillment Telemetry</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-serif-luxury font-black text-gold-gradient tracking-tight">
            TRACK YOUR DISPATCH
          </h1>

          <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 font-light max-w-lg mx-auto">
            Enter your order reference number to view live courier status, packaging verification, and delivery estimates.
          </p>
        </div>

        <Suspense fallback={<div className="text-center text-xs text-amber-600 dark:text-amber-400 font-mono">Loading telemetry gateway...</div>}>
          <TrackOrderContent />
        </Suspense>
      </div>
    </div>
  );
}
