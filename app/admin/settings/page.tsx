'use client';

import React, { useState, useEffect } from 'react';
import {
  Settings,
  Save,
  CheckCircle2,
  AlertCircle,
  DollarSign,
  Truck,
  Mail,
  Sparkles,
  RefreshCw,
  Loader2,
  Eye,
  Megaphone,
  Gift,
  Percent,
  Tag,
  Wand2,
} from 'lucide-react';
import { formatPrice } from '@/lib/utils';

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState({
    cartOfferEnabled: false,
    cartOfferType: 'FIXED_DISCOUNT', // 'FREE_SHIPPING' | 'PERCENT_DISCOUNT' | 'FIXED_DISCOUNT' | 'FREE_GIFT' | 'CUSTOM'
    cartOfferValue: '20',
    cartOfferThreshold: 100.0,
    cartOfferHeadline: 'GET $20 OFF ON ORDERS ABOVE $100',
    cartOfferSubtext: 'Unlocked on all formulation orders reaching the cart threshold',
    cartOfferAutoApply: true,
    announcementText: 'Complimentary Express Courier Delivery Available Across USA · 100% Caffeine-Free Formulations',
    announcementEnabled: true,
    supportEmail: 'concierge@rawdeodrive.com',
    supportPhone: '+1 (800) 729-3367',
    taxRate: 8.0,
    shippingBaseRate: 7.95,
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);

  // Simulated preview spend
  const [previewSpend, setPreviewSpend] = useState<number>(120.0);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      setErrorNotice(null);
      const res = await fetch('/api/admin/settings');
      const data = await res.json();
      if (data.success && data.settings) {
        setSettings((prev) => ({ ...prev, ...data.settings }));
        if (data.settings.cartOfferThreshold) {
          setPreviewSpend(Math.round(data.settings.cartOfferThreshold * 1.2));
        }
      }
    } catch (err: any) {
      console.error('Failed to load settings:', err);
      setErrorNotice('Could not connect to MySQL database to load settings.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedNotice(null);
    setErrorNotice(null);

    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to save settings to database');
      }

      setSavedNotice('Commerce rules, dynamic Cart Offers, and Announcement settings saved to Azure MySQL!');
      setTimeout(() => setSavedNotice(null), 4000);
    } catch (err: any) {
      setErrorNotice(err.message || 'Error saving settings to database.');
    } finally {
      setSaving(false);
    }
  };

  // Auto-generate suggested headline based on selected type and values
  const generateHeadline = () => {
    const threshStr = settings.cartOfferThreshold > 0 ? ` ON ORDERS ABOVE $${settings.cartOfferThreshold}` : '';
    let headline = '';
    if (settings.cartOfferType === 'FREE_SHIPPING') {
      headline = `COMPLIMENTARY EXPRESS US SHIPPING${threshStr}`;
    } else if (settings.cartOfferType === 'PERCENT_DISCOUNT') {
      headline = `GET ${settings.cartOfferValue}% OFF${threshStr}`;
    } else if (settings.cartOfferType === 'FIXED_DISCOUNT') {
      headline = `GET $${settings.cartOfferValue} OFF${threshStr}`;
    } else if (settings.cartOfferType === 'FREE_GIFT') {
      headline = `COMPLIMENTARY ${settings.cartOfferValue.toUpperCase()}${threshStr}`;
    } else {
      headline = `${settings.cartOfferValue.toUpperCase()}${threshStr}`;
    }
    setSettings((prev) => ({ ...prev, cartOfferHeadline: headline }));
  };

  // Preview calculations
  const threshold = settings.cartOfferThreshold || 0;
  const remaining = Math.max(0, threshold - previewSpend);
  const percent = threshold > 0 ? Math.min(100, Math.round((previewSpend / threshold) * 100)) : 100;
  const isUnlocked = threshold === 0 || remaining === 0;

  let previewOfferDiscount = 0;
  if (isUnlocked) {
    const valNum = parseFloat(settings.cartOfferValue) || 0;
    if (settings.cartOfferType === 'PERCENT_DISCOUNT') {
      previewOfferDiscount = Number(((previewSpend * valNum) / 100).toFixed(2));
    } else if (settings.cartOfferType === 'FIXED_DISCOUNT') {
      previewOfferDiscount = Number(Math.min(previewSpend, valNum).toFixed(2));
    }
  }

  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="pb-6 border-b border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-2 text-[10px] uppercase tracking-[0.3em] text-amber-400 font-bold mb-1">
            <Settings className="w-3.5 h-3.5" />
            <span>Store Configuration & Promotion Engine</span>
          </div>
          <h1 className="font-serif-luxury text-3xl font-black text-white">
            Cart Offers, Shipping & Commerce Settings
          </h1>
          <p className="text-xs text-zinc-400 font-light">
            Live database sync with Azure MySQL. Configure cart discounts, shipping thresholds, top bar announcements, and fiscal rates.
          </p>
        </div>

        <button
          onClick={fetchSettings}
          disabled={loading}
          className="px-4 py-2.5 bg-zinc-900 border border-zinc-700 hover:border-amber-400 text-zinc-300 hover:text-white text-xs rounded transition-all flex items-center space-x-2 self-start sm:self-auto"
          title="Reload live settings from MySQL"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-amber-400' : ''}`} />
          <span>{loading ? 'Syncing...' : 'Sync from DB'}</span>
        </button>
      </div>

      {savedNotice && (
        <div className="p-4 bg-emerald-950/80 border border-emerald-500/60 rounded flex items-center space-x-3 text-xs text-emerald-300 shadow-xl animate-in fade-in duration-200">
          <CheckCircle2 className="w-5 h-5 flex-shrink-0 text-emerald-400" />
          <span className="font-medium">{savedNotice}</span>
        </div>
      )}

      {errorNotice && (
        <div className="p-4 bg-red-950/80 border border-red-500/60 rounded flex items-center space-x-3 text-xs text-red-300 shadow-xl animate-in fade-in duration-200">
          <AlertCircle className="w-5 h-5 flex-shrink-0 text-red-400" />
          <span className="font-medium">{errorNotice}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-8">
        {/* ================= SECTION 1: CART OFFER & MINIMUM THRESHOLD ENGINE ================= */}
        <div className="bg-[#0A0A0D] border border-amber-500/30 rounded-lg p-6 sm:p-8 space-y-6 shadow-2xl">
          <div className="flex items-center justify-between pb-4 border-b border-zinc-800">
            <div className="flex items-center space-x-3">
              <Sparkles className="w-5 h-5 text-amber-400" />
              <div>
                <h2 className="font-serif-luxury text-lg font-bold text-white uppercase tracking-wider">
                  Cart Offer & Minimum Spend Threshold
                </h2>
                <p className="text-[11px] text-zinc-400 font-light mt-0.5">
                  Configure promotional rewards, minimum cart requirements, and dynamic progress bar.
                </p>
              </div>
            </div>

            {/* Status Pill */}
            <span
              className={`text-[10px] font-mono font-bold uppercase tracking-wider px-3 py-1 rounded-full border ${
                settings.cartOfferEnabled
                  ? 'bg-emerald-950/80 text-emerald-300 border-emerald-500/50'
                  : 'bg-zinc-900 text-zinc-500 border-zinc-700'
              }`}
            >
              {settings.cartOfferEnabled ? '● OFFER ACTIVE' : '○ OFFER DISABLED (DEFAULT)'}
            </span>
          </div>

          <div className="space-y-6">
            {/* Toggle Switch */}
            <div className="flex items-center justify-between p-4 bg-zinc-950/70 border border-zinc-800 rounded-lg">
              <div>
                <label className="text-xs text-white font-bold block">
                  Enable Cart Offer in Shopping Bag
                </label>
                <p className="text-[11px] text-zinc-400 font-light mt-0.5">
                  When enabled, customers see the offer headline and spend progress bar in their luxury bag and receive the discount.
                </p>
              </div>

              {/* Luxury iOS-style Toggle Button */}
              <button
                type="button"
                role="switch"
                aria-checked={settings.cartOfferEnabled}
                onClick={() =>
                  setSettings({ ...settings, cartOfferEnabled: !settings.cartOfferEnabled })
                }
                className={`relative inline-flex h-7 w-14 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-300 ease-in-out focus:outline-none ${
                  settings.cartOfferEnabled ? 'bg-amber-400' : 'bg-zinc-800'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-black shadow-lg ring-0 transition duration-300 ease-in-out ${
                    settings.cartOfferEnabled ? 'translate-x-7' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Granular Offer Configuration Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Offer Type */}
              <div>
                <label className="block text-xs uppercase tracking-wider text-zinc-300 mb-1.5 font-medium">
                  Offer Reward Type *
                </label>
                <select
                  value={settings.cartOfferType}
                  onChange={(e) => {
                    const newType = e.target.value;
                    let defaultVal = settings.cartOfferValue;
                    if (newType === 'PERCENT_DISCOUNT') defaultVal = '15';
                    if (newType === 'FIXED_DISCOUNT') defaultVal = '20';
                    if (newType === 'FREE_GIFT') defaultVal = 'Botanical Face Oil Sample';
                    if (newType === 'FREE_SHIPPING') defaultVal = '0';
                    setSettings({ ...settings, cartOfferType: newType, cartOfferValue: defaultVal });
                  }}
                  className="w-full bg-zinc-950 border border-zinc-700 rounded px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400 font-medium"
                >
                  <option value="FREE_SHIPPING">Complimentary USA Priority Shipping</option>
                  <option value="PERCENT_DISCOUNT">Percentage Discount (% Off Cart)</option>
                  <option value="FIXED_DISCOUNT">Fixed Dollar Discount ($ Off Cart)</option>
                  <option value="FREE_GIFT">Complimentary Luxury Gift / Sample</option>
                  <option value="CUSTOM">Custom Privilege / Promotion</option>
                </select>
              </div>

              {/* Dynamic Value Input depending on Offer Type */}
              <div>
                {settings.cartOfferType === 'PERCENT_DISCOUNT' && (
                  <>
                    <label className="block text-xs uppercase tracking-wider text-amber-400 mb-1.5 font-bold flex items-center space-x-1">
                      <Percent className="w-3.5 h-3.5" />
                      <span>Discount Percentage (%) *</span>
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="100"
                      step="1"
                      required
                      value={settings.cartOfferValue}
                      onChange={(e) => setSettings({ ...settings, cartOfferValue: e.target.value })}
                      placeholder="e.g. 15 for 15%"
                      className="w-full bg-zinc-950 border border-amber-500/50 rounded px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400 font-mono font-bold"
                    />
                    <span className="text-[10px] text-zinc-400 mt-1 block font-light">
                      Calculates {settings.cartOfferValue || 0}% discount on cart subtotal.
                    </span>
                  </>
                )}

                {settings.cartOfferType === 'FIXED_DISCOUNT' && (
                  <>
                    <label className="block text-xs uppercase tracking-wider text-amber-400 mb-1.5 font-bold flex items-center space-x-1">
                      <DollarSign className="w-3.5 h-3.5" />
                      <span>Fixed Discount Amount ($) *</span>
                    </label>
                    <input
                      type="number"
                      min="1"
                      step="0.01"
                      required
                      value={settings.cartOfferValue}
                      onChange={(e) => setSettings({ ...settings, cartOfferValue: e.target.value })}
                      placeholder="e.g. 20.00 for $20 OFF"
                      className="w-full bg-zinc-950 border border-amber-500/50 rounded px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400 font-mono font-bold"
                    />
                    <span className="text-[10px] text-zinc-400 mt-1 block font-light">
                      Subtracts ${settings.cartOfferValue || 0} from cart subtotal.
                    </span>
                  </>
                )}

                {settings.cartOfferType === 'FREE_SHIPPING' && (
                  <>
                    <label className="block text-xs uppercase tracking-wider text-zinc-300 mb-1.5 font-medium flex items-center space-x-1">
                      <Truck className="w-3.5 h-3.5 text-amber-400" />
                      <span>Shipping Charge *</span>
                    </label>
                    <div className="w-full bg-zinc-950 border border-zinc-700 rounded px-3.5 py-2.5 text-xs text-emerald-400 font-mono font-bold flex items-center justify-between">
                      <span>$0.00 (COMPLIMENTARY)</span>
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    </div>
                    <span className="text-[10px] text-zinc-500 mt-1 block font-light">
                      Shipping automatically reduced to $0.00 above threshold.
                    </span>
                  </>
                )}

                {settings.cartOfferType === 'FREE_GIFT' && (
                  <>
                    <label className="block text-xs uppercase tracking-wider text-amber-400 mb-1.5 font-bold flex items-center space-x-1">
                      <Gift className="w-3.5 h-3.5" />
                      <span>Free Gift / Sample Name *</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={settings.cartOfferValue}
                      onChange={(e) => setSettings({ ...settings, cartOfferValue: e.target.value })}
                      placeholder="e.g. Botanical Face Oil (10ml)"
                      className="w-full bg-zinc-950 border border-amber-500/50 rounded px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400 font-medium"
                    />
                    <span className="text-[10px] text-zinc-400 mt-1 block font-light">
                      Displayed on bag & checkout celebration badge.
                    </span>
                  </>
                )}

                {settings.cartOfferType === 'CUSTOM' && (
                  <>
                    <label className="block text-xs uppercase tracking-wider text-amber-400 mb-1.5 font-bold">
                      Custom Reward Description *
                    </label>
                    <input
                      type="text"
                      required
                      value={settings.cartOfferValue}
                      onChange={(e) => setSettings({ ...settings, cartOfferValue: e.target.value })}
                      placeholder="e.g. Complimentary Luxury Concierge Kit"
                      className="w-full bg-zinc-950 border border-amber-500/50 rounded px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400 font-medium"
                    />
                  </>
                )}
              </div>

              {/* Minimum Cart Threshold */}
              <div>
                <label className="block text-xs uppercase tracking-wider text-zinc-300 mb-1.5 font-medium">
                  Minimum Cart Spend Threshold ($) *
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  required
                  value={settings.cartOfferThreshold}
                  onChange={(e) =>
                    setSettings({ ...settings, cartOfferThreshold: parseFloat(e.target.value) || 0 })
                  }
                  className="w-full bg-zinc-950 border border-zinc-700 rounded px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400 font-mono font-bold"
                />
                <span className="text-[10px] text-zinc-500 mt-1 block font-light">
                  Required spend to unlock (e.g. 100.00). Set to 0 for no minimum.
                </span>
              </div>
            </div>

            {/* Custom Headline & Subtext with Auto-Generate Helper */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs uppercase tracking-wider text-zinc-300 font-medium">
                    Offer Headline Banner Text
                  </label>
                  <button
                    type="button"
                    onClick={generateHeadline}
                    className="text-[10px] text-amber-400 hover:text-amber-300 flex items-center space-x-1 font-mono uppercase"
                    title="Auto-format headline from inputs above"
                  >
                    <Wand2 className="w-3 h-3" />
                    <span>Auto-Format</span>
                  </button>
                </div>
                <input
                  type="text"
                  value={settings.cartOfferHeadline}
                  onChange={(e) => setSettings({ ...settings, cartOfferHeadline: e.target.value })}
                  placeholder="e.g. GET $20 OFF ON ORDERS ABOVE $100"
                  className="w-full bg-zinc-950 border border-zinc-700 rounded px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400 font-medium"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-zinc-300 mb-1.5 font-medium">
                  Offer Description / Subtext
                </label>
                <input
                  type="text"
                  value={settings.cartOfferSubtext}
                  onChange={(e) => setSettings({ ...settings, cartOfferSubtext: e.target.value })}
                  placeholder="e.g. Unlocked on all formulation orders reaching the cart threshold"
                  className="w-full bg-zinc-950 border border-zinc-700 rounded px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400 font-medium"
                />
              </div>
            </div>

            {/* Live Interactive Shopping Bag Simulator Preview */}
            <div className="p-5 bg-zinc-950 border border-dashed border-zinc-800 rounded-lg space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center space-x-2 text-[10px] uppercase font-mono text-zinc-400 tracking-wider">
                  <Eye className="w-3.5 h-3.5 text-amber-400" />
                  <span>Live Storefront Shopping Bag Simulator</span>
                </div>

                {threshold > 0 && settings.cartOfferEnabled && (
                  <div className="flex items-center space-x-2 text-[11px] text-zinc-400">
                    <span>Simulate Cart Subtotal:</span>
                    <input
                      type="range"
                      min="0"
                      max={Math.max(200, threshold * 2)}
                      value={previewSpend}
                      onChange={(e) => setPreviewSpend(parseFloat(e.target.value))}
                      className="w-28 accent-amber-400"
                    />
                    <span className="font-mono text-amber-300 font-bold w-14">{formatPrice(previewSpend)}</span>
                  </div>
                )}
              </div>

              {settings.cartOfferEnabled ? (
                <div className="bg-[#0C0C0F] border border-amber-500/30 rounded-lg p-4 space-y-3 shadow-inner">
                  {/* Headline */}
                  <div className="flex items-center space-x-2 text-xs text-amber-300">
                    <Sparkles className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
                    <span className="font-semibold tracking-wide text-xs">
                      {settings.cartOfferHeadline || 'Special Cart Privilege'}
                    </span>
                  </div>

                  {/* Progress Bar (if threshold > 0) */}
                  {threshold > 0 ? (
                    <div>
                      {!isUnlocked ? (
                        <div className="space-y-1.5">
                          <div className="flex justify-between text-xs text-zinc-300 font-light">
                            <span>
                              Add <strong className="text-amber-400 font-mono font-bold">{formatPrice(remaining)}</strong> more to unlock <strong className="text-white">{settings.cartOfferType === 'PERCENT_DISCOUNT' ? `${settings.cartOfferValue}% OFF` : settings.cartOfferType === 'FIXED_DISCOUNT' ? `$${settings.cartOfferValue} OFF` : settings.cartOfferValue}</strong>
                            </span>
                            <span className="text-[10px] text-zinc-500 font-mono">{percent}%</span>
                          </div>
                          <div className="w-full bg-zinc-800 h-1.5 rounded-full overflow-hidden">
                            <div
                              className="bg-gradient-to-r from-amber-300 to-amber-500 h-full rounded-full transition-all duration-300"
                              style={{ width: `${percent}%` }}
                            />
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <div className="flex items-center space-x-2 text-xs text-emerald-300 bg-emerald-950/40 border border-emerald-500/40 p-2.5 rounded">
                            <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                            <span className="font-bold uppercase tracking-wider text-[11px]">
                              UNLOCKED: You qualify for {settings.cartOfferType === 'PERCENT_DISCOUNT' ? `${settings.cartOfferValue}% OFF` : settings.cartOfferType === 'FIXED_DISCOUNT' ? `$${settings.cartOfferValue} OFF` : settings.cartOfferValue}!
                            </span>
                          </div>
                          {previewOfferDiscount > 0 && (
                            <div className="flex justify-between text-xs text-zinc-400 px-1">
                              <span>Applied Offer Discount:</span>
                              <span className="text-emerald-400 font-mono font-bold">-{formatPrice(previewOfferDiscount)}</span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ) : (
                    <p className="text-[11px] text-zinc-400 italic">
                      {settings.cartOfferSubtext || 'Applied to all formulation orders.'}
                    </p>
                  )}
                </div>
              ) : (
                <div className="p-4 bg-zinc-900/60 border border-zinc-800/80 rounded text-center text-xs text-zinc-500 italic">
                  Cart Offer is currently disabled. No banner or progress bar will be displayed in the shopping bag.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ================= SECTION 2: TOP BAR GLOBAL ANNOUNCEMENT ================= */}
        <div className="bg-[#0A0A0D] border border-zinc-800 rounded-lg p-6 sm:p-8 space-y-6 shadow-xl">
          <div className="flex items-center justify-between pb-4 border-b border-zinc-800">
            <div className="flex items-center space-x-3">
              <Megaphone className="w-5 h-5 text-amber-400" />
              <div>
                <h2 className="font-serif-luxury text-lg font-bold text-white uppercase tracking-wider">
                  Top Bar Global Announcement
                </h2>
                <p className="text-[11px] text-zinc-400 font-light mt-0.5">
                  Appears at the very top of the storefront above the main navigation bar.
                </p>
              </div>
            </div>

            {/* Toggle Switch */}
            <button
              type="button"
              role="switch"
              aria-checked={settings.announcementEnabled}
              onClick={() =>
                setSettings({ ...settings, announcementEnabled: !settings.announcementEnabled })
              }
              className={`relative inline-flex h-7 w-14 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-300 ease-in-out focus:outline-none ${
                settings.announcementEnabled ? 'bg-amber-400' : 'bg-zinc-800'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-black shadow-lg ring-0 transition duration-300 ease-in-out ${
                  settings.announcementEnabled ? 'translate-x-7' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <div>
            <label className="block text-xs uppercase tracking-wider text-zinc-300 mb-1.5 font-medium">
              Announcement Ticker Message
            </label>
            <input
              type="text"
              value={settings.announcementText}
              onChange={(e) => setSettings({ ...settings, announcementText: e.target.value })}
              placeholder="e.g. Complimentary Express Courier Delivery Available Across USA · 100% Caffeine-Free Formulations"
              className="w-full bg-zinc-950 border border-zinc-700 rounded px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400 font-medium"
            />
          </div>

          {/* Top Bar Preview */}
          <div className="p-3 bg-zinc-950 border border-zinc-800 rounded">
            <span className="text-[10px] text-zinc-500 uppercase font-mono block mb-1">Top Bar Preview</span>
            {settings.announcementEnabled && settings.announcementText ? (
              <div className="bg-gradient-to-r from-[#0E0906] via-[#1F1407] to-[#0E0906] border border-amber-500/30 py-2 px-4 rounded text-center text-[11px] font-mono tracking-[0.2em] uppercase text-amber-300 flex items-center justify-center space-x-2">
                <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-pulse flex-shrink-0" />
                <span className="font-semibold">{settings.announcementText}</span>
              </div>
            ) : (
              <p className="text-xs text-zinc-600 italic text-center py-2">Top bar announcement is currently disabled.</p>
            )}
          </div>
        </div>

        {/* ================= SECTION 3: US TAX & SHIPPING RATES ================= */}
        <div className="bg-[#0A0A0D] border border-zinc-800 rounded-lg p-6 sm:p-8 space-y-6 shadow-xl">
          <div className="flex items-center space-x-3 pb-3 border-b border-zinc-800">
            <DollarSign className="w-5 h-5 text-amber-400" />
            <div>
              <h2 className="font-serif-luxury text-lg font-bold text-white uppercase tracking-wider">
                US Sales Tax & Courier Base Rates
              </h2>
              <p className="text-[11px] text-zinc-400 font-light mt-0.5">
                Dynamic fiscal calculation parameters applied at Stripe and PayPal checkout.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs uppercase tracking-wider text-zinc-300 mb-1.5 font-medium">
                Standard US Sales Tax (%)
              </label>
              <input
                type="number"
                step="0.01"
                required
                value={settings.taxRate}
                onChange={(e) => setSettings({ ...settings, taxRate: parseFloat(e.target.value) || 0 })}
                className="w-full bg-zinc-950 border border-zinc-700 rounded px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400 font-mono font-bold"
              />
              <span className="text-[10px] text-zinc-500 mt-1 block font-light">
                Calculated on checkout subtotal after discount deductions.
              </span>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-zinc-300 mb-1.5 font-medium">
                Standard Courier Base Rate ($)
              </label>
              <input
                type="number"
                step="0.01"
                required
                value={settings.shippingBaseRate}
                onChange={(e) =>
                  setSettings({ ...settings, shippingBaseRate: parseFloat(e.target.value) || 0 })
                }
                className="w-full bg-zinc-950 border border-zinc-700 rounded px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400 font-mono font-bold"
              />
              <span className="text-[10px] text-zinc-500 mt-1 block font-light">
                Standard shipping charge applied when no complimentary shipping offer is active.
              </span>
            </div>
          </div>
        </div>

        {/* ================= SECTION 4: CONCIERGE CHANNELS ================= */}
        <div className="bg-[#0A0A0D] border border-zinc-800 rounded-lg p-6 sm:p-8 space-y-6 shadow-xl">
          <div className="flex items-center space-x-3 pb-3 border-b border-zinc-800">
            <Mail className="w-5 h-5 text-amber-400" />
            <div>
              <h2 className="font-serif-luxury text-lg font-bold text-white uppercase tracking-wider">
                Concierge Contact & Support
              </h2>
              <p className="text-[11px] text-zinc-400 font-light mt-0.5">
                Official contact channels published in transactional emails and customer portal.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs uppercase tracking-wider text-zinc-300 mb-1.5 font-medium">
                Concierge Support Email
              </label>
              <input
                type="email"
                required
                value={settings.supportEmail}
                onChange={(e) => setSettings({ ...settings, supportEmail: e.target.value })}
                className="w-full bg-zinc-950 border border-zinc-700 rounded px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400 font-mono"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-zinc-300 mb-1.5 font-medium">
                Concierge Priority Phone
              </label>
              <input
                type="text"
                required
                value={settings.supportPhone}
                onChange={(e) => setSettings({ ...settings, supportPhone: e.target.value })}
                className="w-full bg-zinc-950 border border-zinc-700 rounded px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400 font-mono"
              />
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div className="flex items-center justify-end pt-4">
          <button
            type="submit"
            disabled={saving}
            className="px-8 py-4 bg-gold-gradient text-black font-extrabold text-xs tracking-[0.25em] uppercase rounded-sm shadow-[0_0_25px_rgba(212,175,55,0.35)] hover:brightness-110 active:scale-95 transition-all flex items-center space-x-2 disabled:opacity-50"
          >
            {saving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>SAVING TO MYSQL...</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>SAVE SETTINGS TO DATABASE</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
