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
} from 'lucide-react';

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState({
    cartOfferEnabled: true,
    cartOfferHeadline: 'Exclusive Formulation Launch · Complimentary US Delivery Available',
    cartOfferThreshold: 0,
    announcementText: 'Complimentary Express Courier Delivery Available Across USA',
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

  const fetchSettings = async () => {
    try {
      setLoading(true);
      setErrorNotice(null);
      const res = await fetch('/api/admin/settings');
      const data = await res.json();
      if (data.success && data.settings) {
        setSettings((prev) => ({ ...prev, ...data.settings }));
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

      setSavedNotice('Commerce, cart offer, and store settings successfully saved to Azure MySQL!');
      setTimeout(() => setSavedNotice(null), 4000);
    } catch (err: any) {
      setErrorNotice(err.message || 'Error saving settings to database.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="pb-6 border-b border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-2 text-[10px] uppercase tracking-[0.3em] text-amber-400 font-bold mb-1">
            <Settings className="w-3.5 h-3.5" />
            <span>Store Configuration & Policies</span>
          </div>
          <h1 className="font-serif-luxury text-3xl font-black text-white">
            Cart Offers, Shipping & Commerce Settings
          </h1>
          <p className="text-xs text-zinc-400 font-light">
            Live database sync with Azure MySQL. Toggle shopping bag offers on or off, configure shipping rules, and adjust tax rates.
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
        {/* ================= SECTION 1: CART OFFER CONTROL ================= */}
        <div className="bg-[#0A0A0D] border border-amber-500/30 rounded-lg p-6 sm:p-8 space-y-6 shadow-2xl">
          <div className="flex items-center justify-between pb-4 border-b border-zinc-800">
            <div className="flex items-center space-x-3">
              <Sparkles className="w-5 h-5 text-amber-400" />
              <div>
                <h2 className="font-serif-luxury text-lg font-bold text-white uppercase tracking-wider">
                  Cart Offer & Shopping Bag Banner
                </h2>
                <p className="text-[11px] text-zinc-400 font-light mt-0.5">
                  Controls the promotional banner displayed at the top of the customer cart drawer and cart page.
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
              {settings.cartOfferEnabled ? '● OFFER ACTIVE' : '○ OFFER DISABLED'}
            </span>
          </div>

          <div className="space-y-6">
            {/* Toggle Switch */}
            <div className="flex items-center justify-between p-4 bg-zinc-950/70 border border-zinc-800 rounded-lg">
              <div>
                <label className="text-xs text-white font-bold block">
                  Enable Cart Offer Banner in Shopping Bag
                </label>
                <p className="text-[11px] text-zinc-400 font-light mt-0.5">
                  When enabled, customers see your promotional offer in their luxury shopping bag. When disabled, the banner is completely removed.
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

            {/* Headline Input */}
            <div>
              <label className="block text-xs uppercase tracking-wider text-zinc-300 mb-1.5 font-medium">
                Cart Offer Headline / Promotional Text
              </label>
              <input
                type="text"
                value={settings.cartOfferHeadline}
                onChange={(e) => setSettings({ ...settings, cartOfferHeadline: e.target.value })}
                placeholder="e.g. Exclusive Formulation Launch · Complimentary US Delivery Available"
                className="w-full bg-zinc-950 border border-zinc-700 rounded px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400 font-medium"
              />
              <span className="text-[10px] text-zinc-500 mt-1 block font-light">
                This text will be dynamically displayed inside the shopping bag whenever the offer is enabled.
              </span>
            </div>

            {/* Live Preview Box */}
            <div className="p-4 bg-zinc-950 border border-dashed border-zinc-800 rounded-lg space-y-2">
              <div className="flex items-center space-x-1.5 text-[10px] uppercase font-mono text-zinc-500 tracking-wider">
                <Eye className="w-3.5 h-3.5 text-amber-400" />
                <span>Live Storefront Preview</span>
              </div>

              {settings.cartOfferEnabled ? (
                <div className="bg-[#0C0C0F] px-4 py-3 border border-amber-500/30 rounded flex items-center space-x-2 text-xs text-amber-300 shadow-inner">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400 flex-shrink-0" />
                  <span className="font-medium tracking-wide text-[11px]">
                    {settings.cartOfferHeadline || 'Your offer text will appear here.'}
                  </span>
                </div>
              ) : (
                <div className="p-3 bg-zinc-900/60 border border-zinc-800/80 rounded text-center text-xs text-zinc-500 italic">
                  Cart Offer is currently disabled. No banner will be displayed to customers in their bag.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ================= SECTION 2: GLOBAL ANNOUNCEMENT ================= */}
        <div className="bg-[#0A0A0D] border border-zinc-800 rounded-lg p-6 sm:p-8 space-y-6 shadow-xl">
          <div className="flex items-center justify-between pb-4 border-b border-zinc-800">
            <div className="flex items-center space-x-3">
              <Megaphone className="w-5 h-5 text-amber-400" />
              <div>
                <h2 className="font-serif-luxury text-lg font-bold text-white uppercase tracking-wider">
                  Top Bar Global Announcement
                </h2>
                <p className="text-[11px] text-zinc-400 font-light mt-0.5">
                  Header ticker announcement displayed across all store pages.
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
              placeholder="e.g. Complimentary Express Courier Delivery Available Across USA"
              className="w-full bg-zinc-950 border border-zinc-700 rounded px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400"
            />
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
                Default shipping rate for standard US continental delivery.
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
