'use client';

import React, { useState, useEffect } from 'react';
import { Tag, Plus, Trash2, CheckCircle2, AlertCircle, RefreshCw, Loader2 } from 'lucide-react';
import { formatPrice } from '@/lib/utils';

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdding, setIsAdding] = useState(false);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const [form, setForm] = useState<any>({
    code: '',
    discountType: 'PERCENTAGE',
    discountValue: 15,
    minimumOrderAmount: 50.0,
    maximumDiscountAmount: 30.0,
    usageLimit: 500,
    isActive: true,
  });

  const fetchCoupons = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/admin/coupons');
      const data = await res.json();
      if (data.success && Array.isArray(data.coupons)) {
        setCoupons(data.coupons);
      }
    } catch (err) {
      console.error('Failed to load coupons:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCoupons();
  }, []);

  const handleToggle = async (coupon: any) => {
    try {
      const res = await fetch('/api/admin/coupons', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: coupon.id, isActive: !coupon.isActive }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Failed to toggle status');

      setCoupons((prev) =>
        prev.map((c) => (c.id === coupon.id ? { ...c, isActive: !c.isActive } : c))
      );
      setStatusMsg(`Coupon "${coupon.code}" status changed to ${!coupon.isActive ? 'Active' : 'Inactive'}.`);
      setTimeout(() => setStatusMsg(null), 3000);
    } catch (err: any) {
      alert(err.message || 'Error updating coupon');
    }
  };

  const handleDelete = async (coupon: any) => {
    if (!confirm(`Are you sure you want to permanently delete coupon "${coupon.code}"?`)) return;

    try {
      const res = await fetch(`/api/admin/coupons?id=${coupon.id}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Failed to delete coupon');

      setCoupons((prev) => prev.filter((c) => c.id !== coupon.id));
      setStatusMsg(`Coupon "${coupon.code}" deleted from MySQL.`);
      setTimeout(() => setStatusMsg(null), 3000);
    } catch (err: any) {
      alert(err.message || 'Error deleting coupon');
    }
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.code) return;

    setSaving(true);
    try {
      const res = await fetch('/api/admin/coupons', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Failed to create coupon');

      setStatusMsg(`Coupon "${form.code.toUpperCase()}" created and saved to MySQL.`);
      setIsAdding(false);
      setForm({
        code: '',
        discountType: 'PERCENTAGE',
        discountValue: 15,
        minimumOrderAmount: 50.0,
        maximumDiscountAmount: 30.0,
        usageLimit: 500,
        isActive: true,
      });
      await fetchCoupons();
      setTimeout(() => setStatusMsg(null), 3000);
    } catch (err: any) {
      alert(err.message || 'Error creating coupon');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-10">
      <div className="pb-6 border-b border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-2 text-[10px] uppercase tracking-[0.3em] text-amber-400 font-bold mb-1">
            <Tag className="w-3.5 h-3.5" />
            <span>Promotion Engine</span>
          </div>
          <h1 className="font-serif-luxury text-3xl font-black text-white">
            Promotional Coupons & Discounts
          </h1>
          <p className="text-xs text-zinc-400 font-light">
            Live database sync with Azure MySQL. Create percentage or fixed discounts with minimum order thresholds and maximum caps.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={fetchCoupons}
            disabled={loading}
            className="p-2.5 bg-zinc-900 border border-zinc-700 hover:border-amber-400 text-zinc-300 text-xs rounded transition-colors"
            title="Sync coupons from database"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button
            onClick={() => setIsAdding(!isAdding)}
            className="px-5 py-3 bg-gold-gradient text-black font-extrabold text-xs uppercase tracking-wider rounded flex items-center space-x-2 shadow hover:brightness-110 active:scale-95 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>{isAdding ? 'Cancel' : 'Create Promo Code'}</span>
          </button>
        </div>
      </div>

      {statusMsg && (
        <div className="p-3.5 bg-emerald-950/60 border border-emerald-500/40 rounded flex items-center space-x-2 text-xs text-emerald-300 animate-in fade-in duration-200">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          <span>{statusMsg}</span>
        </div>
      )}

      {isAdding && (
        <form
          onSubmit={handleAddSubmit}
          className="bg-[#0A0A0D] border border-amber-500/40 rounded-lg p-6 sm:p-8 space-y-4 shadow-2xl animate-in fade-in"
        >
          <h3 className="font-serif-luxury text-lg font-bold text-white uppercase tracking-wider">
            Create Promotional Rule
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1">
                Coupon Code *
              </label>
              <input
                type="text"
                required
                value={form.code}
                onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                placeholder="e.g. PRIVILEGE20"
                className="w-full bg-zinc-950 border border-zinc-700 rounded px-3.5 py-2 text-xs text-white uppercase font-mono focus:outline-none focus:border-amber-400"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1">
                Discount Type
              </label>
              <select
                value={form.discountType}
                onChange={(e) => setForm({ ...form, discountType: e.target.value as any })}
                className="w-full bg-zinc-950 border border-zinc-700 rounded px-3.5 py-2 text-xs text-white focus:outline-none focus:border-amber-400 font-mono"
              >
                <option value="PERCENTAGE">Percentage Off (%)</option>
                <option value="FIXED">Fixed Dollar Amount ($)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1">
                Discount Value *
              </label>
              <input
                type="number"
                required
                step="0.01"
                value={form.discountValue}
                onChange={(e) => setForm({ ...form, discountValue: parseFloat(e.target.value) })}
                className="w-full bg-zinc-950 border border-zinc-700 rounded px-3.5 py-2 text-xs text-white focus:outline-none focus:border-amber-400 font-mono"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1">
                Minimum Cart Subtotal ($)
              </label>
              <input
                type="number"
                step="0.01"
                value={form.minimumOrderAmount || ''}
                onChange={(e) => setForm({ ...form, minimumOrderAmount: parseFloat(e.target.value) || 0 })}
                placeholder="Optional"
                className="w-full bg-zinc-950 border border-zinc-700 rounded px-3.5 py-2 text-xs text-white focus:outline-none focus:border-amber-400 font-mono"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1">
                Maximum Discount Cap ($)
              </label>
              <input
                type="number"
                step="0.01"
                value={form.maximumDiscountAmount || ''}
                onChange={(e) => setForm({ ...form, maximumDiscountAmount: parseFloat(e.target.value) || 0 })}
                placeholder="Optional"
                className="w-full bg-zinc-950 border border-zinc-700 rounded px-3.5 py-2 text-xs text-white focus:outline-none focus:border-amber-400 font-mono"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1">
                Total Usage Limit
              </label>
              <input
                type="number"
                value={form.usageLimit || ''}
                onChange={(e) => setForm({ ...form, usageLimit: parseInt(e.target.value, 10) || null })}
                placeholder="Unlimited if blank"
                className="w-full bg-zinc-950 border border-zinc-700 rounded px-3.5 py-2 text-xs text-white focus:outline-none focus:border-amber-400 font-mono"
              />
            </div>
          </div>

          <div className="flex items-center justify-end space-x-3 pt-4 border-t border-zinc-800">
            <button
              type="button"
              onClick={() => setIsAdding(false)}
              className="px-4 py-2 text-xs text-zinc-400 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2 bg-gold-gradient text-black font-bold text-xs uppercase tracking-wider rounded shadow flex items-center space-x-2 disabled:opacity-50"
            >
              {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>Save to MySQL</span>
            </button>
          </div>
        </form>
      )}

      {/* Coupons Table */}
      <div className="bg-[#0A0A0D] border border-zinc-800 rounded-lg overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-zinc-300">
            <thead className="bg-zinc-950 border-b border-zinc-800 text-[10px] uppercase tracking-wider text-zinc-500 font-mono">
              <tr>
                <th className="p-4">Coupon Code</th>
                <th className="p-4">Discount</th>
                <th className="p-4">Minimum Cart</th>
                <th className="p-4">Usage Stats</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-900 font-light">
              {loading && coupons.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-zinc-500 font-mono">
                    <Loader2 className="w-5 h-5 animate-spin mx-auto text-amber-400 mb-2" />
                    Loading promo codes from MySQL database...
                  </td>
                </tr>
              ) : coupons.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-zinc-500">
                    No promotional coupons registered in database. Click &quot;Create Promo Code&quot; above to add one.
                  </td>
                </tr>
              ) : (
                coupons.map((c) => (
                  <tr key={c.id} className="hover:bg-zinc-950/60 transition-colors">
                    <td className="p-4">
                      <span className="font-mono font-bold text-amber-300 px-2.5 py-1 bg-amber-950/40 border border-amber-500/30 rounded text-xs tracking-wider">
                        {c.code}
                      </span>
                    </td>
                    <td className="p-4 font-mono">
                      {c.discountType === 'PERCENTAGE' ? (
                        <span className="text-white font-bold">{c.discountValue}% OFF</span>
                      ) : (
                        <span className="text-white font-bold">{formatPrice(c.discountValue)} OFF</span>
                      )}
                      {c.maximumDiscountAmount && (
                        <span className="text-zinc-500 text-[10px] block">
                          Cap: {formatPrice(c.maximumDiscountAmount)}
                        </span>
                      )}
                    </td>
                    <td className="p-4 font-mono text-zinc-400">
                      {c.minimumOrderAmount ? formatPrice(c.minimumOrderAmount) : 'None (No min)'}
                    </td>
                    <td className="p-4 font-mono">
                      <span className="text-white">{c.timesUsed || 0}</span>
                      <span className="text-zinc-500 text-[10px]">
                        {' '}
                        / {c.usageLimit ? c.usageLimit : '∞'} used
                      </span>
                    </td>
                    <td className="p-4">
                      <button
                        onClick={() => handleToggle(c)}
                        className={`px-2.5 py-0.5 text-[10px] font-bold rounded transition-colors ${
                          c.isActive
                            ? 'bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-900/60'
                            : 'bg-zinc-900 border border-zinc-700 text-zinc-500 hover:bg-zinc-800'
                        }`}
                      >
                        {c.isActive ? 'Active' : 'Disabled'}
                      </button>
                    </td>
                    <td className="p-4 text-right">
                      <button
                        onClick={() => handleDelete(c)}
                        className="p-1.5 text-zinc-500 hover:text-red-400 transition-colors"
                        title="Delete coupon permanently"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
