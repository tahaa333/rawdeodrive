'use client';

import React from 'react';
import {
  CheckCircle2,
  Clock,
  Package,
  Truck,
  MapPin,
  Home,
  AlertCircle,
} from 'lucide-react';
import { formatDate } from '@/lib/utils';

export interface TimelineEvent {
  status: string;
  description: string;
  location?: string;
  timestamp?: string;
}

interface OrderTimelineProps {
  currentStatus: string;
  events?: TimelineEvent[];
  courierName?: string;
  trackingNumber?: string;
  trackingUrl?: string;
}

const STAGES = [
  { key: 'CONFIRMED', label: 'Order Confirmed', icon: CheckCircle2 },
  { key: 'PROCESSING', label: 'Processing Formulation', icon: Clock },
  { key: 'PACKED', label: 'Luxury Sealed & Packed', icon: Package },
  { key: 'SHIPPED', label: 'Dispatched via Courier', icon: Truck },
  { key: 'IN_TRANSIT', label: 'In Transit', icon: MapPin },
  { key: 'OUT_FOR_DELIVERY', label: 'Out for Delivery', icon: Truck },
  { key: 'DELIVERED', label: 'Delivered', icon: Home },
];

export function OrderTimeline({
  currentStatus,
  events = [],
  courierName,
  trackingNumber,
  trackingUrl,
}: OrderTimelineProps) {
  // Determine active stage index
  const normalizedStatus = currentStatus?.toUpperCase() || 'CONFIRMED';
  const currentIndex = STAGES.findIndex((s) => s.key === normalizedStatus);
  const activeIdx = currentIndex !== -1 ? currentIndex : 0;

  return (
    <div className="space-y-10">
      {/* Courier & Tracking Bar */}
      {trackingNumber && (
        <div className="bg-white dark:bg-zinc-950 border border-[#D4AF37]/35 dark:border-amber-500/20 p-4 rounded flex flex-col sm:flex-row items-center justify-between gap-4 text-xs shadow-sm">
          <div>
            <span className="text-zinc-500 block uppercase tracking-wider text-[10px]">
              Assigned Courier & Tracking
            </span>
            <span className="font-semibold text-zinc-900 dark:text-white">
              {courierName || 'USPS Priority'} ·{' '}
              <span className="text-amber-800 dark:text-amber-400 font-mono font-bold">{trackingNumber}</span>
            </span>
          </div>
          {trackingUrl && (
            <a
              href={trackingUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 bg-amber-50 dark:bg-zinc-900 border border-amber-500/40 text-amber-900 dark:text-amber-300 hover:bg-amber-500 hover:text-white dark:hover:text-white uppercase tracking-wider font-bold rounded transition-colors text-[11px]"
            >
              Courier Tracking Portal ↗
            </a>
          )}
        </div>
      )}

      {/* Horizontal / Visual Stepper Bar */}
      <div className="relative py-4">
        <div className="hidden md:flex items-center justify-between relative z-10">
          {STAGES.map((stage, idx) => {
            const Icon = stage.icon;
            const isCompleted = idx <= activeIdx;
            const isCurrent = idx === activeIdx;

            return (
              <div key={stage.key} className="flex flex-col items-center text-center max-w-[100px]">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all ${
                    isCurrent
                      ? 'bg-amber-400 border-amber-500 dark:border-amber-300 text-black shadow-[0_0_20px_rgba(212,175,55,0.6)] scale-110'
                      : isCompleted
                      ? 'bg-amber-100 dark:bg-amber-950/60 border-amber-500 text-amber-900 dark:text-amber-400'
                      : 'bg-zinc-100 dark:bg-zinc-900 border-zinc-300 dark:border-zinc-800 text-zinc-400 dark:text-zinc-600'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <span
                  className={`text-[10px] uppercase tracking-wider mt-2.5 font-bold ${
                    isCurrent
                      ? 'text-amber-900 dark:text-amber-300'
                      : isCompleted
                      ? 'text-zinc-800 dark:text-zinc-300'
                      : 'text-zinc-400 dark:text-zinc-600'
                  }`}
                >
                  {stage.label}
                </span>
              </div>
            );
          })}
        </div>

        {/* Progress Line */}
        <div className="hidden md:block absolute top-9 left-12 right-12 h-0.5 bg-zinc-200 dark:bg-zinc-800 z-0">
          <div
            className="h-full bg-gradient-to-r from-amber-400 to-amber-500 transition-all duration-700"
            style={{
              width: `${(activeIdx / (STAGES.length - 1)) * 100}%`,
            }}
          />
        </div>
      </div>

      {/* Vertical Tracking History Timeline */}
      <div className="space-y-4 pt-6 border-t border-zinc-200 dark:border-zinc-800">
        <h4 className="text-xs uppercase tracking-[0.2em] font-bold text-amber-800 dark:text-amber-400">
          Shipment Activity Log
        </h4>

        {events.length === 0 ? (
          <div className="p-4 bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded text-xs text-zinc-600 dark:text-zinc-400 shadow-sm">
            Order has been authorized and queued for handcrafted fulfillment.
          </div>
        ) : (
          <div className="relative pl-6 space-y-6 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-zinc-300 dark:before:bg-zinc-800">
            {events.map((evt, idx) => (
              <div key={idx} className="relative space-y-1 text-xs">
                <span className="absolute -left-6 top-1 w-2.5 h-2.5 rounded-full bg-amber-500 border-2 border-white dark:border-zinc-950" />
                <div className="flex items-center space-x-2">
                  <span className="font-bold text-zinc-900 dark:text-white uppercase tracking-wider text-[11px]">
                    {evt.status.replace(/_/g, ' ')}
                  </span>
                  {evt.timestamp && (
                    <span className="text-[10px] text-zinc-500">
                      {formatDate(evt.timestamp)}
                    </span>
                  )}
                </div>
                <p className="text-zinc-700 dark:text-zinc-300">{evt.description}</p>
                {evt.location && (
                  <span className="text-[10px] text-zinc-500 block">
                    Location: {evt.location}
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default OrderTimeline;
