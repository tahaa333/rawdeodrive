import React from 'react';
import { Truck } from 'lucide-react';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Shipping Policy | USA Direct Fulfillment',
  description: 'RAWdeoDRIVE delivery schedules, rates, and USA fulfillment standards.',
};

export default function ShippingPolicyPage() {
  return (
    <div className="bg-[#050505] text-white pt-28 pb-28 min-h-screen">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center space-y-3">
          <h1 className="text-3xl sm:text-5xl font-serif-luxury font-black text-gold-gradient tracking-tight">
            SHIPPING POLICY
          </h1>
          <p className="text-xs text-zinc-500 uppercase tracking-widest">
            United States Direct Dispatch & Delivery
          </p>
        </div>

        <div className="bg-[#0C0C0E] border border-zinc-800 rounded-lg p-8 sm:p-12 space-y-6 text-zinc-300 text-xs sm:text-sm leading-relaxed font-light">
          <h2 className="font-serif-luxury text-lg font-bold text-white uppercase tracking-wider">
            1. Geographic Scope (USA Only)
          </h2>
          <p>
            RAWdeoDRIVE™ ships exclusively to residential and commercial physical addresses within the 50 United States and Washington D.C. At this time, international delivery is not supported.
          </p>

          <h2 className="font-serif-luxury text-lg font-bold text-white uppercase tracking-wider">
            2. Complimentary Shipping Threshold
          </h2>
          <p>
            All domestic orders with a product subtotal of <strong className="text-amber-400">$75.00 USD or greater</strong> receive <strong className="text-white">Complimentary Priority Shipping</strong>. For orders below $75.00, standard flat-rate domestic shipping is $7.95 USD.
          </p>

          <h2 className="font-serif-luxury text-lg font-bold text-white uppercase tracking-wider">
            3. Processing & Delivery Timeline
          </h2>
          <p>
            Orders are handcrafted, sealed, and dispatched Monday through Friday. Standard transit time is 3 to 5 business days via USPS Priority or UPS Ground.
          </p>

          <h2 className="font-serif-luxury text-lg font-bold text-white uppercase tracking-wider">
            4. Live Real-Time Tracking
          </h2>
          <p>
            Upon package dispatch, customers receive an automated email containing courier tracking details and a direct link to our integrated <a href="/track-order" className="text-amber-300 underline">Order Tracking Telemetry</a>.
          </p>
        </div>
      </div>
    </div>
  );
}
