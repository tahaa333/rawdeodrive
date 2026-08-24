'use client';

import React, { useState, useEffect } from 'react';
import { Settings, Save, CheckCircle2, Shield, DollarSign, Truck, Mail, Globe, Sparkles, RefreshCw, Loader2 } from 'lucide-react';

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
  const [savedNotice, setSavedNotice] = useState(false);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/admin/settings');
      const data = await res.json();
      if (data.success && data.settings) {
        setSettings((prev) => ({ ...prev, ...data.settings }));
      }
    } catch (err) {
      console.error('Failed to load settings:', err);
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
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });

      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Failed to save settings');

      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 3500);
    } catch (err: any) {
      alert(err.message || 'Error saving settings to MySQL');
    } finally {
      setSaving(false);
    }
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
            Cart Offers, Shipping & Commerce Settings
          </h1>
          <p className="text-xs text-zinc-400 font-light">
            Live database sync with Azure MySQL. Control customer cart offers, free shipping rules, announcement banners, and support channels.
          </p>
        </div>

        <button
          onClick={fetchSettings}
          disabled={loading}
          className="p-2.5 bg-zinc-900 border border-zinc-700 hover:border-amber-400 text-zinc-300 text-xs rounded transition-colors self-start sm:self-auto"
          title="Sync settings from database"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {savedNotice && (
        <div className="p-4 bg-emerald-950/70 border border-emerald-500/50 rounded flex items-center space-x-3 text-xs text-emerald-300 animate-in fade-in duration-200">
          <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
          <span>Commerce and cart offer configurations saved successfully to Azure MySQL.</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-8">
        {/* Section 1: Cart Offer & Store Banner Configuration */}
        <div className="bg-[#0A0A0D] border border-amber-500/30 rounded-lg p-6 sm:p-8 space-y-6 shadow-xl">
          <div className="flex items-center space-x-3 pb-3 border-b border-zinc-800">
            <Sparkles className="w-5 h-5 text-amber-400" />
            <h2 className="font-serif-luxury text-lg font-bold text-white uppercase tracking-wider">
              Cart Offer & Promotion Announcement
            </h2>
          </div>

          <div className="space-y-5">
            <div className="flex items-center space-x-3">
              <input
                type="checkbox"
                id="cartOfferEnabled"
                checked={settings.cartOfferEnabled}
                onChange={(e) => setSettings({ ...settings, cartOfferEnabled: e.target.checked })}
                className="w-4 h-4 rounded border-zinc-700 bg-zinc-950 text-amber-400 focus:ring-0"
              />
              <label htmlFor="cartOfferEnabled" className="text-xs text-zinc-200 font-medium cursor-pointer">
                Enable Cart Offer Header in Shopping Bag
              </label>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5 font-medium">
                Cart Offer Promotional Headline
              </label>
              <input
                type="text"
                value={settings.cartOfferHeadline}
                onChange={(e) => setSettings({ ...settings, cartOfferHeadline: e.target.value })}
                placeholder="e.g. Exclusive Launch Offer · Complimentary Express US Delivery Available"
                className="w-full bg-zinc-950 border border-zinc-700 rounded px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400 font-medium"
              />
              <span className="text-[10px] text-zinc-500 mt-1 block">
                Displayed at the top of customer cart drawer and cart page.
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5 font-medium">
                  Free Shipping Threshold ($)
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={settings.cartOfferThreshold}
                  onChange={(e) => setSettings({ ...settings, cartOfferThreshold: parseFloat(e.target.value) || 0 })}
                  className="w-full bg-zinc-950 border border-zinc-700 rounded px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400 font-mono font-bold"
                />
                <span className="text-[10px] text-zinc-500 mt-1 block">
                  Set to 0 to provide complimentary shipping with no minimum spend, or specify custom minimum threshold.
                </span>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5 font-medium">
                  Top Bar Global Announcement
                </label>
                <input
                  type="text"
                  value={settings.announcementText}
                  onChange={(e) => setSettings({ ...settings, announcementText: e.target.value })}
                  placeholder="e.g. Complimentary Express Courier Delivery Across USA"
                  className="w-full bg-zinc-950 border border-zinc-700 rounded px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400"
                />
                <span className="text-[10px] text-zinc-500 mt-1 block">
                  Shown in the top announcement ticker across the store.
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Section 2: US Tax & Fiscal Settings */}
        <div className="bg-[#0A0A0D] border border-zinc-800 rounded-lg p-6 sm:p-8 space-y-6 shadow-xl">
          <div className="flex items-center space-x-3 pb-3 border-b border-zinc-800">
            <DollarSign className="w-5 h-5 text-amber-400" />
            <h2 className="font-serif-luxury text-lg font-bold text-white uppercase tracking-wider">
              US Sales Tax & Courier Base Rates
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
                Standard Base Shipping Rate ($)
              </label>
              <input
                type="number"
                step="0.01"
                required
                value={settings.shippingBaseRate}
                onChange={(e) => setSettings({ ...settings, shippingBaseRate: parseFloat(e.target.value) || 0 })}
                className="w-full bg-zinc-950 border border-zinc-700 rounded px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400 font-mono font-bold"
              />
              <span className="text-[10px] text-zinc-500 mt-1 block">
                Applied when order subtotal is below the free shipping threshold.
              </span>
            </div>
          </div>
        </div>

        {/* Section 3: Concierge Contact Channels */}
        <div className="bg-[#0A0A0D] border border-zinc-800 rounded-lg p-6 sm:p-8 space-y-6 shadow-xl">
          <div className="flex items-center space-x-3 pb-3 border-b border-zinc-800">
            <Mail className="w-5 h-5 text-amber-400" />
            <h2 className="font-serif-luxury text-lg font-bold text-white uppercase tracking-wider">
              Concierge Communication Channels
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5 font-medium">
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
              <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5 font-medium">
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

        <div className="flex items-center justify-end pt-4">
          <button
            type="submit"
            disabled={saving}
            className="px-8 py-4 bg-gold-gradient text-black font-extrabold text-xs tracking-[0.25em] uppercase rounded-sm shadow-[0_0_20px_rgba(212,175,55,0.35)] hover:brightness-110 active:scale-95 transition-all flex items-center space-x-2 disabled:opacity-50"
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
