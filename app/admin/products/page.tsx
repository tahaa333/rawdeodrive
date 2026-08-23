'use client';

import React, { useState } from 'react';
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
} from 'lucide-react';
import mockStore, { MockProduct } from '@/lib/db/mockStore';
import { formatPrice } from '@/lib/utils';

export default function AdminProductsPage() {
  const [products, setProducts] = useState<MockProduct[]>(mockStore.products);
  const [editingProduct, setEditingProduct] = useState<MockProduct | null>(null);
  const [isCreating, setIsCreating] = useState(false);

  const [formData, setFormData] = useState<Partial<MockProduct>>({
    name: '',
    slug: '',
    sku: '',
    categoryId: 'cat_beverages',
    categoryName: 'Caffeine-Free Instant Cophee',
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
    stockQuantity: 100,
    lowStockThreshold: 15,
    isPublished: true,
    isFeatured: false,
    seoTitle: '',
    seoDescription: '',
  });

  const handleEditClick = (prod: MockProduct) => {
    setEditingProduct(prod);
    setFormData({ ...prod });
    setIsCreating(false);
  };

  const handleCreateClick = () => {
    setEditingProduct(null);
    setIsCreating(true);
    setFormData({
      id: `prod_${Date.now()}`,
      name: '',
      slug: '',
      sku: `RDD-NEW-${Math.floor(100 + Math.random() * 900)}`,
      categoryId: 'cat_beverages',
      categoryName: 'Caffeine-Free Instant Cophee',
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
      stockQuantity: 100,
      lowStockThreshold: 15,
      isPublished: true,
      isFeatured: false,
      images: [
        { id: `img_${Date.now()}`, url: '/assets/images/s3x-cophee.png', altText: 'Product thumbnail', isThumbnail: true },
      ],
      seoTitle: '',
      seoDescription: '',
    });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.slug) {
      alert('Product name and slug are required.');
      return;
    }

    if (editingProduct) {
      // Update existing
      const updated = products.map((p) =>
        p.id === editingProduct.id ? ({ ...p, ...formData } as MockProduct) : p
      );
      setProducts(updated);
      mockStore.products = updated;
      alert(`Product "${formData.name}" updated successfully.`);
    } else {
      // Create new
      const newProd = {
        ...formData,
        id: formData.id || `prod_${Date.now()}`,
        images: formData.images || [
          { id: `img_${Date.now()}`, url: '/assets/images/s3x-cophee.png', altText: formData.name || '', isThumbnail: true },
        ],
      } as MockProduct;
      const updated = [newProd, ...products];
      setProducts(updated);
      mockStore.products = updated;
      alert(`Product "${formData.name}" created and published.`);
    }

    setEditingProduct(null);
    setIsCreating(false);
  };

  const handleDelete = (id: string) => {
    if (confirm('Are you sure you want to archive/delete this formulation?')) {
      const updated = products.filter((p) => p.id !== id);
      setProducts(updated);
      mockStore.products = updated;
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
            Manage SKU specifications, live prices, discount offers, ingredients, and SEO meta tags.
          </p>
        </div>

        <button
          onClick={handleCreateClick}
          className="px-5 py-3 bg-gold-gradient text-black font-extrabold text-xs uppercase tracking-wider rounded-sm shadow hover:brightness-110 flex items-center space-x-2"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Formulation</span>
        </button>
      </div>

      {/* Editor Modal / Panel */}
      {(editingProduct || isCreating) && (
        <form
          onSubmit={handleSave}
          className="bg-[#0A0A0D] border border-amber-500/40 rounded-lg p-6 sm:p-8 space-y-6 shadow-2xl animate-in fade-in"
        >
          <div className="flex items-center justify-between pb-4 border-b border-zinc-800">
            <h2 className="font-serif-luxury text-xl font-bold text-gold-gradient uppercase tracking-wider">
              {editingProduct ? `Edit: ${editingProduct.name}` : 'New Product Formulation'}
            </h2>
            <button
              type="button"
              onClick={() => {
                setEditingProduct(null);
                setIsCreating(false);
              }}
              className="p-1 text-zinc-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <div>
              <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5 font-medium">
                Product Name *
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
              <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5 font-medium">
                URL Slug *
              </label>
              <input
                type="text"
                required
                value={formData.slug}
                onChange={(e) => setFormData({ ...formData, slug: e.target.value.toLowerCase().replace(/\s+/g, '-') })}
                placeholder="s3x-cophee"
                className="w-full bg-zinc-950 border border-zinc-700 rounded px-3.5 py-2 text-xs text-white focus:outline-none focus:border-amber-400 font-mono"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5 font-medium">
                SKU Reference *
              </label>
              <input
                type="text"
                required
                value={formData.sku}
                onChange={(e) => setFormData({ ...formData, sku: e.target.value.toUpperCase() })}
                placeholder="RDD-S3X-001"
                className="w-full bg-zinc-950 border border-zinc-700 rounded px-3.5 py-2 text-xs text-white focus:outline-none focus:border-amber-400 font-mono"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5 font-medium">
                Base Price ($ USD) *
              </label>
              <input
                type="number"
                step="0.01"
                required
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) || 0 })}
                className="w-full bg-zinc-950 border border-zinc-700 rounded px-3.5 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5 font-medium">
                Sale / Privilege Price ($ USD)
              </label>
              <input
                type="number"
                step="0.01"
                value={formData.salePrice || ''}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    salePrice: e.target.value ? parseFloat(e.target.value) : undefined,
                  })
                }
                placeholder="Leave blank if no discount"
                className="w-full bg-zinc-950 border border-zinc-700 rounded px-3.5 py-2 text-xs text-amber-300 focus:outline-none focus:border-amber-400"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5 font-medium">
                Stock Quantity *
              </label>
              <input
                type="number"
                required
                value={formData.stockQuantity}
                onChange={(e) => setFormData({ ...formData, stockQuantity: parseInt(e.target.value) || 0 })}
                className="w-full bg-zinc-950 border border-zinc-700 rounded px-3.5 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
              />
            </div>

            <div className="sm:col-span-2 lg:col-span-3">
              <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5 font-medium">
                Short Tagline / Overview
              </label>
              <input
                type="text"
                value={formData.shortDescription}
                onChange={(e) => setFormData({ ...formData, shortDescription: e.target.value })}
                placeholder="The sensual, caffeine-free instant elixir engineered for heightened sensation..."
                className="w-full bg-zinc-950 border border-zinc-700 rounded px-3.5 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
              />
            </div>

            <div className="sm:col-span-2 lg:col-span-3">
              <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5 font-medium">
                Full Description & Narrative
              </label>
              <textarea
                rows={3}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full bg-zinc-950 border border-zinc-700 rounded p-3 text-xs text-white focus:outline-none focus:border-amber-400"
              />
            </div>

            <div className="sm:col-span-2 lg:col-span-3">
              <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5 font-medium">
                Botanical Ingredients Breakdown
              </label>
              <textarea
                rows={2}
                value={formData.ingredients}
                onChange={(e) => setFormData({ ...formData, ingredients: e.target.value })}
                placeholder="Organic Roasted Chicory Root, Dandelion Root Extract, Organic Maca Root..."
                className="w-full bg-zinc-950 border border-zinc-700 rounded p-3 text-xs text-white focus:outline-none focus:border-amber-400"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5 font-medium">
                SEO Meta Title
              </label>
              <input
                type="text"
                value={formData.seoTitle}
                onChange={(e) => setFormData({ ...formData, seoTitle: e.target.value })}
                placeholder="S3X COPHEE™ | RAWdeoDRIVE™"
                className="w-full bg-zinc-950 border border-zinc-700 rounded px-3.5 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5 font-medium">
                Category
              </label>
              <select
                value={formData.categoryId}
                onChange={(e) => {
                  const catName = e.target.value === 'cat_beverages' ? 'Caffeine-Free Instant Cophee' : 'Botanical Skincare & Oils';
                  setFormData({ ...formData, categoryId: e.target.value, categoryName: catName });
                }}
                className="w-full bg-zinc-950 border border-zinc-700 rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
              >
                <option value="cat_beverages">Caffeine-Free Instant Cophee</option>
                <option value="cat_skincare">Botanical Skincare & Oils</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end space-x-3 pt-4 border-t border-zinc-800">
            <button
              type="button"
              onClick={() => {
                setEditingProduct(null);
                setIsCreating(false);
              }}
              className="px-5 py-2.5 bg-zinc-900 border border-zinc-700 text-zinc-300 text-xs font-bold uppercase tracking-wider rounded"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 bg-gold-gradient text-black font-extrabold text-xs uppercase tracking-wider rounded shadow flex items-center space-x-2"
            >
              <Save className="w-4 h-4" />
              <span>Save Formulation</span>
            </button>
          </div>
        </form>
      )}

      {/* Products Table */}
      <div className="bg-[#0A0A0D] border border-zinc-800 rounded-lg overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-zinc-300">
            <thead className="bg-zinc-950 border-b border-zinc-800 text-[10px] uppercase tracking-wider text-zinc-500 font-mono">
              <tr>
                <th className="p-4">Image</th>
                <th className="p-4">Name & Category</th>
                <th className="p-4">SKU</th>
                <th className="p-4">Price</th>
                <th className="p-4">Stock</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-900 font-light">
              {products.map((prod) => {
                const thumb = prod.images[0]?.url || '/assets/images/s3x-cophee.png';
                const isLowStock = prod.stockQuantity <= prod.lowStockThreshold;

                return (
                  <tr key={prod.id} className="hover:bg-zinc-950/60 transition-colors">
                    <td className="p-4">
                      <div className="relative w-12 h-14 bg-zinc-900 rounded p-1 border border-zinc-800 flex-shrink-0">
                        <Image src={thumb} alt={prod.name} fill className="object-contain" />
                      </div>
                    </td>
                    <td className="p-4">
                      <strong className="text-sm font-bold text-white font-serif-luxury block">
                        {prod.name}
                      </strong>
                      <span className="text-[10px] text-zinc-500 uppercase tracking-wider">
                        {prod.categoryName}
                      </span>
                    </td>
                    <td className="p-4 font-mono font-semibold text-zinc-300">
                      {prod.sku}
                    </td>
                    <td className="p-4">
                      <div className="font-bold text-amber-400">
                        {formatPrice(prod.salePrice || prod.price)}
                      </div>
                      {prod.salePrice && (
                        <span className="text-[10px] text-zinc-500 line-through">
                          {formatPrice(prod.price)}
                        </span>
                      )}
                    </td>
                    <td className="p-4">
                      <div className="flex items-center space-x-2">
                        <span
                          className={`font-mono font-bold ${
                            prod.stockQuantity === 0
                              ? 'text-red-400'
                              : isLowStock
                              ? 'text-amber-400'
                              : 'text-emerald-400'
                          }`}
                        >
                          {prod.stockQuantity} units
                        </span>
                        {isLowStock && (
                          <span title="Low stock threshold reached">
                            <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="p-4">
                      <span className="px-2.5 py-0.5 bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 text-[10px] uppercase font-bold rounded">
                        Published
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end space-x-2">
                        <button
                          onClick={() => handleEditClick(prod)}
                          className="p-2 bg-zinc-900 border border-zinc-700 hover:border-amber-400 text-zinc-300 hover:text-amber-400 rounded transition-colors"
                          title="Edit product"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <Link
                          href={`/products/${prod.slug}`}
                          target="_blank"
                          className="p-2 bg-zinc-900 border border-zinc-700 hover:border-amber-400 text-zinc-300 hover:text-amber-400 rounded transition-colors"
                          title="View on Storefront"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </Link>
                        <button
                          onClick={() => handleDelete(prod.id)}
                          className="p-2 bg-zinc-900 border border-zinc-700 hover:border-red-400 text-zinc-500 hover:text-red-400 rounded transition-colors"
                          title="Delete product"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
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
