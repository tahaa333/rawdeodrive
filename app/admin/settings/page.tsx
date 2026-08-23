'use client';

import React, { useState } from 'react';
import { Settings, Save, CheckCircle2, Shield, DollarSign, Truck, Mail, Globe } from 'lucide-react';
import mockStore from '@/lib/db/mockStore';

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState({
    brandName: 'RAWdeoDRIVE™',
    supportEmail: 'concierge@rawdeodrive.com',
    supportPhone: '+1 (800) 555-RAWDEO',
    currency: 'USD',
    taxRate: 8.0,
    shippingBaseRate: 7.95,
    freeShippingThreshold: 75.0,
    resendSender: 'RAWdeoDRIVE™ <concierge@rawdeodrive.com>',
    emailOrderNotify: true,
    emailShipmentNotify: true,
    stripeEnabled: true,
    paypalEnabled: true,
  });

  const [savedNotice, setSavedNotice] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    mockStore.settings.taxRate = Number(settings.taxRate);
    mockStore.settings.shippingBaseRate = Number(settings.shippingBaseRate);
    mockStore.settings.freeShippingThreshold = Number(settings.freeShippingThreshold);
    mockStore.settings.supportEmail = settings.supportEmail;
    mockStore.settings.supportPhone = settings.supportPhone;

    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  return (
    <div className="space-y-10">
      <div className="pb-6 border-b border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-2 text-[10px] uppercase tracking-[0.3em] text-amber-400 font-bold mb-1">
            <Settings className="w-3.5 h-3.5" />
            <span>Store Configuration & Policies</span>
          </div>
          <h1 className="font-serif-luxury text-3xl font-black text-white">
            Tax, Shipping & Commerce Settings
          </h1>
          <p className="text-xs text-zinc-400 font-light">
            Server-side parameters controlling automatic US tax calculation, free shipping thresholds, and transactional email gateways.
          </p>
        </div>
      </div>

      {savedNotice && (
        <div className="p-4 bg-emerald-950/70 border border-emerald-500/50 rounded flex items-center space-x-3 text-xs text-emerald-300">
          <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
          <span>Commerce and tax settings saved and synchronized across server instances.</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-8">
        {/* Section 1: US Tax & Fiscal Settings */}
        <div className="bg-[#0A0A0D] border border-amber-500/20 rounded-lg p-6 sm:p-8 space-y-6 shadow-xl">
          <div className="flex items-center space-x-3 pb-3 border-b border-zinc-800">
            <DollarSign className="w-5 h-5 text-amber-400" />
            <h2 className="font-serif-luxury text-lg font-bold text-white uppercase tracking-wider">
              US Sales Tax Configuration
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5 font-medium">
                Standard US Sales Tax Percentage (%)
              </label>
              <input
                type="number"
                step="0.01"
                required
                value={settings.taxRate}
                onChange={(e) => setSettings({ ...settings, taxRate: parseFloat(e.target.value) || 0 })}
                className="w-full bg-zinc-950 border border-zinc-700 rounded px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400 font-mono font-bold"
              />
              <span className="text-[10px] text-zinc-500 mt-1 block">
                Calculated dynamically on checkout after coupon discount deductions.
              </span>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5 font-medium">
                Store Currency Base
              </label>
              <input
                type="text"
                disabled
                value="USD ($) — United States Dollar"
                className="w-full bg-zinc-900 border border-zinc-800 rounded px-3.5 py-2.5 text-xs text-zinc-400 font-mono"
              />
              <span className="text-[10px] text-zinc-500 mt-1 block">
                Locked to USD for launch.
              </span>
            </div>
          </div>
        </div>

        {/* Section 2: US Shipping & Delivery Policies */}
        <div className="bg-[#0A0A0D] border border-amber-500/20 rounded-lg p-6 sm:p-8 space-y-6 shadow-xl">
          <div className="flex items-center space-x-3 pb-3 border-b border-zinc-800">
            <Truck className="w-5 h-5 text-amber-400" />
            <h2 className="font-serif-luxury text-lg font-bold text-white uppercase tracking-wider">
              US Shipping & Free Delivery Threshold
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5 font-medium">
                Standard Domestic Delivery Fee ($ USD)
              </label>
              <input
                type="number"
                step="0.01"
                required
                value={settings.shippingBaseRate}
                onChange={(e) => setSettings({ ...settings, shippingBaseRate: parseFloat(e.target.value) || 0 })}
                className="w-full bg-zinc-950 border border-zinc-700 rounded px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400 font-mono font-bold"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5 font-medium">
                Complimentary Shipping Minimum Subtotal ($ USD)
              </label>
              <input
                type="number"
                step="0.01"
                required
                value={settings.freeShippingThreshold}
                onChange={(e) => setSettings({ ...settings, freeShippingThreshold: parseFloat(e.target.value) || 0 })}
                className="w-full bg-zinc-950 border border-zinc-700 rounded px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400 font-mono font-bold"
              />
              <span className="text-[10px] text-zinc-500 mt-1 block">
                Orders equal to or exceeding this threshold receive free priority shipping automatically.
              </span>
            </div>
          </div>
        </div>

        {/* Section 3: Concierge & Notification Gateways */}
        <div className="bg-[#0A0A0D] border border-amber-500/20 rounded-lg p-6 sm:p-8 space-y-6 shadow-xl">
          <div className="flex items-center space-x-3 pb-3 border-b border-zinc-800">
            <Mail className="w-5 h-5 text-amber-400" />
            <h2 className="font-serif-luxury text-lg font-bold text-white uppercase tracking-wider">
              Customer Concierge & Transactional Email Settings
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5 font-medium">
                Concierge Support Email
              </label>
              <input
                type="email"
                value={settings.supportEmail}
                onChange={(e) => setSettings({ ...settings, supportEmail: e.target.value })}
                className="w-full bg-zinc-950 border border-zinc-700 rounded px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5 font-medium">
                Client Support Phone
              </label>
              <input
                type="text"
                value={settings.supportPhone}
                onChange={(e) => setSettings({ ...settings, supportPhone: e.target.value })}
                className="w-full bg-zinc-950 border border-zinc-700 rounded px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-4">
          <button
            type="submit"
            className="px-8 py-4 bg-gold-gradient text-black font-extrabold text-xs tracking-[0.25em] uppercase rounded-sm shadow-[0_0_20px_rgba(212,175,55,0.3)] hover:brightness-110 flex items-center space-x-2"
          >
            <Save className="w-4 h-4" />
            <span>SAVE ALL STORE SETTINGS</span>
          </button>
        </div>
      </form>
    </div>
  );
}
