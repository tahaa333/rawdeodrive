'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Package, Truck, MapPin, ShieldCheck, ArrowRight, Loader2 } from 'lucide-react';
import { formatPrice, formatDate } from '@/lib/utils';
import OrderTimeline from '@/components/tracking/OrderTimeline';

export default function AccountOverviewPage() {
  const [profileData, setProfileData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/account/profile')
      .then((res) => res.json())
      .then((json) => {
        if (json.success) {
          setProfileData(json);
        }
      })
      .catch((err) => console.error('Error fetching account overview:', err))
      .finally(() => setLoading(false));
  }, []);

  const user = profileData?.user;
  const activeOrder = profileData?.activeOrder;
  const latestOrderAddress = activeOrder?.shippingAddressSnapshot || activeOrder?.shippingAddress;

  return (
    <div className="space-y-8">
      {/* Welcome Card */}
      <div className="bg-[#0C0C0E] border border-amber-500/30 rounded-lg p-6 sm:p-8 relative overflow-hidden">
        <div className="space-y-2 relative z-10">
          <span className="text-[10px] uppercase tracking-widest text-amber-400 font-bold">
            Private Client Member
          </span>
          <h2 className="font-serif-luxury text-2xl sm:text-3xl font-bold text-gold-gradient">
            Welcome, {user?.name || 'Valued Client'}
          </h2>
          <p className="text-xs text-zinc-300 font-light max-w-xl leading-relaxed">
            From this private console, you can oversee your bespoke Cophee shipments, examine batch laboratory certificates, and manage your delivery destinations.
          </p>
        </div>
      </div>

      {/* Active Order Spotlight */}
      {activeOrder ? (
        <div className="bg-[#0C0C0E] border border-amber-500/20 rounded-lg p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-zinc-800 gap-2">
            <div>
              <span className="text-[10px] uppercase tracking-widest text-amber-400 font-bold block">
                Active In-Flight Shipment
              </span>
              <h3 className="font-mono text-xl font-bold text-white">
                {activeOrder.orderNumber}
              </h3>
            </div>
            <Link
              href={`/track-order?orderNumber=${activeOrder.orderNumber}`}
              className="inline-flex items-center space-x-2 text-xs font-bold text-amber-400 hover:text-white uppercase tracking-wider"
            >
              <span>Full Telemetry Details</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <OrderTimeline
            currentStatus={activeOrder.shipmentStatus}
            events={activeOrder.shipments?.[0]?.events}
            courierName={activeOrder.shipments?.[0]?.courierName}
            trackingNumber={activeOrder.shipments?.[0]?.trackingNumber}
            trackingUrl={activeOrder.shipments?.[0]?.trackingUrl}
          />
        </div>
      ) : !loading && (
        <div className="bg-[#0C0C0E] border border-zinc-800 rounded-lg p-8 text-center space-y-3">
          <Package className="w-8 h-8 text-zinc-600 mx-auto" />
          <h3 className="font-serif-luxury text-lg text-zinc-300">No In-Flight Shipments</h3>
          <p className="text-xs text-zinc-500">All your previous orders are delivered or no orders placed yet.</p>
          <Link
            href="/shop"
            className="inline-block px-5 py-2 bg-zinc-900 border border-amber-500/40 text-amber-300 hover:text-white text-xs font-bold uppercase tracking-wider rounded"
          >
            Explore Apothecary
          </Link>
        </div>
      )}

      {/* Quick Summary Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Saved Destination */}
        <div className="bg-[#0C0C0E] border border-zinc-800 rounded-lg p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2 text-xs uppercase tracking-wider text-amber-400 font-bold">
              <MapPin className="w-4 h-4" />
              <span>Primary Shipping Destination</span>
            </div>
            <Link href="/account/addresses" className="text-[11px] text-zinc-400 hover:text-amber-300 underline">
              Edit
            </Link>
          </div>

          <div className="text-xs text-zinc-300 space-y-1 font-light bg-zinc-950 p-4 rounded border border-zinc-800">
            <strong className="text-white block font-medium">
              {latestOrderAddress?.fullName || user?.name || 'Primary Address'}
            </strong>
            <p>{latestOrderAddress?.addressLine1 || 'No saved address entered yet.'}</p>
            {latestOrderAddress?.city && (
              <p>
                {latestOrderAddress.city}, {latestOrderAddress.state} {latestOrderAddress.zipCode}
              </p>
            )}
            <p className="text-zinc-500">
              {latestOrderAddress?.country || 'United States'} {user?.phone ? `· ${user.phone}` : ''}
            </p>
          </div>
        </div>

        {/* Security Summary */}
        <div className="bg-[#0C0C0E] border border-zinc-800 rounded-lg p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2 text-xs uppercase tracking-wider text-amber-400 font-bold">
              <ShieldCheck className="w-4 h-4" />
              <span>Security & Identity</span>
            </div>
            <Link href="/account/security" className="text-[11px] text-zinc-400 hover:text-amber-300 underline">
              Manage
            </Link>
          </div>

          <div className="space-y-2 text-xs text-zinc-300 bg-zinc-950 p-4 rounded border border-zinc-800">
            <div className="flex justify-between items-center">
              <span>Account Email:</span>
              <span className="text-amber-300 font-mono font-medium">{user?.email || 'Active'}</span>
            </div>
            <div className="flex justify-between items-center">
              <span>Phone Verification:</span>
              <span className={user?.phoneVerified || user?.phone ? "text-emerald-400 font-semibold" : "text-zinc-500"}>
                {user?.phone ? `Active (${user.phone})` : 'Not configured'}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span>256-Bit Session Guard:</span>
              <span className="text-emerald-400 font-semibold">Protected</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
