'use client';

import React, { useState, useEffect } from 'react';
import { Boxes, AlertTriangle, Plus, Minus, CheckCircle2, Loader2, RefreshCw } from 'lucide-react';

interface InventoryProduct {
  id: string;
  name: string;
  slug: string;
  sku: string;
  stockQuantity: number;
  lowStockThreshold: number;
  price: number;
  salePrice?: number | null;
  categoryName: string;
  isPublished: boolean;
}

export default function AdminInventoryPage() {
  const [products, setProducts] = useState<InventoryProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const fetchInventory = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/admin/inventory');
      const data = await res.json();
      if (data.success && Array.isArray(data.products)) {
        setProducts(data.products);
      }
    } catch (err) {
      console.error('Failed to load inventory from DB:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInventory();
  }, []);

  const handleStockAdjust = async (id: string, delta: number) => {
    const targetProduct = products.find((p) => p.id === id);
    if (!targetProduct) return;

    const newStock = Math.max(0, targetProduct.stockQuantity + delta);

    // Optimistic UI update
    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, stockQuantity: newStock } : p))
    );
    setUpdatingId(id);

    try {
      const res = await fetch('/api/admin/inventory', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId: id, stockDelta: delta }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to update stock');
      }

      setStatusMsg(`Stock updated for ${targetProduct.name} (Now: ${newStock} units)`);
      setTimeout(() => setStatusMsg(null), 3000);
    } catch (err: any) {
      console.error('Stock adjustment error:', err);
      // Revert on error
      await fetchInventory();
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDirectSet = async (id: string, value: string) => {
    const num = parseInt(value, 10);
    if (isNaN(num) || num < 0) return;

    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, stockQuantity: num } : p))
    );
    setUpdatingId(id);

    try {
      const res = await fetch('/api/admin/inventory', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId: id, stockQuantity: num }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to set stock');
      }

      setStatusMsg(`Inventory set to ${num} units`);
      setTimeout(() => setStatusMsg(null), 3000);
    } catch (err) {
      console.error('Direct set error:', err);
      await fetchInventory();
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-zinc-800 gap-4">
        <div>
          <div className="inline-flex items-center space-x-2 text-[10px] uppercase tracking-[0.3em] text-amber-400 font-bold mb-1">
            <Boxes className="w-3.5 h-3.5" />
            <span>Stock & Warehousing Telemetry</span>
          </div>
          <h1 className="font-serif-luxury text-3xl font-black text-white">
            Inventory Control Console
          </h1>
          <p className="text-xs text-zinc-400 font-light">
            Monitor real-time warehouse inventory, adjust stock reserves, and manage automated reorder thresholds.
          </p>
        </div>

        <button
          onClick={fetchInventory}
          disabled={loading}
          className="inline-flex items-center space-x-2 px-4 py-2 bg-zinc-900 border border-zinc-700 hover:border-amber-400 text-zinc-300 text-xs font-mono rounded transition-colors self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Sync Stock</span>
        </button>
      </div>

      {statusMsg && (
        <div className="p-3 bg-emerald-950/60 border border-emerald-500/40 rounded flex items-center space-x-2 text-xs text-emerald-300 animate-in fade-in duration-200">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          <span>{statusMsg}</span>
        </div>
      )}

      <div className="bg-[#0A0A0D] border border-zinc-800 rounded-lg overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-zinc-300">
            <thead className="bg-zinc-950 border-b border-zinc-800 text-[10px] uppercase tracking-wider text-zinc-500 font-mono">
              <tr>
                <th className="p-4">Formulation Name</th>
                <th className="p-4">SKU</th>
                <th className="p-4">Units Available</th>
                <th className="p-4">Low-Stock Alert Level</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Quick Stock Adjustment</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-900 font-light">
              {loading && products.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-zinc-500 font-mono">
                    <Loader2 className="w-5 h-5 animate-spin mx-auto text-amber-400 mb-2" />
                    Connecting to live inventory vault...
                  </td>
                </tr>
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-zinc-500">
                    No formulation products registered in database.
                  </td>
                </tr>
              ) : (
                products.map((p) => {
                  const isLow = p.stockQuantity > 0 && p.stockQuantity <= p.lowStockThreshold;
                  const isOut = p.stockQuantity === 0;
                  const isBusy = updatingId === p.id;

                  return (
                    <tr key={p.id} className="hover:bg-zinc-950/60 transition-colors">
                      <td className="p-4">
                        <strong className="text-sm font-bold text-white font-serif-luxury block">
                          {p.name}
                        </strong>
                        <span className="text-[10px] text-zinc-500">{p.categoryName}</span>
                      </td>
                      <td className="p-4 font-mono font-semibold text-zinc-300">
                        {p.sku}
                      </td>
                      <td className="p-4">
                        <div className="flex items-center space-x-2">
                          <input
                            type="number"
                            min="0"
                            value={p.stockQuantity}
                            onChange={(e) => handleDirectSet(p.id, e.target.value)}
                            className="w-20 bg-zinc-950 border border-zinc-700 rounded px-2.5 py-1 text-sm font-mono font-bold text-white focus:outline-none focus:border-amber-400"
                          />
                          {isBusy && <Loader2 className="w-3.5 h-3.5 animate-spin text-amber-400" />}
                        </div>
                      </td>
                      <td className="p-4 font-mono text-zinc-400">
                        {p.lowStockThreshold} units
                      </td>
                      <td className="p-4">
                        {isOut ? (
                          <span className="px-2.5 py-0.5 bg-red-950/60 border border-red-500/40 text-red-300 text-[10px] font-bold rounded">
                            Out of Stock (0)
                          </span>
                        ) : isLow ? (
                          <span className="px-2.5 py-0.5 bg-amber-950/60 border border-amber-500/40 text-amber-300 text-[10px] font-bold rounded flex items-center space-x-1 w-fit">
                            <AlertTriangle className="w-3 h-3" />
                            <span>Low Stock ({p.stockQuantity})</span>
                          </span>
                        ) : (
                          <span className="px-2.5 py-0.5 bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 text-[10px] font-bold rounded">
                            Optimal ({p.stockQuantity})
                          </span>
                        )}
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end space-x-1.5">
                          <button
                            onClick={() => handleStockAdjust(p.id, -10)}
                            disabled={isBusy || p.stockQuantity <= 0}
                            className="px-2.5 py-1 bg-zinc-900 border border-zinc-700 hover:border-amber-400 text-xs font-mono rounded disabled:opacity-30"
                            title="Decrease 10 units"
                          >
                            -10
                          </button>
                          <button
                            onClick={() => handleStockAdjust(p.id, -1)}
                            disabled={isBusy || p.stockQuantity <= 0}
                            className="p-1 bg-zinc-900 border border-zinc-700 hover:border-amber-400 rounded disabled:opacity-30"
                            title="Decrease 1 unit"
                          >
                            <Minus className="w-3.5 h-3.5 text-zinc-300" />
                          </button>
                          <button
                            onClick={() => handleStockAdjust(p.id, 1)}
                            disabled={isBusy}
                            className="p-1 bg-zinc-900 border border-zinc-700 hover:border-amber-400 rounded disabled:opacity-30"
                            title="Increase 1 unit"
                          >
                            <Plus className="w-3.5 h-3.5 text-zinc-300" />
                          </button>
                          <button
                            onClick={() => handleStockAdjust(p.id, 10)}
                            disabled={isBusy}
                            className="px-2.5 py-1 bg-zinc-900 border border-zinc-700 hover:border-amber-400 text-xs font-mono rounded disabled:opacity-30"
                            title="Increase 10 units"
                          >
                            +10
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
