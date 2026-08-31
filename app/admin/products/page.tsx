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
  AlertTriangle,
  Save,
  X,
  Loader2,
  RefreshCw,
  Image as ImageIcon,
  FileText,
  Coffee,
  ShieldCheck,
  ExternalLink,
  Percent,
  GripVertical,
  ArrowUp,
  ArrowDown,
  Sparkles,
  Globe,
  Lock,
  Unlock,
  Share2,
} from 'lucide-react';
import { formatPrice } from '@/lib/utils';

export default function AdminProductsPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [activeEditorTab, setActiveEditorTab] = useState<'core' | 'images' | 'formulation' | 'experience' | 'ritual' | 'lab' | 'seo'>('core');
  const [slugLocked, setSlugLocked] = useState(true);

  // Drag-and-drop & priority ordering state
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const [isReordering, setIsReordering] = useState(false);

  const [formData, setFormData] = useState<any>({
    name: '',
    slug: '',
    sku: '',
    categoryId: '',
    shortDescription: '',
    description: '',
    ingredients: '',
    benefits: '',
    usageInstructions: '',
    warnings: '',
    disclaimers: '',
    price: 48.0,
    salePrice: 42.0,
    discountPercent: 12,
    stockQuantity: 100,
    lowStockThreshold: 15,
    isPublished: true,
    isFeatured: false,
    imageUrl: '',
    image2Url: '',
    image3Url: '',
    labReportTitle: '',
    batchNumber: '',
    labSummary: '',
    labPdfUrl: '',
    seoTitle: '',
    seoDescription: '',
    metaKeywords: '',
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

  // Drag and drop & priority ordering handlers
  const handleDragStart = (index: number) => {
    setDraggedIndex(index);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === index) return;
    setDragOverIndex(index);
  };

  const handleDragLeave = () => {
    setDragOverIndex(null);
  };

  const handleDrop = (index: number) => {
    if (draggedIndex === null || draggedIndex === index) {
      setDraggedIndex(null);
      setDragOverIndex(null);
      return;
    }

    const updated = [...products];
    const [movedItem] = updated.splice(draggedIndex, 1);
    updated.splice(index, 0, movedItem);

    setProducts(updated);
    setDraggedIndex(null);
    setDragOverIndex(null);
    saveReorder(updated);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  const moveProduct = (fromIndex: number, toIndex: number) => {
    if (toIndex < 0 || toIndex >= products.length) return;
    const updated = [...products];
    const [movedItem] = updated.splice(fromIndex, 1);
    updated.splice(toIndex, 0, movedItem);
    setProducts(updated);
    saveReorder(updated);
  };

  const saveReorder = async (newProducts: any[]) => {
    try {
      setIsReordering(true);
      const res = await fetch('/api/admin/products/reorder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productIds: newProducts.map((p) => p.id) }),
      });
      const data = await res.json();
      if (data.success) {
        setStatusMsg('Formulation priority order updated. Top 4 published products are live on the homepage.');
        setTimeout(() => setStatusMsg(null), 5000);
      }
    } catch (err) {
      console.error('Failed to save priority reorder:', err);
    } finally {
      setIsReordering(false);
    }
  };

  // Compute live discount %
  const currentPrice = parseFloat(formData.price) || 0;
  const currentSalePrice = formData.salePrice ? parseFloat(formData.salePrice) : null;
  let liveDiscountPercent: number | null = null;
  if (currentPrice > 0 && currentSalePrice && currentSalePrice < currentPrice) {
    liveDiscountPercent = Math.round(((currentPrice - currentSalePrice) / currentPrice) * 100);
  }

  const handleEditClick = (prod: any) => {
    setEditingProduct(prod);
    setIsCreating(false);
    setActiveEditorTab('core');
    setSlugLocked(true);

    const img1 = prod.imageUrl || prod.images?.[0]?.url || '';
    const img2 = prod.image2Url || prod.images?.[1]?.url || '';
    const img3 = prod.image3Url || prod.images?.[2]?.url || '';

    setFormData({
      ...prod,
      imageUrl: img1,
      image2Url: img2,
      image3Url: img3,
      labReportTitle: prod.labReportTitle || `${prod.name} Official Certificate of Analysis (COA)`,
      batchNumber: prod.batchNumber || `RDD-${(prod.slug || 'LOT').toUpperCase().slice(0, 4)}-01`,
      labSummary: prod.labSummary || 'Third-party independent laboratory assayed for purity, heavy metals, and active constituents.',
      labPdfUrl: prod.labPdfUrl || '/lab-reports',
      seoTitle: prod.seoTitle || `${prod.name} | RAWdeoDRIVE™ Luxury Formulation`,
      seoDescription: prod.seoDescription || prod.shortDescription || '',
      metaKeywords: prod.metaKeywords || '',
    });
  };

  const handleCreateClick = () => {
    setEditingProduct(null);
    setIsCreating(true);
    setActiveEditorTab('core');
    setSlugLocked(false);
    setFormData({
      name: '',
      slug: '',
      sku: `RDD-FORM-${Math.floor(100 + Math.random() * 900)}`,
      categoryId: '',
      shortDescription: '',
      description: '',
      ingredients: 'Organic Roasted Chicory Root, Dandelion Root Extract, Organic Maca Root, Ashwagandha KSM-66.',
      benefits: 'An intimate botanical elixir engineered to ignite presence, physical endurance, and full-body vitality.',
      usageInstructions: 'Stir 1 full scoop into hot water or pure plant milk once or twice daily.',
      warnings: 'Consult your physician prior to use if pregnant, nursing, or taking prescription medications.',
      disclaimers: 'These statements have not been evaluated by the Food and Drug Administration. This product is not intended to diagnose, treat, cure, or prevent any disease.',
      price: 48.0,
      salePrice: 42.0,
      discountPercent: 12,
      stockQuantity: 100,
      lowStockThreshold: 15,
      isPublished: true,
      isFeatured: false,
      imageUrl: '/assets/images/s3x-cophee.png',
      image2Url: '/assets/images/s3x-hero.jpg',
      image3Url: '/assets/images/lips-left.png',
      labReportTitle: 'Certificate of Analysis (COA) - Third-Party Purity Assay',
      batchNumber: 'RDD-LOT-2026-01',
      labSummary: 'Third-party HPLC tested for heavy metals, pesticides, and residual solvents. Zero detectable contaminants.',
      labPdfUrl: '/lab-reports',
      seoTitle: '',
      seoDescription: '',
      metaKeywords: '',
    });
  };

  // Helper to auto-derive SEO fields from current product inputs
  const handleAutoGenerateSEO = () => {
    const cleanName = (formData.name || 'Luxury Formulation').trim();
    const cleanSlug = formData.slug || cleanName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const cleanExcerpt = formData.shortDescription || `${cleanName} is an artisanal luxury formulation crafted for pure vitality, clean botanicals, and high-vibration living by RAWdeoDRIVE.`;
    
    setFormData((prev: any) => ({
      ...prev,
      slug: prev.slug || cleanSlug,
      seoTitle: `${cleanName} | RAWdeoDRIVE™ Luxury Formulation`,
      seoDescription: cleanExcerpt.length > 160 ? cleanExcerpt.slice(0, 157) + '...' : cleanExcerpt,
      metaKeywords: `${cleanName.toLowerCase().replace(/™/g, '')}, ${cleanSlug}, rawdeodrive, luxury adaptogens, caffeine free, organic botanicals, wellness elixir`,
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.slug) {
      alert('Product name and slug are required.');
      return;
    }

    setSaving(true);
    setStatusMsg(null);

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
        setStatusMsg(`Formulation "${formData.name}" updated successfully.`);
      } else {
        // POST create
        const res = await fetch('/api/admin/products', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        });
        const data = await res.json();
        if (!res.ok || !data.success) throw new Error(data.error || 'Failed to create product');
        setStatusMsg(`Formulation "${formData.name}" created and published.`);
      }

      setEditingProduct(null);
      setIsCreating(false);
      await fetchProducts();
      setTimeout(() => setStatusMsg(null), 4000);
    } catch (err: any) {
      alert(err.message || 'Error saving product');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (prod: any) => {
    if (!confirm(`Are you sure you want to permanently delete formulation "${prod.name}"?`)) return;

    try {
      const res = await fetch(`/api/admin/products?id=${prod.id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Failed to delete');

      setStatusMsg(`Product "${prod.name}" removed.`);
      fetchProducts();
    } catch (err: any) {
      alert(err.message || 'Error deleting product');
    }
  };

  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="pb-6 border-b border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-2 text-[10px] uppercase tracking-[0.3em] text-amber-400 font-bold mb-1">
            <Package className="w-3.5 h-3.5" />
            <span>Catalog & Formulation Control Studio</span>
          </div>
          <h1 className="font-serif-luxury text-3xl font-black text-white">
            Formulation & Product Management
          </h1>
          <p className="text-xs text-zinc-400 font-light">
            Live database sync with Azure MySQL. Edit product image gallery, auto-calculated discount pills, formulation botanical tabs, daily rituals, and custom COA lab report links.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={fetchProducts}
            disabled={loading}
            className="px-4 py-2.5 bg-zinc-900 border border-zinc-700 hover:border-amber-400 text-zinc-300 hover:text-white text-xs rounded transition-all flex items-center space-x-2"
            title="Sync with database"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-amber-400' : ''}`} />
            <span>{loading ? 'Syncing...' : 'Sync Formulations'}</span>
          </button>
          {!isCreating && !editingProduct && (
            <button
              onClick={handleCreateClick}
              className="inline-flex items-center space-x-2 px-5 py-2.5 bg-gold-gradient text-black font-extrabold text-xs tracking-wider uppercase rounded shadow-[0_0_20px_rgba(212,175,55,0.3)] hover:brightness-110 active:scale-95 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Create Formulation</span>
            </button>
          )}
        </div>
      </div>

      {statusMsg && (
        <div className="p-4 bg-emerald-950/70 border border-emerald-500/50 rounded flex items-center space-x-3 text-xs text-emerald-300 animate-in fade-in duration-200">
          <Check className="w-4 h-4 flex-shrink-0" />
          <span>{statusMsg}</span>
          <button onClick={() => setStatusMsg(null)} className="ml-auto text-zinc-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* ================= COMPREHENSIVE FORMULATION EDITOR ================= */}
      {(isCreating || editingProduct) && (
        <div className="bg-[#0A0A0D] border-2 border-amber-500/50 rounded-lg p-6 sm:p-8 space-y-6 shadow-2xl animate-in fade-in duration-200">
          <div className="flex items-center justify-between pb-4 border-b border-zinc-800">
            <div>
              <span className="text-[10px] uppercase tracking-widest text-amber-400 font-bold block">
                {editingProduct ? 'Formulation Customization Studio' : 'New Luxury Formulation'}
              </span>
              <h2 className="font-serif-luxury text-xl font-bold text-white uppercase tracking-wider">
                {editingProduct ? `EDIT FORMULATION: ${editingProduct.name}` : 'CREATE NEW LUXURY PRODUCT'}
              </h2>
            </div>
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

          {/* Editor Category Tabs */}
          <div className="flex flex-wrap gap-2 border-b border-zinc-800 pb-3">
            {[
              { id: 'core', label: '1. Core & Pricing' },
              { id: 'images', label: '2. Product Gallery (3 Images)' },
              { id: 'formulation', label: '3. Formulation & Botanicals' },
              { id: 'experience', label: '4. Experience & Benefits' },
              { id: 'ritual', label: '5. Ritual & Preparation' },
              { id: 'lab', label: '6. Lab Tests & COA' },
              { id: 'seo', label: '7. Advanced Google SEO & SERP' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveEditorTab(tab.id as any)}
                className={`px-3.5 py-2 rounded text-xs font-semibold uppercase tracking-wider transition-all ${
                  activeEditorTab === tab.id
                    ? 'bg-amber-400 text-black font-bold shadow-[0_0_15px_rgba(212,175,55,0.4)]'
                    : 'bg-zinc-950 border border-zinc-800 text-zinc-400 hover:text-white hover:border-zinc-700'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <form onSubmit={handleSave} className="space-y-6">
            {/* ================= TAB 1: CORE & PRICING ================= */}
            {activeEditorTab === 'core' && (
              <div className="space-y-5 animate-in fade-in">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5 font-medium">
                      Product / Formulation Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      placeholder="e.g. S3X COPHEE™"
                      className="w-full bg-zinc-950 border border-zinc-700 rounded px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400 font-serif-luxury font-bold"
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
                      onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                      placeholder="e.g. s3x-cophee"
                      className="w-full bg-zinc-950 border border-zinc-700 rounded px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400 font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5 font-medium">
                      SKU (Stock Keeping Unit) *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.sku}
                      onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                      placeholder="e.g. RDD-S3X-001"
                      className="w-full bg-zinc-950 border border-zinc-700 rounded px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400 font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5 font-medium">
                      Category
                    </label>
                    <select
                      value={formData.categoryId || ''}
                      onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                      className="w-full bg-zinc-950 border border-zinc-700 rounded px-3.5 py-2.5 text-xs text-amber-300 focus:outline-none focus:border-amber-400 font-mono"
                    >
                      <option value="">Default (Luxury Formulation)</option>
                      <option value="cat_beverages">Caffeine-Free Cophee (cat_beverages)</option>
                      <option value="cat_skincare">Botanical Skincare & Oils (cat_skincare)</option>
                    </select>
                  </div>
                </div>

                {/* Pricing & Automatic Discount Pill */}
                <div className="p-4 bg-zinc-950 rounded-lg border border-zinc-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs uppercase tracking-wider text-amber-400 font-bold">
                      Pricing & Dynamic Discount Pill
                    </span>
                    {liveDiscountPercent && (
                      <span className="px-2.5 py-1 bg-amber-400 text-black font-extrabold text-[11px] tracking-widest uppercase rounded shadow animate-pulse">
                        SAVE {liveDiscountPercent}% (Auto-Calculated)
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                        className="w-full bg-zinc-900 border border-zinc-700 rounded px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400 font-mono font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1 font-medium">
                        Sale Price ($) (Optional)
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        value={formData.salePrice || ''}
                        onChange={(e) => setFormData({ ...formData, salePrice: e.target.value })}
                        placeholder="Leave blank if no sale discount"
                        className="w-full bg-zinc-900 border border-zinc-700 rounded px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400 font-mono font-bold"
                      />
                    </div>
                  </div>
                  <p className="text-[11px] text-zinc-500">
                    The &quot;SAVE X%&quot; badge is automatically computed as: <code className="text-amber-300">((Regular - Sale) / Regular) * 100</code> and rendered across product pages and shop catalogues.
                  </p>
                </div>

                {/* Stock Control */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5 font-medium">
                      Stock Units Available *
                    </label>
                    <input
                      type="number"
                      required
                      min={0}
                      value={formData.stockQuantity}
                      onChange={(e) => setFormData({ ...formData, stockQuantity: e.target.value })}
                      className="w-full bg-zinc-950 border border-zinc-700 rounded px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400 font-mono font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5 font-medium">
                      Low Stock Threshold
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={formData.lowStockThreshold}
                      onChange={(e) => setFormData({ ...formData, lowStockThreshold: e.target.value })}
                      className="w-full bg-zinc-950 border border-zinc-700 rounded px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400 font-mono"
                    />
                  </div>
                </div>

                {/* Checkboxes */}
                <div className="flex items-center space-x-6 pt-2">
                  <label className="flex items-center space-x-2 text-xs text-zinc-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.isPublished}
                      onChange={(e) => setFormData({ ...formData, isPublished: e.target.checked })}
                      className="rounded border-zinc-700 bg-zinc-950 text-amber-400"
                    />
                    <span className="font-semibold">Published on Storefront</span>
                  </label>

                  <label className="flex items-center space-x-2 text-xs text-zinc-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.isFeatured}
                      onChange={(e) => setFormData({ ...formData, isFeatured: e.target.checked })}
                      className="rounded border-zinc-700 bg-zinc-950 text-amber-400"
                    />
                    <span className="font-semibold">Featured Hero Showcase</span>
                  </label>
                </div>

                {/* Descriptions */}
                <div>
                  <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5 font-medium">
                    Short Teaser Description
                  </label>
                  <input
                    type="text"
                    value={formData.shortDescription || ''}
                    onChange={(e) => setFormData({ ...formData, shortDescription: e.target.value })}
                    placeholder="e.g. The sensual, caffeine-free instant elixir engineered for heightened sensation, presence, and vitality."
                    className="w-full bg-zinc-950 border border-zinc-700 rounded px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5 font-medium">
                    Comprehensive Overview Narrative
                  </label>
                  <textarea
                    rows={3}
                    value={formData.description || ''}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full bg-zinc-950 border border-zinc-700 rounded p-3 text-xs text-white focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>
            )}

            {/* ================= TAB 2: PRODUCT GALLERY (3 IMAGES) ================= */}
            {activeEditorTab === 'images' && (
              <div className="space-y-6 animate-in fade-in">
                <div className="p-4 bg-zinc-950 rounded-lg border border-zinc-800 space-y-4">
                  <span className="text-xs uppercase tracking-wider text-amber-400 font-bold block">
                    Product Imagery Suite (Main Showcase + 2 Extra Detail Angles)
                  </span>

                  {/* Image 1: Main Product Image */}
                  <div className="space-y-2 p-3 bg-zinc-900/50 rounded border border-zinc-800">
                    <label className="block text-xs uppercase tracking-wider text-amber-300 font-semibold">
                      1. Main Primary Product Image URL / Path *
                    </label>
                    <div className="flex items-center space-x-3">
                      <input
                        type="text"
                        value={formData.imageUrl || ''}
                        onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                        placeholder="e.g. /assets/images/s3x-cophee.png or https://cdn..."
                        className="flex-1 bg-zinc-950 border border-zinc-700 rounded px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400 font-mono"
                      />
                      <div className="relative w-14 h-14 bg-zinc-950 border border-zinc-700 rounded p-1 flex-shrink-0 flex items-center justify-center overflow-hidden">
                        <Image
                          src={formData.imageUrl || '/assets/images/s3x-cophee.png'}
                          alt="Main Preview"
                          fill
                          unoptimized
                          className="object-contain p-1"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Image 2: Secondary Detail Image */}
                  <div className="space-y-2 p-3 bg-zinc-900/50 rounded border border-zinc-800">
                    <label className="block text-xs uppercase tracking-wider text-zinc-300 font-semibold">
                      2. Secondary Detail Angle Image URL / Path (Optional)
                    </label>
                    <div className="flex items-center space-x-3">
                      <input
                        type="text"
                        value={formData.image2Url || ''}
                        onChange={(e) => setFormData({ ...formData, image2Url: e.target.value })}
                        placeholder="e.g. /assets/images/s3x-hero.jpg or https://cdn..."
                        className="flex-1 bg-zinc-950 border border-zinc-700 rounded px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400 font-mono"
                      />
                      <div className="relative w-14 h-14 bg-zinc-950 border border-zinc-700 rounded p-1 flex-shrink-0 flex items-center justify-center overflow-hidden">
                        {formData.image2Url ? (
                          <Image
                            src={formData.image2Url}
                            alt="Detail 2 Preview"
                            fill
                            unoptimized
                            className="object-contain p-1"
                          />
                        ) : (
                          <span className="text-[10px] text-zinc-600 font-mono">None</span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Image 3: Third Aesthetic Image */}
                  <div className="space-y-2 p-3 bg-zinc-900/50 rounded border border-zinc-800">
                    <label className="block text-xs uppercase tracking-wider text-zinc-300 font-semibold">
                      3. Third Aesthetic / Lifestyle Image URL / Path (Optional)
                    </label>
                    <div className="flex items-center space-x-3">
                      <input
                        type="text"
                        value={formData.image3Url || ''}
                        onChange={(e) => setFormData({ ...formData, image3Url: e.target.value })}
                        placeholder="e.g. /assets/images/lips-left.png or https://cdn..."
                        className="flex-1 bg-zinc-950 border border-zinc-700 rounded px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400 font-mono"
                      />
                      <div className="relative w-14 h-14 bg-zinc-950 border border-zinc-700 rounded p-1 flex-shrink-0 flex items-center justify-center overflow-hidden">
                        {formData.image3Url ? (
                          <Image
                            src={formData.image3Url}
                            alt="Detail 3 Preview"
                            fill
                            unoptimized
                            className="object-contain p-1"
                          />
                        ) : (
                          <span className="text-[10px] text-zinc-600 font-mono">None</span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Quick Preset Buttons */}
                  <div className="pt-2">
                    <span className="text-[10px] uppercase tracking-wider text-zinc-500 font-semibold block mb-2">
                      Quick Preset Asset Shortcuts:
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {[
                        { label: 'S3X Packshot', path: '/assets/images/s3x-cophee.png' },
                        { label: 'S3X Editorial', path: '/assets/images/s3x-hero.jpg' },
                        { label: 'Primus Packshot', path: '/assets/products/primus.png' },
                        { label: 'Face Oil', path: '/assets/products/facefully.png' },
                        { label: 'Beard Oil', path: '/assets/products/beardfully.png' },
                        { label: 'Sensual Lips Left', path: '/assets/images/lips-left.png' },
                        { label: 'Sensual Lips Red', path: '/assets/images/lips-red-right.png' },
                      ].map((preset) => (
                        <button
                          key={preset.path}
                          type="button"
                          onClick={() => setFormData({ ...formData, imageUrl: preset.path })}
                          className="px-2.5 py-1 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 hover:border-amber-400 rounded text-[10px] font-mono text-zinc-300 hover:text-white transition-colors"
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ================= TAB 3: FORMULATION & BOTANICALS ================= */}
            {activeEditorTab === 'formulation' && (
              <div className="space-y-5 animate-in fade-in">
                <div className="p-4 bg-zinc-950 rounded-lg border border-zinc-800 space-y-4">
                  <span className="text-xs uppercase tracking-wider text-amber-400 font-bold block">
                    Tab 1 on Product Page: Formulation & Botanicals
                  </span>

                  <div>
                    <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5 font-medium">
                      Full Ingredient Profile & Botanical Extracts *
                    </label>
                    <textarea
                      rows={5}
                      required
                      value={formData.ingredients || ''}
                      onChange={(e) => setFormData({ ...formData, ingredients: e.target.value })}
                      placeholder="e.g. Organic Roasted Chicory Root, Dandelion Root Extract, Organic Maca Root (Lepidium meyenii), Horny Goat Weed Extract (Epimedium), Ashwagandha KSM-66, Ceylon Cinnamon, Raw Organic Cacao, Monk Fruit Extract."
                      className="w-full bg-zinc-900 border border-zinc-700 rounded p-3 text-xs text-amber-200 focus:outline-none focus:border-amber-400 font-mono leading-relaxed"
                    />
                  </div>

                  <div>
                    <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5 font-medium">
                      FDA Disclaimers & Botanical Statements
                    </label>
                    <textarea
                      rows={2}
                      value={formData.disclaimers || ''}
                      onChange={(e) => setFormData({ ...formData, disclaimers: e.target.value })}
                      placeholder="These statements have not been evaluated by the Food and Drug Administration. This product is not intended to diagnose, treat, cure, or prevent any disease."
                      className="w-full bg-zinc-900 border border-zinc-700 rounded p-3 text-xs text-zinc-400 focus:outline-none focus:border-amber-400 italic"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* ================= TAB 4: EXPERIENCE & BENEFITS ================= */}
            {activeEditorTab === 'experience' && (
              <div className="space-y-5 animate-in fade-in">
                <div className="p-4 bg-zinc-950 rounded-lg border border-zinc-800 space-y-4">
                  <span className="text-xs uppercase tracking-wider text-amber-400 font-bold block">
                    Tab 2 on Product Page: Experience & Benefits
                  </span>

                  <div>
                    <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5 font-medium">
                      Sensory & Physiological Experience Narrative *
                    </label>
                    <textarea
                      rows={6}
                      value={formData.benefits || ''}
                      onChange={(e) => setFormData({ ...formData, benefits: e.target.value })}
                      placeholder="e.g. An intimate botanical elixir engineered to ignite presence, physical endurance, and full-body vitality. Velvet roast notes with raw dark cacao."
                      className="w-full bg-zinc-900 border border-zinc-700 rounded p-3 text-xs text-white focus:outline-none focus:border-amber-400 leading-relaxed"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* ================= TAB 5: RITUAL & PREPARATION ================= */}
            {activeEditorTab === 'ritual' && (
              <div className="space-y-5 animate-in fade-in">
                <div className="p-4 bg-zinc-950 rounded-lg border border-zinc-800 space-y-4">
                  <span className="text-xs uppercase tracking-wider text-amber-400 font-bold block">
                    Tab 3 on Product Page: Ritual & Preparation
                  </span>

                  <div>
                    <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5 font-medium">
                      The Daily Ritual & Preparation Instructions
                    </label>
                    <textarea
                      rows={4}
                      value={formData.usageInstructions || ''}
                      onChange={(e) => setFormData({ ...formData, usageInstructions: e.target.value })}
                      placeholder="e.g. Stir 1 full scoop (5g) into 8oz of near-boiling water or warm plant milk. Froth for 15 seconds for a velvety golden crema."
                      className="w-full bg-zinc-900 border border-zinc-700 rounded p-3 text-xs text-white focus:outline-none focus:border-amber-400 leading-relaxed"
                    />
                  </div>

                  <div>
                    <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5 font-medium">
                      Safety Notices & Formulation Warnings
                    </label>
                    <input
                      type="text"
                      value={formData.warnings || ''}
                      onChange={(e) => setFormData({ ...formData, warnings: e.target.value })}
                      placeholder="e.g. Notice: Consult your physician prior to use if pregnant, nursing, or taking prescription medications."
                      className="w-full bg-zinc-900 border border-zinc-700 rounded px-3.5 py-2.5 text-xs text-amber-300/90 focus:outline-none focus:border-amber-400"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* ================= TAB 6: LAB TESTS & COA ================= */}
            {activeEditorTab === 'lab' && (
              <div className="space-y-5 animate-in fade-in">
                <div className="p-4 bg-zinc-950 rounded-lg border border-zinc-800 space-y-4">
                  <span className="text-xs uppercase tracking-wider text-amber-400 font-bold block">
                    Tab 4 on Product Page: Lab Tests & Certificate of Analysis (COA)
                  </span>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5 font-medium">
                        Lab Report Assay Title
                      </label>
                      <input
                        type="text"
                        value={formData.labReportTitle || ''}
                        onChange={(e) => setFormData({ ...formData, labReportTitle: e.target.value })}
                        placeholder="e.g. Certificate of Analysis (COA) - Purity Assay"
                        className="w-full bg-zinc-900 border border-zinc-700 rounded px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400 font-semibold"
                      />
                    </div>

                    <div>
                      <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5 font-medium">
                        Lot / Batch Number
                      </label>
                      <input
                        type="text"
                        value={formData.batchNumber || ''}
                        onChange={(e) => setFormData({ ...formData, batchNumber: e.target.value })}
                        placeholder="e.g. RDD-2026-S3X-09"
                        className="w-full bg-zinc-900 border border-zinc-700 rounded px-3.5 py-2.5 text-xs text-amber-400 focus:outline-none focus:border-amber-400 font-mono"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5 font-medium">
                      Laboratory Assay Summary
                    </label>
                    <textarea
                      rows={3}
                      value={formData.labSummary || ''}
                      onChange={(e) => setFormData({ ...formData, labSummary: e.target.value })}
                      placeholder="e.g. Third-party verified HPLC assay > 99.8% active constituents. Undetectable heavy metals (Pb, As, Cd, Hg) and 0% microbial pathogens."
                      className="w-full bg-zinc-900 border border-zinc-700 rounded p-3 text-xs text-zinc-300 focus:outline-none focus:border-amber-400 leading-relaxed"
                    />
                  </div>

                  <div>
                    <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5 font-medium">
                      Custom Certificate of Analysis (COA) PDF Document URL
                    </label>
                    <div className="flex items-center space-x-3">
                      <input
                        type="text"
                        value={formData.labPdfUrl || ''}
                        onChange={(e) => setFormData({ ...formData, labPdfUrl: e.target.value })}
                        placeholder="e.g. /assets/documents/coa-sample.pdf or https://..."
                        className="flex-1 bg-zinc-900 border border-zinc-700 rounded px-3.5 py-2.5 text-xs text-amber-300 focus:outline-none focus:border-amber-400 font-mono"
                      />
                      {formData.labPdfUrl && (
                        <a
                          href={formData.labPdfUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-2.5 bg-zinc-900 border border-zinc-700 hover:border-amber-400 text-xs text-zinc-300 hover:text-white rounded flex items-center space-x-1"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>Test PDF</span>
                        </a>
                      )}
                    </div>
                    <p className="text-[11px] text-zinc-500 mt-1">
                      Provide a direct link to the Certificate of Analysis PDF or document. When clicked by customers on the product page, it will open this exact COA report.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* ================= TAB 7: ADVANCED GOOGLE SEO & SERP SIMULATOR ================= */}
            {activeEditorTab === 'seo' && (
              <div className="space-y-6 animate-in fade-in">
                {/* Live Google Search Result Simulator */}
                <div className="p-5 bg-white text-zinc-900 rounded-lg border border-zinc-300 shadow-md space-y-1.5 font-sans">
                  <div className="flex items-center justify-between text-xs text-zinc-500 mb-1">
                    <div className="flex items-center space-x-1.5">
                      <Globe className="w-3.5 h-3.5 text-blue-600" />
                      <span className="font-semibold text-zinc-700">Google Search Result Simulator (Desktop & Mobile)</span>
                    </div>
                    <span className="px-2 py-0.5 bg-zinc-100 text-zinc-600 rounded text-[10px] font-mono">Storefront Product Page</span>
                  </div>

                  <div className="text-[12px] text-[#202124] flex items-center space-x-1">
                    <span>https://rawdeodrive.com</span>
                    <span className="text-zinc-400">› products › {formData.slug || 'product-slug'}</span>
                  </div>

                  <h3 className="text-base sm:text-lg text-[#1a0dab] hover:underline font-medium line-clamp-1 cursor-pointer">
                    {formData.seoTitle || (formData.name ? `${formData.name} | RAWdeoDRIVE™ Luxury Formulation` : 'RAWdeoDRIVE™ Luxury Formulation')}
                  </h3>

                  {/* Google Rich Product Snippet Bar */}
                  <div className="flex items-center space-x-3 text-[11px] text-[#4d5156] font-mono py-0.5">
                    <span className="text-amber-600 font-bold">★ 4.9 (128 reviews)</span>
                    <span>·</span>
                    <span className="text-emerald-700 font-bold">${parseFloat(formData.salePrice || formData.price || 48).toFixed(2)}</span>
                    <span>·</span>
                    <span className="text-emerald-700 font-medium">{formData.stockQuantity > 0 ? 'In stock' : 'Pre-order'}</span>
                  </div>

                  <p className="text-xs text-[#4d5156] line-clamp-2 leading-relaxed font-light">
                    {formData.seoDescription || formData.shortDescription || 'Experience luxury botanical formulations and clean wellness elixirs crafted for full-body vitality and pure presence by RAWdeoDRIVE.'}
                  </p>
                </div>

                {/* AI / Smart SEO Assistant Quick Auto-Fill */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 bg-zinc-950 border border-amber-500/30 rounded-lg">
                  <div>
                    <div className="flex items-center space-x-2">
                      <Sparkles className="w-4 h-4 text-amber-400" />
                      <span className="text-xs font-bold text-amber-400 uppercase tracking-wider">
                        Smart SEO Assistant
                      </span>
                    </div>
                    <span className="text-[11px] text-zinc-400 font-light mt-0.5 block">
                      Auto-derive high-ranking Meta Title, Meta Description, and Search Keywords based on formulation name, category, and botanicals.
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleAutoGenerateSEO}
                    className="px-4 py-2 bg-amber-400/20 hover:bg-amber-400/30 border border-amber-400/40 text-amber-300 text-xs font-mono font-bold rounded flex items-center justify-center space-x-1.5 transition-all flex-shrink-0"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                    <span>Auto-Generate Optimal SEO</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-5">
                  {/* URL Slug Input with Lock/Unlock Toggle */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-xs uppercase tracking-wider text-zinc-400 font-medium">
                        Product URL Slug *
                      </label>
                      <button
                        type="button"
                        onClick={() => setSlugLocked(!slugLocked)}
                        className="text-[10px] text-amber-400 hover:underline flex items-center space-x-1 font-mono"
                      >
                        {slugLocked ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                        <span>{slugLocked ? 'Slug Locked' : 'Slug Unlocked (Editable)'}</span>
                      </button>
                    </div>
                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs text-zinc-500 font-mono select-none">
                        /products/
                      </span>
                      <input
                        type="text"
                        required
                        disabled={slugLocked}
                        value={formData.slug}
                        onChange={(e) => setFormData({ ...formData, slug: e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') })}
                        className="w-full bg-zinc-950 border border-zinc-700 rounded pl-24 pr-3.5 py-2.5 text-xs text-amber-300 font-mono disabled:opacity-60 focus:outline-none focus:border-amber-400"
                      />
                    </div>
                    <p className="text-[10px] text-zinc-500 mt-1 font-mono">
                      Canonical Storefront URL: https://rawdeodrive.com/products/{formData.slug || 'product-slug'}
                    </p>
                  </div>

                  {/* Meta Title */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-xs uppercase tracking-wider text-zinc-400 font-medium">
                        Meta Title (Google SEO Headline)
                      </label>
                      <span className={`text-[10px] font-mono ${(formData.seoTitle || '').length > 60 ? 'text-amber-400' : 'text-emerald-400'}`}>
                        {(formData.seoTitle || '').length} / 60 Chars (Optimal: 50–60)
                      </span>
                    </div>
                    <input
                      type="text"
                      value={formData.seoTitle || ''}
                      onChange={(e) => setFormData({ ...formData, seoTitle: e.target.value })}
                      placeholder={formData.name ? `${formData.name} | RAWdeoDRIVE™ Luxury Formulation` : 'Enter custom meta title'}
                      className="w-full bg-zinc-950 border border-zinc-700 rounded px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400 font-medium"
                    />
                    <p className="text-[10px] text-zinc-500 mt-1">
                      Displayed as the primary clickable headline on Google Search, browser tabs, and social bookmarks.
                    </p>
                  </div>

                  {/* Meta Description */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="block text-xs uppercase tracking-wider text-zinc-400 font-medium">
                        Meta Description (Google Search Snippet)
                      </label>
                      <span className={`text-[10px] font-mono ${(formData.seoDescription || '').length > 160 ? 'text-amber-400' : 'text-emerald-400'}`}>
                        {(formData.seoDescription || '').length} / 160 Chars (Optimal: 120–160)
                      </span>
                    </div>
                    <textarea
                      rows={3}
                      value={formData.seoDescription || ''}
                      onChange={(e) => setFormData({ ...formData, seoDescription: e.target.value })}
                      placeholder="Concise 120–160 character description displayed beneath the link in Google search results."
                      className="w-full bg-zinc-950 border border-zinc-700 rounded p-3 text-xs text-white focus:outline-none focus:border-amber-400 leading-relaxed"
                    />
                    <p className="text-[10px] text-zinc-500 mt-1">
                      Summarizes the formulation to maximize click-through rate from search engines and social media shares.
                    </p>
                  </div>

                  {/* Meta Keywords */}
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5 font-medium">
                      Search Keywords & Tags (Comma-separated)
                    </label>
                    <input
                      type="text"
                      value={formData.metaKeywords || ''}
                      onChange={(e) => setFormData({ ...formData, metaKeywords: e.target.value })}
                      placeholder="caffeine free coffee, adaptogenic elixir, S3X cophee, maca root, ashwagandha, rawdeodrive"
                      className="w-full bg-zinc-950 border border-zinc-700 rounded px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400 font-mono"
                    />
                    <p className="text-[10px] text-zinc-500 mt-1">
                      Used by search engine crawlers, internal catalogue search indexing, and Schema.org semantic discovery.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Bottom Actions */}
            <div className="flex items-center justify-between pt-4 border-t border-zinc-800">
              <button
                type="button"
                onClick={() => {
                  setEditingProduct(null);
                  setIsCreating(false);
                }}
                className="px-5 py-2.5 text-xs text-zinc-400 hover:text-white bg-zinc-900 border border-zinc-700 rounded"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="px-8 py-3 bg-gold-gradient text-black font-extrabold text-xs tracking-[0.2em] uppercase rounded shadow-[0_0_20px_rgba(212,175,55,0.4)] hover:brightness-110 active:scale-95 transition-all flex items-center space-x-2 disabled:opacity-50"
              >
                {saving ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>SAVING TO MYSQL...</span>
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    <span>SAVE FORMULATION CHANGES</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Product List Table with Drag-to-Sort Priority Ordering */}
      <div className="bg-[#0A0A0D] border border-zinc-800 rounded-lg overflow-hidden shadow-xl">
        <div className="p-4 border-b border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center space-x-3">
            <span className="font-serif-luxury text-base font-bold text-white uppercase tracking-wider">
              Live Product Catalogue ({products.length})
            </span>
            {isReordering && (
              <span className="inline-flex items-center space-x-1.5 px-2 py-0.5 rounded bg-amber-950/60 border border-amber-500/40 text-amber-300 text-[10px] font-mono animate-pulse">
                <Loader2 className="w-3 h-3 animate-spin" />
                <span>Saving Priority Order...</span>
              </span>
            )}
          </div>
          <div className="flex items-center space-x-2 text-xs text-amber-400/90 font-light">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Drag rows or use arrows to set priority. Top 4 published appear on Homepage.</span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-zinc-300">
            <thead className="bg-zinc-950 border-b border-zinc-800 text-[10px] uppercase tracking-wider text-zinc-500 font-mono">
              <tr>
                <th className="p-4 w-28 text-center">Priority</th>
                <th className="p-4">Formulation</th>
                <th className="p-4">SKU / Slug</th>
                <th className="p-4">Pricing & Discount</th>
                <th className="p-4">Stock Units</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-900 font-light">
              {loading && products.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-zinc-500">
                    <Loader2 className="w-5 h-5 animate-spin mx-auto text-amber-400 mb-2" />
                    Loading formulations from MySQL database...
                  </td>
                </tr>
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-zinc-500">
                    No formulations found. Click &quot;Create Formulation&quot; to add your first product.
                  </td>
                </tr>
              ) : (
                products.map((p, index) => {
                  const thumb = p.imageUrl || p.images?.[0]?.url || '/assets/images/s3x-cophee.png';
                  const isOut = (p.stockQuantity ?? 0) <= 0;
                  const isDisc = p.salePrice && p.salePrice < p.price;
                  const discountPct = p.discountPercent || (isDisc ? Math.round(((p.price - p.salePrice) / p.price) * 100) : null);
                  const isDragging = draggedIndex === index;
                  const isOver = dragOverIndex === index;
                  const isTop4 = index < 4;

                  return (
                    <tr
                      key={p.id}
                      draggable={!loading && !isReordering}
                      onDragStart={() => handleDragStart(index)}
                      onDragOver={(e) => handleDragOver(e, index)}
                      onDragLeave={handleDragLeave}
                      onDrop={() => handleDrop(index)}
                      onDragEnd={handleDragEnd}
                      className={`transition-all duration-200 cursor-grab active:cursor-grabbing ${
                        isDragging
                          ? 'opacity-30 scale-[0.99] bg-zinc-950 border-dashed border-amber-500'
                          : isOver
                          ? 'bg-amber-950/40 ring-2 ring-amber-400/80 shadow-lg'
                          : 'hover:bg-zinc-900/60'
                      }`}
                    >
                      {/* Priority Column: Drag Handle, Number, Up/Down Buttons & Top 4 Badge */}
                      <td className="p-3 text-center">
                        <div className="flex items-center justify-center space-x-1.5">
                          <div
                            className="p-1 text-zinc-500 hover:text-amber-400 cursor-grab active:cursor-grabbing"
                            title="Drag to change priority order"
                          >
                            <GripVertical className="w-4 h-4" />
                          </div>

                          <div className="flex flex-col items-center">
                            <span className={`font-mono text-xs font-bold ${isTop4 ? 'text-amber-400' : 'text-zinc-400'}`}>
                              #{index + 1}
                            </span>
                            {isTop4 && (
                              <span
                                className="px-1 py-0.2 bg-amber-400/20 border border-amber-400/40 text-amber-300 text-[8px] font-bold uppercase tracking-tighter rounded mt-0.5"
                                title="Top 4 published formulations appear on the Homepage storefront"
                              >
                                Home
                              </span>
                            )}
                          </div>

                          <div className="flex flex-col space-y-0.5 pl-1">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                moveProduct(index, index - 1);
                              }}
                              disabled={index === 0 || isReordering}
                              className="p-0.5 text-zinc-500 hover:text-amber-400 disabled:opacity-20 disabled:hover:text-zinc-500 transition-colors"
                              title="Move formulation up in priority"
                            >
                              <ArrowUp className="w-3 h-3" />
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                moveProduct(index, index + 1);
                              }}
                              disabled={index === products.length - 1 || isReordering}
                              className="p-0.5 text-zinc-500 hover:text-amber-400 disabled:opacity-20 disabled:hover:text-zinc-500 transition-colors"
                              title="Move formulation down in priority"
                            >
                              <ArrowDown className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      </td>

                      {/* Formulation Title & Thumbnail */}
                      <td className="p-4">
                        <div className="flex items-center space-x-3">
                          <div className="relative w-12 h-12 bg-zinc-950 border border-zinc-800 rounded p-1 flex-shrink-0 flex items-center justify-center">
                            <Image src={thumb} alt={p.name} fill unoptimized className="object-contain p-1" />
                          </div>
                          <div>
                            <span className="font-bold text-white block text-sm font-serif-luxury">{p.name}</span>
                            <span className="text-[10px] text-amber-400 uppercase tracking-wider font-mono">
                              {p.categoryName || 'Formulation'}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* SKU / Slug */}
                      <td className="p-4 font-mono text-zinc-400">
                        <div className="text-[11px] text-white">{p.sku}</div>
                        <div className="text-[10px] text-zinc-500">/{p.slug}</div>
                      </td>

                      {/* Pricing & Discount */}
                      <td className="p-4 font-mono">
                        <div className="flex items-center space-x-2">
                          <span className="font-bold text-amber-400">
                            {formatPrice(p.salePrice || p.price)}
                          </span>
                          {isDisc && (
                            <span className="text-zinc-500 line-through text-[11px]">
                              {formatPrice(p.price)}
                            </span>
                          )}
                        </div>
                        {discountPct && (
                          <span className="inline-block mt-1 px-1.5 py-0.5 bg-amber-400/20 border border-amber-400/40 text-amber-300 font-extrabold text-[9px] uppercase tracking-wider rounded">
                            SAVE {discountPct}%
                          </span>
                        )}
                      </td>

                      {/* Stock Units */}
                      <td className="p-4">
                        <span
                          className={`font-mono font-bold text-sm ${
                            isOut ? 'text-red-400' : p.stockQuantity <= (p.lowStockThreshold || 10) ? 'text-amber-400' : 'text-emerald-400'
                          }`}
                        >
                          {p.stockQuantity}
                        </span>
                        <span className="text-[10px] text-zinc-500 block">units in vault</span>
                      </td>

                      {/* Status */}
                      <td className="p-4">
                        <div className="flex flex-col space-y-1">
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider w-fit ${
                              isOut
                                ? 'bg-red-950/70 border border-red-500/50 text-red-400'
                                : p.isPublished
                                ? 'bg-emerald-950/70 border border-emerald-500/50 text-emerald-400'
                                : 'bg-zinc-800 text-zinc-400'
                            }`}
                          >
                            {isOut ? 'Out of Stock' : p.isPublished ? 'Published' : 'Draft'}
                          </span>
                          {p.isFeatured && (
                            <span className="px-2 py-0.5 bg-amber-950/60 border border-amber-500/40 text-amber-300 text-[9px] font-bold rounded uppercase tracking-wider w-fit">
                              Featured Showcase
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end space-x-2">
                          <Link
                            href={`/products/${p.slug}`}
                            target="_blank"
                            className="p-2 bg-zinc-900 border border-zinc-700 hover:border-amber-400 text-zinc-400 hover:text-amber-300 rounded transition-colors"
                            title="View live product page"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </Link>
                          <button
                            onClick={() => handleEditClick(p)}
                            className="px-3 py-1.5 bg-zinc-900 border border-zinc-700 hover:border-amber-400 text-zinc-200 hover:text-white rounded text-xs font-semibold flex items-center space-x-1 transition-colors"
                          >
                            <Edit2 className="w-3.5 h-3.5 text-amber-400" />
                            <span>Edit</span>
                          </button>
                          <button
                            onClick={() => handleDelete(p)}
                            className="p-2 bg-zinc-900 border border-zinc-700 hover:border-red-500 text-zinc-400 hover:text-red-400 rounded transition-colors"
                            title="Delete formulation"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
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
