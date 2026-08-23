'use client';

import React, { useState } from 'react';
import { Tag, Plus, Trash2, CheckCircle2, AlertCircle } from 'lucide-react';
import mockStore, { MockCoupon } from '@/lib/db/mockStore';

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState<MockCoupon[]>(mockStore.coupons);
  const [isAdding, setIsAdding] = useState(false);
  const [form, setForm] = useState<Partial<MockCoupon>>({
    code: '',
    discountType: 'PERCENTAGE',
    discountValue: 15,
    minimumOrderAmount: 50.0,
    maximumDiscountAmount: 30.0,
    usageLimit: 500,
    isActive: true,
  });

  const handleToggle = (id: string) => {
    const updated = coupons.map((c) => (c.id === id ? { ...c, isActive: !c.isActive } : c));
    setCoupons(updated);
    mockStore.coupons = updated;
  };

  const handleDelete = (id: string) => {
    const updated = coupons.filter((c) => c.id !== id);
    setCoupons(updated);
    mockStore.coupons = updated;
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.code) return;

    const newCoupon: MockCoupon = {
      id: `cpn_${Date.now()}`,
      code: form.code.trim().toUpperCase(),
      discountType: form.discountType || 'PERCENTAGE',
      discountValue: form.discountValue || 15,
      minimumOrderAmount: form.minimumOrderAmount,
      maximumDiscountAmount: form.maximumDiscountAmount,
      usageLimit: form.usageLimit || 1000,
      timesUsed: 0,
      isActive: true,
    };

    const updated = [newCoupon, ...coupons];
    setCoupons(updated);
    mockStore.coupons = updated;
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
            Create percentage or fixed discounts with minimum order thresholds and maximum caps.
          </p>
        </div>

        <button
          onClick={() => setIsAdding(!isAdding)}
          className="px-5 py-3 bg-gold-gradient text-black font-extrabold text-xs uppercase tracking-wider rounded flex items-center space-x-2 shadow"
        >
          <Plus className="w-4 h-4" />
          <span>{isAdding ? 'Cancel' : 'Create Promo Code'}</span>
        </button>
      </div>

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
                placeholder="e.g. VIPSUMMER20"
                className="w-full bg-zinc-950 border border-zinc-700 rounded px-3 py-2 text-xs text-amber-300 font-mono font-bold focus:outline-none focus:border-amber-400"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1">
                Discount Type *
              </label>
              <select
                value={form.discountType}
                onChange={(e) => setForm({ ...form, discountType: e.target.value as any })}
                className="w-full bg-zinc-950 border border-zinc-700 rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
              >
                <option value="PERCENTAGE">Percentage (%)</option>
                <option value="FIXED">Fixed Amount ($ USD)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1">
                Discount Value *
              </label>
              <input
                type="number"
                required
                value={form.discountValue}
                onChange={(e) => setForm({ ...form, discountValue: parseFloat(e.target.value) || 0 })}
                className="w-full bg-zinc-950 border border-zinc-700 rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400 font-mono"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1">
                Minimum Order Value ($)
              </label>
              <input
                type="number"
                value={form.minimumOrderAmount || ''}
                onChange={(e) => setForm({ ...form, minimumOrderAmount: parseFloat(e.target.value) || undefined })}
                placeholder="50.00"
                className="w-full bg-zinc-950 border border-zinc-700 rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400 font-mono"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1">
                Max Discount Cap ($)
              </label>
              <input
                type="number"
                value={form.maximumDiscountAmount || ''}
                onChange={(e) => setForm({ ...form, maximumDiscountAmount: parseFloat(e.target.value) || undefined })}
                placeholder="30.00"
                className="w-full bg-zinc-950 border border-zinc-700 rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400 font-mono"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1">
                Total Usage Limit
              </label>
              <input
                type="number"
                value={form.usageLimit || ''}
                onChange={(e) => setForm({ ...form, usageLimit: parseInt(e.target.value) || undefined })}
                placeholder="500"
                className="w-full bg-zinc-950 border border-zinc-700 rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400 font-mono"
              />
            </div>
          </div>

          <button
            type="submit"
            className="px-6 py-2.5 bg-gold-gradient text-black font-bold text-xs uppercase tracking-wider rounded"
          >
            Save & Enable Promotion
          </button>
        </form>
      )}

      {/* Coupons Table */}
      <div className="bg-[#0A0A0D] border border-zinc-800 rounded-lg overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-zinc-300">
            <thead className="bg-zinc-950 border-b border-zinc-800 text-[10px] uppercase tracking-wider text-zinc-500 font-mono">
              <tr>
                <th className="p-4">Code</th>
                <th className="p-4">Type</th>
                <th className="p-4">Discount</th>
                <th className="p-4">Min Order</th>
                <th className="p-4">Redemptions</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-900 font-light">
              {coupons.map((c) => (
                <tr key={c.id} className="hover:bg-zinc-950/60 transition-colors">
                  <td className="p-4 font-mono font-bold text-amber-300 text-sm">
                    {c.code}
                  </td>
                  <td className="p-4 uppercase text-[10px] text-zinc-400">
                    {c.discountType}
                  </td>
                  <td className="p-4 font-bold text-white">
                    {c.discountType === 'PERCENTAGE' ? `${c.discountValue}% OFF` : `$${c.discountValue} OFF`}
                  </td>
                  <td className="p-4">
                    {c.minimumOrderAmount ? `$${c.minimumOrderAmount.toFixed(2)}` : 'None'}
                  </td>
                  <td className="p-4 font-mono">
                    {c.timesUsed} / {c.usageLimit || '∞'}
                  </td>
                  <td className="p-4">
                    <button
                      onClick={() => handleToggle(c.id)}
                      className={`px-2.5 py-0.5 text-[10px] font-bold uppercase rounded ${
                        c.isActive
                          ? 'bg-emerald-950/60 border border-emerald-500/40 text-emerald-300'
                          : 'bg-zinc-900 border border-zinc-700 text-zinc-500'
                      }`}
                    >
                      {c.isActive ? 'Active' : 'Disabled'}
                    </button>
                  </td>
                  <td className="p-4 text-right">
                    <button
                      onClick={() => handleDelete(c.id)}
                      className="p-1.5 text-zinc-500 hover:text-red-400"
                      title="Delete code"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
