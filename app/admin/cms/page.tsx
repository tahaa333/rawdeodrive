'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  FileEdit,
  Plus,
  Save,
  Edit2,
  Trash2,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Sparkles,
  Image as ImageIcon,
  ExternalLink,
  Eye,
  Check,
  X,
  Layers,
  ArrowRight,
} from 'lucide-react';
import { HeroSlideData } from '@/lib/services/CMSService';

function resolvePreviewImage(assetPath?: string, customUrl?: string): { url: string; source: 'asset' | 'custom' | 'default' } {
  const cleanAsset = (assetPath || '').trim();
  const cleanCustom = (customUrl || '').trim();

  if (cleanAsset) {
    if (cleanAsset.startsWith('http://') || cleanAsset.startsWith('https://') || cleanAsset.startsWith('/')) {
      return { url: cleanAsset, source: 'asset' };
    }
    if (cleanAsset.startsWith('assets/')) {
      return { url: `/${cleanAsset}`, source: 'asset' };
    }
    if (cleanAsset.includes('beard') || cleanAsset.includes('face') || cleanAsset.includes('primus') || cleanAsset.includes('s3x')) {
      return { url: `/assets/products/${cleanAsset}`, source: 'asset' };
    }
    return { url: `/assets/images/${cleanAsset}`, source: 'asset' };
  }

  if (cleanCustom) {
    return { url: cleanCustom, source: 'custom' };
  }

  return { url: '/assets/images/gold-logo.png', source: 'default' };
}

