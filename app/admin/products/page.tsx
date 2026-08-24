'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  Package,
  Plus,
  Edit2,
  Trash2,
  Check,
  Eye,
  Sparkles,
  AlertTriangle,
  Save,
  X,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import { formatPrice } from '@/lib/utils';

export default function AdminProductsPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const [formData, setFormData] = useState<any>({
    name: '',
    slug: '',
    sku: '',
    shortDescription: '',
    description: '',
    ingredients: '',
    benefits: '',
    usageInstructions: '',
    warnings: '',
    disclaimers: '',
    price: 48.0,
    salePrice: undefined,
    discountPercent: undefined,
    stockQuantity: 0,
    lowStockThreshold: 15,
    isPublished: true,
    isFeatured: false,
  });

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/admin/products');
      const data = await res.json();
      if (data.success && Array.isArray(data.products)) {
        setProducts(data.products);
      }
    } catch (err) {
      console.error('Failed to load products:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleEditClick = (prod: any) => {
    setEditingProduct(prod);
    const resolvedUrl = prod.imageUrl || prod.images?.[0]?.url || '';
    setFormData({
      ...prod,
      imageUrl: resolvedUrl,
    });
    setIsCreating(false);
  };

  const handleCreateClick = () => {
    setEditingProduct(null);
    setIsCreating(true);
    setFormData({
      name: '',
      slug: '',
      sku: `RDD-NEW-${Math.floor(100 + Math.random() * 900)}`,
      shortDescription: '',
      description: '',
      ingredients: '',
      benefits: '',
      usageInstructions: '',
      warnings: 'Consult your physician prior to use if pregnant or nursing.',
      disclaimers: 'These statements have not been evaluated by the FDA.',
      price: 48.0,
      salePrice: 42.0,
      discountPercent: 12,
      stockQuantity: 0,
      lowStockThreshold: 15,
      isPublished: true,
      isFeatured: false,
      imageUrl: '',
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.slug) {
      alert('Product name and slug are required.');
      return;
    }

    setSaving(true);
    try {
      if (editingProduct) {
        // PUT update
        const res = await fetch('/api/admin/products', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: editingProduct.id, ...formData }),
        });
        const data = await res.json();
        if (!res.ok || !data.success) throw new Error(data.error || 'Failed to update product');
        setStatusMsg(`Product "${formData.name}" updated successfully.`);
      } else {
        // POST create
        const res = await fetch('/api/admin/products', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        });
        const data = await res.json();
        if (!res.ok || !data.success) throw new Error(data.error || 'Failed to create product');
        setStatusMsg(`Product "${formData.name}" created and published.`);
      }

      setEditingProduct(null);
      setIsCreating(false);
      await fetchProducts();
      setTimeout(() => setStatusMsg(null), 3000);
    } catch (err: any) {
      alert(err.message || 'Error saving product');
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
            <Package className="w-3.5 h-3.5" />
            <span>Catalog & Formulation Control</span>
          </div>
          <h1 className="font-serif-luxury text-3xl font-black text-white">
            Formulation & Product Management
          </h1>
          <p className="text-xs text-zinc-400 font-light">
            Live database sync with Azure MySQL. Adjust pricing, inventory allocations, botanical descriptions, and publication status.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={fetchProducts}
            disabled={loading}
            className="p-2 bg-zinc-900 border border-zinc-700 hover:border-amber-400 text-zinc-300 text-xs rounded transition-colors"
            title="Sync with database"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
          {!isCreating && !editingProduct && (
            <button
              onClick={handleCreateClick}
              className="inline-flex items-center space-x-2 px-5 py-2.5 bg-gold-gradient text-black font-extrabold text-xs tracking-wider uppercase rounded-sm shadow-[0_0_20px_rgba(212,175,55,0.3)] hover:brightness-110 active:scale-95 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Create Formulation</span>
            </button>
          )}
        </div>
      </div>

      {statusMsg && (
        <div className="p-3.5 bg-emerald-950/60 border border-emerald-500/40 rounded flex items-center space-x-2 text-xs text-emerald-300 animate-in fade-in duration-200">
          <Check className="w-4 h-4 flex-shrink-0" />
          <span>{statusMsg}</span>
        </div>
      )}

      {/* Editor Modal / Drawer */}
      {(isCreating || editingProduct) && (
        <div className="bg-[#0C0C0E] border border-amber-500/40 rounded-lg p-6 sm:p-8 space-y-6 shadow-2xl animate-in fade-in duration-200">
          <div className="flex items-center justify-between pb-4 border-b border-zinc-800">
            <h2 className="font-serif-luxury text-xl font-bold text-amber-400 uppercase tracking-wider">
              {editingProduct ? `Edit Formulation: ${editingProduct.name}` : 'New Luxury Formulation'}
            </h2>
            <button
              onClick={() => {
                setEditingProduct(null);
                setIsCreating(false);
              }}
              className="text-zinc-400 hover:text-white p-1"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSave} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1 font-medium">
                  Product / Formulation Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. S3X COPHEE™"
                  className="w-full bg-zinc-950 border border-zinc-700 rounded px-3.5 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1 font-medium">
                  URL Slug *
                </label>
                <input
                  type="text"
                  required
                  value={formData.slug}
                  onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                  placeholder="e.g. s3x-cophee"
                  className="w-full bg-zinc-950 border border-zinc-700 rounded px-3.5 py-2 text-xs text-white focus:outline-none focus:border-amber-400 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1 font-medium">
                  SKU (Stock Keeping Unit) *
                </label>
                <input
                  type="text"
                  required
                  value={formData.sku}
                  onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                  placeholder="e.g. RDD-S3X-001"
                  className="w-full bg-zinc-950 border border-zinc-700 rounded px-3.5 py-2 text-xs text-white focus:outline-none focus:border-amber-400 font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1 font-medium">
                    Regular Price ($) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    className="w-full bg-zinc-950 border border-zinc-700 rounded px-3.5 py-2 text-xs text-white focus:outline-none focus:border-amber-400 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1 font-medium">
                    Sale Price ($)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.salePrice || ''}
                    onChange={(e) => setFormData({ ...formData, salePrice: e.target.value })}
                    className="w-full bg-zinc-950 border border-zinc-700 rounded px-3.5 py-2 text-xs text-white focus:outline-none focus:border-amber-400 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1 font-medium">
                    Stock Units Available *
                  </label>
                  <input
                    type="number"
                    required
                    value={formData.stockQuantity}
                    onChange={(e) => setFormData({ ...formData, stockQuantity: e.target.value })}
                    className="w-full bg-zinc-950 border border-zinc-700 rounded px-3.5 py-2 text-xs text-white focus:outline-none focus:border-amber-400 font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1 font-medium">
                    Low Stock Threshold
                  </label>
                  <input
                    type="number"
                    value={formData.lowStockThreshold}
                    onChange={(e) => setFormData({ ...formData, lowStockThreshold: e.target.value })}
                    className="w-full bg-zinc-950 border border-zinc-700 rounded px-3.5 py-2 text-xs text-white focus:outline-none focus:border-amber-400 font-mono"
                  />
                </div>
              </div>

              {/* Custom Image URL / Path */}
              <div className="md:col-span-2">
                <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1 font-medium">
                  Custom Product Image URL / Path
                </label>
                <div className="flex items-center space-x-3">
                  <input
                    type="text"
                    value={formData.imageUrl || ''}
                    onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                    placeholder="e.g. /assets/products/beardfully.png or https://..."
                    className="flex-1 bg-zinc-950 border border-zinc-700 rounded px-3.5 py-2 text-xs text-white focus:outline-none focus:border-amber-400 font-mono"
                  />
                  <div className="relative w-12 h-12 bg-zinc-950 border border-zinc-800 rounded p-1 flex-shrink-0 flex items-center justify-center">
                    <Image
                      src={
                        formData.imageUrl ||
                        (formData.slug?.includes('beard') ? '/assets/products/beardfully.png' : null) ||
                        (formData.slug?.includes('face') || formData.slug?.includes('radiance') ? '/assets/products/facefully.png' : null) ||
                        (formData.slug?.includes('primus') ? '/assets/products/primus.png' : null) ||
                        (formData.slug?.includes('s3x') ? '/assets/images/s3x-cophee.png' : null) ||
                        `/assets/products/${formData.slug || 's3x'}.png` ||
                        '/assets/images/s3x-cophee.png'
                      }
                      alt="Preview"
                      fill
                      className="object-contain"
                    />
                  </div>
                </div>
                <p className="text-[10px] text-zinc-500 mt-1 font-mono">
                  Tip: Use <code className="text-amber-300">/assets/products/beardfully.png</code>, <code className="text-amber-300">/assets/products/facefully.png</code>, <code className="text-amber-300">/assets/products/primus.png</code>, <code className="text-amber-300">/assets/images/s3x-cophee.png</code>, or paste any custom CDN image URL.
                </p>
              </div>

              <div className="flex items-center space-x-6 pt-2 md:col-span-2">
                <label className="flex items-center space-x-2 text-xs text-zinc-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.isPublished}
                    onChange={(e) => setFormData({ ...formData, isPublished: e.target.checked })}
                    className="rounded border-zinc-700 bg-zinc-950 text-amber-400"
                  />
                  <span>Published on Store</span>
                </label>

                <label className="flex items-center space-x-2 text-xs text-zinc-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.isFeatured}
                    onChange={(e) => setFormData({ ...formData, isFeatured: e.target.checked })}
                    className="rounded border-zinc-700 bg-zinc-950 text-amber-400"
                  />
                  <span>Featured Hero Highlight</span>
                </label>
              </div>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1 font-medium">
                Short Teaser Description
              </label>
              <input
                type="text"
                value={formData.shortDescription}
                onChange={(e) => setFormData({ ...formData, shortDescription: e.target.value })}
                className="w-full bg-zinc-950 border border-zinc-700 rounded px-3.5 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1 font-medium">
                Comprehensive Description
              </label>
              <textarea
                rows={3}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full bg-zinc-950 border border-zinc-700 rounded px-3.5 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
              />
            </div>

            <div className="flex items-center justify-end space-x-3 pt-4 border-t border-zinc-800">
              <button
                type="button"
                onClick={() => {
                  setEditingProduct(null);
                  setIsCreating(false);
                }}
                className="px-4 py-2 text-xs text-zinc-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2.5 bg-gold-gradient text-black font-bold text-xs tracking-wider uppercase rounded shadow hover:brightness-110 flex items-center space-x-2 disabled:opacity-50"
              >
                {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Save to Database</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Product List Table */}
      <div className="bg-[#0A0A0D] border border-zinc-800 rounded-lg overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-zinc-300">
            <thead className="bg-zinc-950 border-b border-zinc-800 text-[10px] uppercase tracking-wider text-zinc-500 font-mono">
              <tr>
                <th className="p-4">Formulation</th>
                <th className="p-4">SKU</th>
                <th className="p-4">Pricing</th>
                <th className="p-4">Stock Units</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-900 font-light">
              {loading && products.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-zinc-500">
                    <Loader2 className="w-5 h-5 animate-spin mx-auto text-amber-400 mb-2" />
                    Loading formulations from MySQL database...
                  </td>
                </tr>
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-zinc-500">
                    No formulations found. Click &quot;Create Formulation&quot; to add your first product.
                  </td>
                </tr>
              ) : (
                products.map((p) => {
                  const thumb =
                    p.imageUrl ||
                    p.images?.[0]?.url ||
                    (p.slug?.includes('beard') ? '/assets/products/beardfully.png' : null) ||
                    (p.slug?.includes('face') || p.slug?.includes('radiance') ? '/assets/products/facefully.png' : null) ||
                    (p.slug?.includes('primus') ? '/assets/products/primus.png' : null) ||
                    '/assets/images/s3x-cophee.png';
                  return (
                    <tr key={p.id} className="hover:bg-zinc-950/60 transition-colors">
                      <td className="p-4">
                        <div className="flex items-center space-x-3">
                          <div className="relative w-10 h-10 bg-zinc-950 border border-zinc-800 rounded p-1 flex-shrink-0">
                            <Image src={thumb} alt={p.name} fill className="object-contain" />
                          </div>
                          <div>
                            <strong className="text-sm font-bold text-white font-serif-luxury block">
                              {p.name}
                            </strong>
                            <span className="text-[10px] text-zinc-500 font-mono">/{p.slug}</span>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 font-mono font-semibold text-zinc-300">
                        {p.sku}
                      </td>
                      <td className="p-4 font-mono">
                        {p.salePrice ? (
                          <div className="space-x-1.5">
                            <span className="font-bold text-amber-400">{formatPrice(p.salePrice)}</span>
                            <span className="line-through text-zinc-600 text-[10px]">{formatPrice(p.price)}</span>
                          </div>
                        ) : (
                          <span className="font-bold text-white">{formatPrice(p.price)}</span>
                        )}
                      </td>
                      <td className="p-4 font-mono font-bold">
                        {p.stockQuantity === 0 ? (
                          <span className="text-red-400">0 (Out of Stock)</span>
                        ) : (
                          <span className="text-white">{p.stockQuantity}</span>
                        )}
                      </td>
                      <td className="p-4">
                        <div className="flex items-center space-x-2">
                          <span
                            className={`px-2 py-0.5 text-[10px] font-bold rounded ${
                              p.isPublished
                                ? 'bg-emerald-950/60 border border-emerald-500/40 text-emerald-300'
                                : 'bg-zinc-900 border border-zinc-700 text-zinc-500'
                            }`}
                          >
                            {p.isPublished ? 'Published' : 'Draft'}
                          </span>
                          {p.isFeatured && (
                            <span className="px-2 py-0.5 bg-amber-950/60 border border-amber-500/40 text-amber-300 text-[10px] font-bold rounded">
                              Featured
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end space-x-2">
                          <Link
                            href={`/products/${p.slug}`}
                            target="_blank"
                            className="p-1.5 text-zinc-400 hover:text-white"
                            title="View on store"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </Link>
                          <button
                            onClick={() => handleEditClick(p)}
                            className="p-1.5 text-amber-400 hover:text-amber-300"
                            title="Edit product"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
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
