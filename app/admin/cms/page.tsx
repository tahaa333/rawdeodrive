'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { FileEdit, Plus, Save, Edit2, Trash2, Check, Sparkles, Image as ImageIcon } from 'lucide-react';
import mockStore, { MockHeroSlide } from '@/lib/db/mockStore';

export default function AdminCMSPage() {
  const [slides, setSlides] = useState<MockHeroSlide[]>(mockStore.heroSlides);
  const [editingSlide, setEditingSlide] = useState<MockHeroSlide | null>(null);

  const [form, setForm] = useState<Partial<MockHeroSlide>>({
    title: '',
    subtitle: '',
    tagline: '',
    description: '',
    imageUrl: '',
    ctaText: 'SHOP NOW',
    ctaUrl: '/shop',
    secondaryCtaText: 'OUR PHILOSOPHY',
    secondaryCtaUrl: '/about',
    isActive: true,
  });

  const handleEdit = (slide: MockHeroSlide) => {
    setEditingSlide(slide);
    setForm({ ...slide });
  };

  const handleSaveSlide = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title) return;

    if (editingSlide) {
      const updated = slides.map((s) =>
        s.id === editingSlide.id ? ({ ...s, ...form } as MockHeroSlide) : s
      );
      setSlides(updated);
      mockStore.heroSlides = updated;
      alert(`Hero slide "${form.title}" updated.`);
    } else {
      const newSlide: MockHeroSlide = {
        id: `slide_${Date.now()}`,
        title: form.title || 'RAWdeoDRIVE™',
        subtitle: form.subtitle || '',
        tagline: form.tagline || '',
        description: form.description || '',
        imageUrl: form.imageUrl || '/assets/images/hero1.png',
        ctaText: form.ctaText || 'SHOP NOW',
        ctaUrl: form.ctaUrl || '/shop',
        secondaryCtaText: form.secondaryCtaText,
        secondaryCtaUrl: form.secondaryCtaUrl,
        displayOrder: slides.length + 1,
        isActive: true,
      };
      const updated = [...slides, newSlide];
      setSlides(updated);
      mockStore.heroSlides = updated;
      alert(`New hero slide added to homepage carousel.`);
    }

    setEditingSlide(null);
  };

  return (
    <div className="space-y-10">
      <div className="pb-6 border-b border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-2 text-[10px] uppercase tracking-[0.3em] text-amber-400 font-bold mb-1">
            <FileEdit className="w-3.5 h-3.5" />
            <span>Editorial Content Management System</span>
          </div>
          <h1 className="font-serif-luxury text-3xl font-black text-white">
            Homepage Hero & Editorial CMS
          </h1>
          <p className="text-xs text-zinc-400 font-light">
            Edit live hero slides, headlines, promotional banners, and campaign showcases dynamically.
          </p>
        </div>
      </div>

      {/* Hero Slides Editor */}
      <div className="space-y-6">
        <h2 className="font-serif-luxury text-xl font-bold text-white uppercase tracking-wider">
          Homepage 3-Slide Carousel Manager
        </h2>

        {editingSlide && (
          <form
            onSubmit={handleSaveSlide}
            className="bg-[#0A0A0D] border border-amber-500/40 rounded-lg p-6 sm:p-8 space-y-4 shadow-2xl animate-in fade-in"
          >
            <div className="flex justify-between items-center pb-3 border-b border-zinc-800">
              <h3 className="font-serif-luxury text-lg font-bold text-gold-gradient uppercase tracking-wider">
                Editing Slide: {editingSlide.title}
              </h3>
              <button
                type="button"
                onClick={() => setEditingSlide(null)}
                className="text-xs text-zinc-400 hover:text-white"
              >
                Cancel
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1">
                  Slide Headline Title *
                </label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full bg-zinc-950 border border-zinc-700 rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400 font-serif-luxury font-bold"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1">
                  Subtitle / Sub-headline
                </label>
                <input
                  type="text"
                  value={form.subtitle}
                  onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                  className="w-full bg-zinc-950 border border-zinc-700 rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1">
                  Tagline Statement
                </label>
                <input
                  type="text"
                  value={form.tagline}
                  onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                  className="w-full bg-zinc-950 border border-zinc-700 rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1">
                  Slide Body Narrative
                </label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full bg-zinc-950 border border-zinc-700 rounded p-3 text-xs text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1">
                  Primary CTA Button Text
                </label>
                <input
                  type="text"
                  value={form.ctaText}
                  onChange={(e) => setForm({ ...form, ctaText: e.target.value })}
                  className="w-full bg-zinc-950 border border-zinc-700 rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1">
                  Primary CTA Destination URL
                </label>
                <input
                  type="text"
                  value={form.ctaUrl}
                  onChange={(e) => setForm({ ...form, ctaUrl: e.target.value })}
                  className="w-full bg-zinc-950 border border-zinc-700 rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1">
                  Slide Media Asset Path
                </label>
                <input
                  type="text"
                  value={form.imageUrl}
                  onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                  className="w-full bg-zinc-950 border border-zinc-700 rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400 font-mono"
                />
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                className="px-6 py-2.5 bg-gold-gradient text-black font-extrabold text-xs uppercase tracking-wider rounded"
              >
                Save Slide Changes
              </button>
            </div>
          </form>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {slides.map((slide, idx) => (
            <div
              key={slide.id}
              className="bg-[#0C0C0E] border border-zinc-800 hover:border-amber-500/40 rounded-lg p-6 space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] uppercase font-mono px-2 py-0.5 bg-zinc-900 text-amber-400 rounded">
                    Slide #{idx + 1}
                  </span>
                  <span className="text-[10px] text-emerald-400 font-bold uppercase">
                    {slide.isActive ? 'Active' : 'Disabled'}
                  </span>
                </div>

                <div className="relative w-full h-36 bg-zinc-950 rounded border border-zinc-800 flex items-center justify-center p-2">
                  <Image src={slide.imageUrl} alt={slide.title} fill className="object-contain p-2" />
                </div>

                <div>
                  <h3 className="font-serif-luxury text-base font-bold text-white line-clamp-1">
                    {slide.title}
                  </h3>
                  <p className="text-xs text-zinc-400 line-clamp-2 mt-1 font-light">
                    {slide.description}
                  </p>
                </div>
              </div>

              <div className="pt-3 border-t border-zinc-800 flex justify-between items-center text-xs">
                <span className="text-amber-400 font-mono text-[11px]">{slide.ctaText} → {slide.ctaUrl}</span>
                <button
                  onClick={() => handleEdit(slide)}
                  className="px-3 py-1 bg-zinc-900 border border-zinc-700 hover:border-amber-400 text-xs font-semibold rounded text-zinc-300 hover:text-white"
                >
                  Edit
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