export default function AdminCMSPage() {
  const [slides, setSlides] = useState<HeroSlideData[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingSlide, setEditingSlide] = useState<HeroSlideData | null>(null);
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Form State
  const [form, setForm] = useState<{
    id?: string;
    title: string;
    subtitle: string;
    tagline: string;
    description: string;
    assetPath: string;
    customUrl: string;
    ctaText: string;
    ctaUrl: string;
    secondaryCtaText: string;
    secondaryCtaUrl: string;
    displayOrder: number;
    isActive: boolean;
  }>({
    title: '',
    subtitle: '',
    tagline: '',
    description: '',
    assetPath: '',
    customUrl: '',
    ctaText: 'SHOP NOW',
    ctaUrl: '/shop',
    secondaryCtaText: 'OUR PHILOSOPHY',
    secondaryCtaUrl: '/about',
    displayOrder: 1,
    isActive: true,
  });

  const fetchSlides = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/admin/cms');
      const data = await res.json();
      if (data.success && Array.isArray(data.slides)) {
        setSlides(data.slides);
      }
    } catch (err) {
      console.error('Failed to load slides:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSlides();
  }, []);

  const handleEdit = (slide: HeroSlideData) => {
    setIsAddingNew(false);
    setEditingSlide(slide);

    const isHttp = slide.imageUrl.startsWith('http://') || slide.imageUrl.startsWith('https://');
    setForm({
      id: slide.id,
      title: slide.title,
      subtitle: slide.subtitle || '',
      tagline: slide.tagline || '',
      description: slide.description || '',
      assetPath: isHttp ? '' : slide.imageUrl,
      customUrl: isHttp ? slide.imageUrl : '',
      ctaText: slide.ctaText || 'SHOP NOW',
      ctaUrl: slide.ctaUrl || '/shop',
      secondaryCtaText: slide.secondaryCtaText || '',
      secondaryCtaUrl: slide.secondaryCtaUrl || '',
      displayOrder: slide.displayOrder,
      isActive: slide.isActive !== false,
    });
  };

  const handleAddNew = () => {
    setEditingSlide(null);
    setIsAddingNew(true);
    setForm({
      id: undefined,
      title: '',
      subtitle: '',
      tagline: '',
      description: '',
      assetPath: '',
      customUrl: '',
      ctaText: 'EXPLORE COLLECTION',
      ctaUrl: '/shop',
      secondaryCtaText: 'LEARN MORE',
      secondaryCtaUrl: '/about',
      displayOrder: slides.length + 1,
      isActive: true,
    });
  };

  const handleCancelForm = () => {
    setEditingSlide(null);
    setIsAddingNew(false);
  };

  const handleSaveSlide = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title) {
      setStatusMsg({ type: 'error', text: 'Slide Headline Title is required.' });
      return;
    }

    setIsSaving(true);
    setStatusMsg(null);

    const resolved = resolvePreviewImage(form.assetPath, form.customUrl);

    try {
      const payload = {
        id: form.id,
        title: form.title,
        subtitle: form.subtitle,
        tagline: form.tagline,
        description: form.description,
        imageUrl: resolved.url,
        ctaText: form.ctaText,
        ctaUrl: form.ctaUrl,
        secondaryCtaText: form.secondaryCtaText,
        secondaryCtaUrl: form.secondaryCtaUrl,
        displayOrder: form.displayOrder,
        isActive: form.isActive,
      };

      const res = await fetch('/api/admin/cms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to save slide.');
      }

      setStatusMsg({ type: 'success', text: data.message || `Slide "${form.title}" saved successfully!` });
      handleCancelForm();
      fetchSlides();
    } catch (err: any) {
      setStatusMsg({ type: 'error', text: err.message || 'Error saving slide' });
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleActive = async (slide: HeroSlideData) => {
    try {
      const res = await fetch('/api/admin/cms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...slide,
          isActive: !slide.isActive,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Failed to toggle status');

      fetchSlides();
      setStatusMsg({
        type: 'success',
        text: `Slide "${slide.title}" status changed to ${!slide.isActive ? 'Active' : 'Disabled'}.`,
      });
    } catch (err: any) {
      alert(err.message || 'Error updating status');
    }
  };

  const handleDelete = async (slide: HeroSlideData) => {
    if (!confirm(`Are you sure you want to permanently delete slide "${slide.title}" from the carousel?`)) return;

    try {
      const res = await fetch(`/api/admin/cms?id=${slide.id}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Failed to delete slide');

      fetchSlides();
      if (editingSlide?.id === slide.id) {
        handleCancelForm();
      }
      setStatusMsg({ type: 'success', text: `Slide "${slide.title}" deleted from MySQL.` });
    } catch (err: any) {
      alert(err.message || 'Error deleting slide');
    }
  };

  const preview = resolvePreviewImage(form.assetPath, form.customUrl);

  return (
    <div className="space-y-10">
      {/* Header */}
      <div className="pb-6 border-b border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-2 text-[10px] uppercase tracking-[0.3em] text-amber-400 font-bold mb-1">
            <FileEdit className="w-3.5 h-3.5" />
            <span>Editorial Content Management System</span>
          </div>
          <h1 className="font-serif-luxury text-3xl font-black text-white">
            Homepage Hero & Carousel CMS
          </h1>
          <p className="text-xs text-zinc-400 font-light">
            Live database control for homepage carousel slides, copy narratives, CTA destinations, and custom image URLs.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <Link
            href="/admin/faq-testimonials"
            className="px-3.5 py-2.5 bg-zinc-900 border border-zinc-700 hover:border-amber-400 text-amber-300 text-xs rounded transition-all flex items-center space-x-2"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>FAQs & Testimonials</span>
          </Link>

          <button
            onClick={fetchSlides}
            disabled={loading}
            className="px-4 py-2.5 bg-zinc-900 border border-zinc-700 hover:border-amber-400 text-zinc-300 hover:text-white text-xs rounded transition-all flex items-center space-x-2"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-amber-400' : ''}`} />
            <span>{loading ? 'Syncing...' : 'Sync Live Slides'}</span>
          </button>

          <button
            onClick={handleAddNew}
            className="px-4 py-2.5 bg-gold-gradient text-black font-extrabold text-xs uppercase tracking-wider rounded shadow hover:brightness-110 flex items-center space-x-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Add Slide</span>
          </button>
        </div>
      </div>

      {/* Notifications */}
      {statusMsg && (
        <div
          className={`p-4 rounded border flex items-center space-x-3 text-xs ${
            statusMsg.type === 'success'
              ? 'bg-emerald-950/70 border-emerald-500/50 text-emerald-300'
              : 'bg-red-950/70 border-red-500/50 text-red-300'
          }`}
        >
          {statusMsg.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 flex-shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
          )}
          <span>{statusMsg.text}</span>
          <button
            onClick={() => setStatusMsg(null)}
            className="ml-auto text-zinc-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Edit / Add Slide Form Modal Card */}
      {(editingSlide || isAddingNew) && (
        <form
          onSubmit={handleSaveSlide}
          className="bg-[#0A0A0D] border-2 border-amber-500/50 rounded-lg p-6 sm:p-8 space-y-6 shadow-2xl animate-in fade-in duration-300"
        >
          <div className="flex justify-between items-center pb-4 border-b border-zinc-800">
            <div>
              <span className="text-[10px] uppercase tracking-widest text-amber-400 font-bold block">
                {isAddingNew ? 'Create New Slide' : 'Slide Telemetry Editor'}
              </span>
              <h3 className="font-serif-luxury text-xl font-bold text-white uppercase tracking-wider">
                {isAddingNew ? 'NEW CAROUSEL SLIDE' : `EDITING SLIDE: ${form.title || 'Untitled'}`}
              </h3>
            </div>
            <button
              type="button"
              onClick={handleCancelForm}
              className="px-3 py-1.5 bg-zinc-900 border border-zinc-700 hover:border-zinc-500 rounded text-xs text-zinc-300 hover:text-white transition-colors"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left: Text & URL inputs (8 cols) */}
            <div className="lg:col-span-8 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5 font-medium">
                    Slide Headline Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="e.g. S3X COPHEE™"
                    className="w-full bg-zinc-950 border border-zinc-700 rounded px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400 font-serif-luxury font-bold"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5 font-medium">
                    Subtitle / Sub-headline
                  </label>
                  <input
                    type="text"
                    value={form.subtitle}
                    onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                    placeholder="e.g. Sensual Botanical Awakening"
                    className="w-full bg-zinc-950 border border-zinc-700 rounded px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5 font-medium">
                  Tagline Statement
                </label>
                <input
                  type="text"
                  value={form.tagline}
                  onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                  placeholder="e.g. 100% Caffeine-Free Instant Tonic"
                  className="w-full bg-zinc-950 border border-zinc-700 rounded px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5 font-medium">
                  Slide Body Narrative
                </label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="An experience to savour. A pleasure to return to. A quietly bold, exhilarating elevation of everyday intimacy, presence, and full-body vitality."
                  className="w-full bg-zinc-950 border border-zinc-700 rounded p-3 text-xs text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5 font-medium">
                    Primary CTA Button Text
                  </label>
                  <input
                    type="text"
                    value={form.ctaText}
                    onChange={(e) => setForm({ ...form, ctaText: e.target.value })}
                    placeholder="SHOP S3X COPHEE"
                    className="w-full bg-zinc-950 border border-zinc-700 rounded px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400 font-medium"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5 font-medium">
                    Primary CTA Destination URL
                  </label>
                  <input
                    type="text"
                    value={form.ctaUrl}
                    onChange={(e) => setForm({ ...form, ctaUrl: e.target.value })}
                    placeholder="/products/s3x-cophee"
                    className="w-full bg-zinc-950 border border-zinc-700 rounded px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5 font-medium">
                    Secondary CTA Text (Optional)
                  </label>
                  <input
                    type="text"
                    value={form.secondaryCtaText}
                    onChange={(e) => setForm({ ...form, secondaryCtaText: e.target.value })}
                    placeholder="VIEW DETAILS"
                    className="w-full bg-zinc-950 border border-zinc-700 rounded px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5 font-medium">
                    Secondary CTA URL (Optional)
                  </label>
                  <input
                    type="text"
                    value={form.secondaryCtaUrl}
                    onChange={(e) => setForm({ ...form, secondaryCtaUrl: e.target.value })}
                    placeholder="/about"
                    className="w-full bg-zinc-950 border border-zinc-700 rounded px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400 font-mono"
                  />
                </div>
              </div>

              {/* IMAGE SELECTION & CUSTOM URL SECTION */}
              <div className="p-4 bg-zinc-950 rounded-lg border border-zinc-800 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs uppercase tracking-wider text-amber-400 font-bold flex items-center space-x-1.5">
                    <ImageIcon className="w-4 h-4" />
                    <span>Slide Imagery Configuration</span>
                  </span>
                  <span className="text-[10px] text-zinc-500 font-mono">Hierarchy: Asset Path &gt; Custom URL</span>
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1 font-medium">
                    Slide Media Asset Path (Local Asset)
                  </label>
                  <input
                    type="text"
                    value={form.assetPath}
                    onChange={(e) => setForm({ ...form, assetPath: e.target.value })}
                    placeholder="/assets/images/s3x-cophee.png (leave empty to use Custom URL)"
                    className="w-full bg-zinc-900 border border-zinc-700 rounded px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400 font-mono"
                  />
                  <span className="text-[11px] text-zinc-500 mt-1 block">
                    Preloaded options: <code className="text-amber-300">/assets/images/gold-logo.png</code>, <code className="text-amber-300">/assets/images/s3x-cophee.png</code>, <code className="text-amber-300">/assets/images/primus.png</code>, <code className="text-amber-300">beardfully.png</code>
                  </span>
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1 font-medium flex items-center justify-between">
                    <span>Custom Image URL (Any Web URL / CDN)</span>
                    <span className="text-[10px] text-amber-400/90 font-mono">Used if Asset Path is empty</span>
                  </label>
                  <input
                    type="url"
                    value={form.customUrl}
                    onChange={(e) => setForm({ ...form, customUrl: e.target.value })}
                    placeholder="https://images.unsplash.com/... or https://your-cdn.com/image.jpg"
                    className="w-full bg-zinc-900 border border-zinc-700 rounded px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400 font-mono"
                  />
                  <p className="text-[11px] text-zinc-400 mt-1">
                    Paste any direct web image URL (JPG, PNG, WebP, SVG). If the Asset Path above is empty, the carousel will immediately render this custom URL.
                  </p>
                </div>

                {/* Quick Presets */}
                <div className="pt-2 border-t border-zinc-800">
                  <span className="text-[10px] uppercase tracking-wider text-zinc-500 font-semibold block mb-2">
                    Quick Preset Shortcuts:
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { label: 'Gold Emblem', path: '/assets/images/gold-logo.png' },
                      { label: 'S3X Cophee', path: '/assets/images/s3x-cophee.png' },
                      { label: 'Primus SPC', path: '/assets/images/primus.png' },
                      { label: 'Face Oil', path: '/assets/products/facefully.png' },
                      { label: 'Beard Oil', path: '/assets/products/beardfully.png' },
                    ].map((preset) => (
                      <button
                        key={preset.path}
                        type="button"
                        onClick={() => setForm({ ...form, assetPath: preset.path, customUrl: '' })}
                        className="px-2.5 py-1 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 hover:border-amber-400/60 rounded text-[10px] font-mono text-zinc-300 hover:text-white transition-colors"
                      >
                        {preset.label}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => setForm({ ...form, assetPath: '' })}
                      className="px-2.5 py-1 bg-amber-950/40 border border-amber-500/40 rounded text-[10px] font-mono text-amber-300 hover:bg-amber-950/70 transition-colors"
                    >
                      Clear Asset Path (Use Custom URL)
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5 font-medium">
                    Display Order Index
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={form.displayOrder}
                    onChange={(e) => setForm({ ...form, displayOrder: parseInt(e.target.value) || 0 })}
                    className="w-full bg-zinc-950 border border-zinc-700 rounded px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400 font-mono"
                  />
                </div>

                <div className="flex items-center space-x-3 pt-6">
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.isActive}
                      onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-zinc-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-zinc-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-400"></div>
                    <span className="ml-3 text-xs uppercase tracking-wider font-bold text-zinc-300">
                      {form.isActive ? 'Active on Carousel' : 'Disabled (Hidden)'}
                    </span>
                  </label>
                </div>
              </div>
            </div>

            {/* Right: Live Visual Preview Card (4 cols) */}
            <div className="lg:col-span-4 space-y-4">
              <div className="p-4 bg-zinc-950 rounded-lg border border-amber-500/30 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] uppercase tracking-widest text-amber-400 font-bold flex items-center space-x-1.5">
                    <Eye className="w-3.5 h-3.5" />
                    <span>Live Slide Preview</span>
                  </span>
                  <span className="px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase bg-zinc-900 text-zinc-400 border border-zinc-800">
                    Source: {preview.source}
                  </span>
                </div>

                <div className="relative w-full h-48 bg-[#050505] rounded border border-zinc-800 flex items-center justify-center p-3 overflow-hidden group">
                  <div className="absolute inset-0 bg-gradient-to-tr from-amber-500/10 via-transparent to-amber-300/10 rounded-lg pointer-events-none" />
                  <Image
                    src={preview.url}
                    alt={form.title || 'Slide preview'}
                    fill
                    unoptimized
                    className="object-contain p-2 drop-shadow-[0_0_20px_rgba(212,175,55,0.3)] transition-transform duration-300 group-hover:scale-105"
                  />
                </div>

                <div className="space-y-1.5 text-xs">
                  <h4 className="font-serif-luxury text-base font-bold text-gold-gradient line-clamp-1">
                    {form.title || 'Slide Headline Title'}
                  </h4>
                  {form.subtitle && (
                    <p className="text-[11px] font-serif-luxury text-amber-200 line-clamp-1">{form.subtitle}</p>
                  )}
                  {form.tagline && (
                    <p className="text-[10px] uppercase tracking-widest text-zinc-400 line-clamp-1 font-semibold">{form.tagline}</p>
                  )}
                  <p className="text-[11px] text-zinc-400 line-clamp-2 font-light leading-relaxed">
                    {form.description || 'Slide body description text...'}
                  </p>

                  <div className="pt-2">
                    <div className="px-3 py-1.5 bg-gold-gradient text-black font-extrabold text-[10px] tracking-wider uppercase rounded text-center">
                      {form.ctaText || 'SHOP NOW'}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-zinc-800 flex items-center justify-between">
            <button
              type="button"
              onClick={handleCancelForm}
              className="px-5 py-2.5 bg-zinc-900 border border-zinc-700 text-zinc-300 hover:text-white text-xs rounded"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={isSaving}
              className="px-8 py-3.5 bg-gold-gradient text-black font-extrabold text-xs tracking-[0.2em] uppercase rounded shadow-[0_0_20px_rgba(212,175,55,0.4)] hover:brightness-110 active:scale-95 transition-all flex items-center space-x-2 disabled:opacity-50"
            >
              {isSaving ? (
                <span>SAVING TO MYSQL DATABASE...</span>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>SAVE SLIDE CHANGES</span>
                </>
              )}
            </button>
          </div>
        </form>
      )}

      {/* Hero Slides Display Grid */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="font-serif-luxury text-xl font-bold text-white uppercase tracking-wider flex items-center space-x-2">
            <Layers className="w-5 h-5 text-amber-400" />
            <span>Active Hero Slides ({slides.length})</span>
          </h2>
          <span className="text-xs text-zinc-400 font-light">
            Reorder or edit slides to adjust homepage display sequence.
          </span>
        </div>

        {slides.length === 0 && !loading ? (
          <div className="p-12 bg-[#0A0A0D] border border-zinc-800 rounded-lg text-center space-y-4">
            <ImageIcon className="w-8 h-8 text-zinc-600 mx-auto" />
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">No Hero Slides Configured</h3>
            <p className="text-xs text-zinc-500 max-w-md mx-auto">
              Click the button below to initialize and create your first homepage carousel slide.
            </p>
            <button
              onClick={handleAddNew}
              className="px-6 py-2.5 bg-gold-gradient text-black font-extrabold text-xs uppercase tracking-wider rounded"
            >
              Add First Slide
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {slides.map((slide, idx) => {
              const isEditingThis = editingSlide?.id === slide.id;
              const isCustom = slide.imageUrl.startsWith('http://') || slide.imageUrl.startsWith('https://');

              return (
                <div
                  key={slide.id}
                  className={`bg-[#0C0C0E] border rounded-lg p-6 space-y-4 flex flex-col justify-between transition-all duration-300 ${
                    isEditingThis
                      ? 'border-amber-400 shadow-[0_0_25px_rgba(212,175,55,0.25)]'
                      : 'border-zinc-800 hover:border-amber-500/40'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center space-x-2">
                        <span className="text-[10px] uppercase font-mono px-2 py-0.5 bg-zinc-900 text-amber-400 rounded border border-zinc-800">
                          Slide #{idx + 1}
                        </span>
                        {isCustom && (
                          <span className="text-[9px] uppercase font-mono px-1.5 py-0.5 bg-blue-950 text-blue-300 rounded border border-blue-800">
                            Custom URL
                          </span>
                        )}
                      </div>
                      <button
                        onClick={() => handleToggleActive(slide)}
                        className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded border transition-colors ${
                          slide.isActive
                            ? 'bg-emerald-950/70 border-emerald-500/50 text-emerald-400 hover:bg-emerald-900/50'
                            : 'bg-zinc-900 border-zinc-700 text-zinc-500 hover:text-white'
                        }`}
                        title="Click to toggle active status"
                      >
                        {slide.isActive ? 'Active' : 'Disabled'}
                      </button>
                    </div>

                    <div className="relative w-full h-40 bg-zinc-950 rounded border border-zinc-800 flex items-center justify-center p-3 overflow-hidden">
                      <Image
                        src={slide.imageUrl}
                        alt={slide.title}
                        fill
                        unoptimized
                        className="object-contain p-2 drop-shadow-[0_0_15px_rgba(212,175,55,0.2)]"
                      />
                    </div>

                    <div>
                      <h3 className="font-serif-luxury text-base font-bold text-white line-clamp-1">
                        {slide.title}
                      </h3>
                      {slide.subtitle && (
                        <p className="text-[11px] font-serif-luxury text-amber-200/90 line-clamp-1 mt-0.5">
                          {slide.subtitle}
                        </p>
                      )}
                      {slide.tagline && (
                        <p className="text-[10px] uppercase tracking-wider text-zinc-400 line-clamp-1 mt-0.5">
                          {slide.tagline}
                        </p>
                      )}
                      <p className="text-xs text-zinc-400 line-clamp-2 mt-1.5 font-light leading-relaxed">
                        {slide.description}
                      </p>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-zinc-800 space-y-3">
                    <div className="flex justify-between items-center text-[11px]">
                      <span className="text-amber-400 font-mono truncate max-w-[180px]">
                        {slide.ctaText} → {slide.ctaUrl}
                      </span>
                      <span className="text-zinc-500 text-[10px] font-mono">Order: {slide.displayOrder}</span>
                    </div>

                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleEdit(slide)}
                        className="flex-1 py-1.5 bg-zinc-900 border border-zinc-700 hover:border-amber-400 text-xs font-semibold rounded text-zinc-300 hover:text-white transition-colors flex items-center justify-center space-x-1"
                      >
                        <Edit2 className="w-3.5 h-3.5 text-amber-400" />
                        <span>Edit</span>
                      </button>

                      <button
                        onClick={() => handleDelete(slide)}
                        className="p-1.5 bg-zinc-900 border border-zinc-700 hover:border-red-500 text-zinc-400 hover:text-red-400 rounded transition-colors"
                        title="Delete slide"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
