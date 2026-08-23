'use client';

import React, { useState } from 'react';
import { Boxes, AlertTriangle, Plus, Minus, CheckCircle2 } from 'lucide-react';
import mockStore, { MockProduct } from '@/lib/db/mockStore';

export default function AdminInventoryPage() {
  const [products, setProducts] = useState<MockProduct[]>(mockStore.products);

  const handleStockAdjust = (id: string, delta: number) => {
    const updated = products.map((p) => {
      if (p.id === id) {
        const newStock = Math.max(0, p.stockQuantity + delta);
        return { ...p, stockQuantity: newStock };
      }
      return p;
    });
    setProducts(updated);
    mockStore.products = updated;
  };

  return (
    <div className="space-y-10">
      <div className="pb-6 border-b border-zinc-800">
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
              {products.map((p) => {
                const isLow = p.stockQuantity <= p.lowStockThreshold;
                const isOut = p.stockQuantity === 0;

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
                      <span className="text-base font-mono font-bold text-white">
                        {p.stockQuantity}
                      </span>
                    </td>
                    <td className="p-4 font-mono text-zinc-400">
                      {p.lowStockThreshold} units
                    </td>
                    <td className="p-4">
                      {isOut ? (
                        <span className="px-2.5 py-0.5 bg-red-950/60 border border-red-500/40 text-red-300 text-[10px] font-bold rounded">
                          Out of Stock
                        </span>
                      ) : isLow ? (
                        <span className="px-2.5 py-0.5 bg-amber-950/60 border border-amber-500/40 text-amber-300 text-[10px] font-bold rounded flex items-center space-x-1 w-fit">
                          <AlertTriangle className="w-3 h-3" />
                          <span>Low Stock Warning</span>
                        </span>
                      ) : (
                        <span className="px-2.5 py-0.5 bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 text-[10px] font-bold rounded">
                          Optimal
                        </span>
                      )}
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end space-x-2">
                        <button
                          onClick={() => handleStockAdjust(p.id, -10)}
                          className="px-2.5 py-1 bg-zinc-900 border border-zinc-700 hover:border-amber-400 text-xs font-mono rounded"
                          title="Decrease 10 units"
                        >
                          -10
                        </button>
                        <button
                          onClick={() => handleStockAdjust(p.id, -1)}
                          className="p-1 bg-zinc-900 border border-zinc-700 hover:border-amber-400 text-xs rounded"
                          title="Decrease 1 unit"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleStockAdjust(p.id, +1)}
                          className="p-1 bg-zinc-900 border border-zinc-700 hover:border-amber-400 text-xs rounded"
                          title="Increase 1 unit"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleStockAdjust(p.id, +10)}
                          className="px-2.5 py-1 bg-zinc-900 border border-zinc-700 hover:border-amber-400 text-xs font-mono rounded"
                          title="Increase 10 units"
                        >
                          +10
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
