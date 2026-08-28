'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Image from 'next/image';
import {
  MessageSquareQuote,
  HelpCircle,
  Plus,
  Edit2,
  Trash2,
  Star,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Sparkles,
  Save,
  X,
  Eye,
  Layers,
  Search,
  ChevronDown,
  ChevronUp,
  Tag,
  MapPin,
  User,
  ShieldCheck,
  Loader2,
} from 'lucide-react';
import { TestimonialData, FAQData } from '@/lib/services/CMSService';

export default function AdminFAQTestimonialsPage() {
  const [activeTab, setActiveTab] = useState<'testimonials' | 'faqs'>('testimonials');

  // Testimonials State
  const [testimonials, setTestimonials] = useState<TestimonialData[]>([]);
  const [loadingTestimonials, setLoadingTestimonials] = useState(true);
  const [testimonialModalOpen, setTestimonialModalOpen] = useState(false);
  const [editingTestimonial, setEditingTestimonial] = useState<TestimonialData | null>(null);
  const [testimonialForm, setTestimonialForm] = useState({
    clientName: '',
    clientRole: 'Verified Connoisseur',
    location: 'Beverly Hills, CA',
    rating: 5,
    quote: '',
    productTag: 'S3X COPHEE™',
    avatarUrl: '/assets/images/lips-red-right.png',
    isFeatured: true,
    isPublished: true,
    displayOrder: 1,
  });

  // FAQs State
  const [faqs, setFaqs] = useState<FAQData[]>([]);
  const [loadingFaqs, setLoadingFaqs] = useState(true);
  const [faqModalOpen, setFaqModalOpen] = useState(false);
  const [editingFaq, setEditingFaq] = useState<FAQData | null>(null);
  const [faqCategoryFilter, setFaqCategoryFilter] = useState('All');
  const [faqSearchQuery, setFaqSearchQuery] = useState('');
  const [faqExpandedId, setFaqExpandedId] = useState<string | null>(null);
  const [faqForm, setFaqForm] = useState({
    question: '',
    answer: '',
    category: 'Formulations',
    displayOrder: 1,
    isPublished: true,
  });

  // Saving / deleting state
  const [isSaving, setIsSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Quick Preset Asset URLs for Testimonials
  const AVATAR_PRESETS = [
    { label: 'Red Lips Motif', url: '/assets/images/lips-red-right.png' },
    { label: 'Gold Lips Motif', url: '/assets/images/lips-left.png' },
    { label: 'S3X Cophee', url: '/assets/images/s3x-cophee.png' },
    { label: 'Primus Cophee', url: '/assets/products/primus.png' },
    { label: 'Face Elixir', url: '/assets/products/facefully.png' },
    { label: 'Beard Nectar', url: '/assets/products/beardfully.png' },
  ];

  const PRODUCT_PRESETS = [
    'S3X COPHEE™',
    'PRIMUS COPHEE™ (SPC)',
    'RAW RADIANCE ELIXIR',
    'SOVEREIGN BEARD NECTAR',
    'CURATED COLLECTION',
  ];

  const FAQ_CATEGORIES = [
    'Formulations',
    'Botanicals & Ritual',
    'Quality & Testing',
    'Orders & Shipping',
    'General',
  ];

  // Fetch Testimonials
  const fetchTestimonials = async () => {
    try {
      setLoadingTestimonials(true);
      const res = await fetch('/api/admin/cms/testimonials');
      const data = await res.json();
      if (data.success && Array.isArray(data.testimonials)) {
        setTestimonials(data.testimonials);
      }
    } catch (err) {
      console.error('Failed to load testimonials:', err);
    } finally {
      setLoadingTestimonials(false);
    }
  };

  // Fetch FAQs
  const fetchFaqs = async () => {
    try {
      setLoadingFaqs(true);
      const res = await fetch('/api/admin/cms/faq');
      const data = await res.json();
      if (data.success && Array.isArray(data.faqs)) {
        setFaqs(data.faqs);
      }
    } catch (err) {
      console.error('Failed to load FAQs:', err);
    } finally {
      setLoadingFaqs(false);
    }
  };

  useEffect(() => {
    fetchTestimonials();
    fetchFaqs();
  }, []);

  // Filtered FAQs
  const filteredFaqs = useMemo(() => {
    return faqs.filter((faq) => {
      const matchesCategory =
        faqCategoryFilter === 'All' || faq.category.toLowerCase() === faqCategoryFilter.toLowerCase();
      const q = faqSearchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        faq.question.toLowerCase().includes(q) ||
        faq.answer.toLowerCase().includes(q) ||
        faq.category.toLowerCase().includes(q);
      return matchesCategory && matchesSearch;
    });
  }, [faqs, faqCategoryFilter, faqSearchQuery]);

  // Handle Testimonial Modal Open
  const openNewTestimonialModal = () => {
    setEditingTestimonial(null);
    setTestimonialForm({
      clientName: '',
      clientRole: 'Verified Connoisseur',
      location: 'Beverly Hills, CA',
      rating: 5,
      quote: '',
      productTag: 'S3X COPHEE™',
      avatarUrl: '/assets/images/lips-red-right.png',
      isFeatured: true,
      isPublished: true,
      displayOrder: testimonials.length + 1,
    });
    setTestimonialModalOpen(true);
  };

  const openEditTestimonialModal = (t: TestimonialData) => {
    setEditingTestimonial(t);
    setTestimonialForm({
      clientName: t.clientName,
      clientRole: t.clientRole || 'Verified Connoisseur',
      location: t.location || 'United States',
      rating: t.rating || 5,
      quote: t.quote,
      productTag: t.productTag || 'S3X COPHEE™',
      avatarUrl: t.avatarUrl || '/assets/images/lips-red-right.png',
      isFeatured: t.isFeatured,
      isPublished: t.isPublished,
      displayOrder: t.displayOrder,
    });
    setTestimonialModalOpen(true);
  };

  const handleSaveTestimonial = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!testimonialForm.clientName.trim() || !testimonialForm.quote.trim()) {
      alert('Client Name and Quote are required.');
      return;
    }

    setIsSaving(true);
    setStatusMsg(null);

    try {
      const isEditing = Boolean(editingTestimonial?.id);
      const url = '/api/admin/cms/testimonials';
      const method = isEditing ? 'PUT' : 'POST';
      const payload = isEditing
        ? { id: editingTestimonial?.id, ...testimonialForm }
        : testimonialForm;

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to save testimonial.');
      }

      setStatusMsg({
        type: 'success',
        text: isEditing ? 'Testimonial updated successfully!' : 'New testimonial published!',
      });
      setTestimonialModalOpen(false);
      await fetchTestimonials();
      setTimeout(() => setStatusMsg(null), 4000);
    } catch (err: any) {
      alert(err.message || 'Error saving testimonial.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteTestimonial = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to permanently delete the testimonial from "${name}"?`)) {
      return;
    }

    setDeletingId(id);
    try {
      const res = await fetch(`/api/admin/cms/testimonials?id=${id}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to delete testimonial.');
      }
      setStatusMsg({ type: 'success', text: `Testimonial from "${name}" deleted.` });
      await fetchTestimonials();
      setTimeout(() => setStatusMsg(null), 4000);
    } catch (err: any) {
      alert(err.message || 'Error deleting testimonial.');
    } finally {
      setDeletingId(null);
    }
  };

  // Handle FAQ Modal Open
  const openNewFaqModal = () => {
    setEditingFaq(null);
    setFaqForm({
      question: '',
      answer: '',
      category: 'Formulations',
      displayOrder: faqs.length + 1,
      isPublished: true,
    });
    setFaqModalOpen(true);
  };

  const openEditFaqModal = (faq: FAQData) => {
    setEditingFaq(faq);
    setFaqForm({
      question: faq.question,
      answer: faq.answer,
      category: faq.category,
      displayOrder: faq.displayOrder,
      isPublished: faq.isPublished,
    });
    setFaqModalOpen(true);
  };

  const handleSaveFaq = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!faqForm.question.trim() || !faqForm.answer.trim()) {
      alert('Question and Answer are required.');
      return;
    }

    setIsSaving(true);
    setStatusMsg(null);

    try {
      const isEditing = Boolean(editingFaq?.id);
      const url = '/api/admin/cms/faq';
      const method = isEditing ? 'PUT' : 'POST';
      const payload = isEditing ? { id: editingFaq?.id, ...faqForm } : faqForm;

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to save FAQ.');
      }

      setStatusMsg({
        type: 'success',
        text: isEditing ? 'FAQ updated successfully!' : 'New FAQ published!',
      });
      setFaqModalOpen(false);
      await fetchFaqs();
      setTimeout(() => setStatusMsg(null), 4000);
    } catch (err: any) {
      alert(err.message || 'Error saving FAQ.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteFaq = async (id: string, question: string) => {
    if (!confirm(`Are you sure you want to delete this FAQ?\n\n"${question}"`)) {
      return;
    }

    setDeletingId(id);
    try {
      const res = await fetch(`/api/admin/cms/faq?id=${id}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to delete FAQ.');
      }
      setStatusMsg({ type: 'success', text: 'FAQ deleted successfully.' });
      await fetchFaqs();
      setTimeout(() => setStatusMsg(null), 4000);
    } catch (err: any) {
      alert(err.message || 'Error deleting FAQ.');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-10">
      {/* Top Header */}
      <div className="pb-6 border-b border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-2 text-[10px] uppercase tracking-[0.3em] text-amber-400 font-bold mb-1">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Editorial Content & Knowledge Base</span>
          </div>
          <h1 className="font-serif-luxury text-3xl font-black text-white">
            FAQs & Client Testimonials
          </h1>
          <p className="text-xs text-zinc-400 font-light">
            Manage verified client reviews, star ratings, and concierge knowledge-base answers published directly on the luxury storefront.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={() => {
              fetchTestimonials();
              fetchFaqs();
            }}
            className="px-4 py-2.5 bg-zinc-900 border border-zinc-700 hover:border-amber-400 text-zinc-300 hover:text-white text-xs rounded transition-all flex items-center space-x-2"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingTestimonials || loadingFaqs ? 'animate-spin text-amber-400' : ''}`} />
            <span>Sync MySQL</span>
          </button>

          {activeTab === 'testimonials' ? (
            <button
              onClick={openNewTestimonialModal}
              className="px-5 py-2.5 bg-gold-gradient text-black font-extrabold text-xs tracking-wider uppercase rounded shadow-[0_0_15px_rgba(212,175,55,0.3)] hover:brightness-110 flex items-center space-x-2 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Add Testimonial</span>
            </button>
          ) : (
            <button
              onClick={openNewFaqModal}
              className="px-5 py-2.5 bg-gold-gradient text-black font-extrabold text-xs tracking-wider uppercase rounded shadow-[0_0_15px_rgba(212,175,55,0.3)] hover:brightness-110 flex items-center space-x-2 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Add FAQ</span>
            </button>
          )}
        </div>
      </div>

      {/* Feedback Toast */}
      {statusMsg && (
        <div
          className={`p-4 rounded border flex items-center space-x-3 text-xs animate-in fade-in duration-200 ${
            statusMsg.type === 'success'
              ? 'bg-emerald-950/70 border-emerald-500/50 text-emerald-300'
              : 'bg-red-950/70 border-red-500/50 text-red-300'
          }`}
        >
          {statusMsg.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
          )}
          <span>{statusMsg.text}</span>
          <button onClick={() => setStatusMsg(null)} className="ml-auto text-zinc-400 hover:text-white">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Tab Selector */}
      <div className="flex border-b border-zinc-800 space-x-2">
        <button
          onClick={() => setActiveTab('testimonials')}
          className={`pb-4 px-4 text-xs font-bold uppercase tracking-wider flex items-center space-x-2.5 border-b-2 transition-all ${
            activeTab === 'testimonials'
              ? 'border-amber-400 text-amber-300'
              : 'border-transparent text-zinc-500 hover:text-zinc-300'
          }`}
        >
          <MessageSquareQuote className="w-4 h-4" />
          <span>Client Testimonials</span>
          <span className="px-2 py-0.5 rounded-full bg-zinc-900 text-[10px] text-zinc-400 font-mono">
            {testimonials.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('faqs')}
          className={`pb-4 px-4 text-xs font-bold uppercase tracking-wider flex items-center space-x-2.5 border-b-2 transition-all ${
            activeTab === 'faqs'
              ? 'border-amber-400 text-amber-300'
              : 'border-transparent text-zinc-500 hover:text-zinc-300'
          }`}
        >
          <HelpCircle className="w-4 h-4" />
          <span>Frequently Asked Questions</span>
          <span className="px-2 py-0.5 rounded-full bg-zinc-900 text-[10px] text-zinc-400 font-mono">
            {faqs.length}
          </span>
        </button>
      </div>

      {/* ========================================================================= */}
      {/* TAB 1: TESTIMONIALS                                                       */}
      {/* ========================================================================= */}
      {activeTab === 'testimonials' && (
        <div className="space-y-6">
          {/* Summary Metrics */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-[#0A0A0D] border border-zinc-800 rounded-lg p-4 space-y-1">
              <span className="text-[10px] uppercase tracking-wider text-zinc-500 font-mono">Total Reviews</span>
              <div className="text-2xl font-serif-luxury font-bold text-white">{testimonials.length}</div>
            </div>
            <div className="bg-[#0A0A0D] border border-zinc-800 rounded-lg p-4 space-y-1">
              <span className="text-[10px] uppercase tracking-wider text-amber-400 font-mono">5-Star Endorsements</span>
              <div className="text-2xl font-serif-luxury font-bold text-amber-400">
                {testimonials.filter((t) => t.rating === 5).length}
              </div>
            </div>
            <div className="bg-[#0A0A0D] border border-zinc-800 rounded-lg p-4 space-y-1">
              <span className="text-[10px] uppercase tracking-wider text-emerald-400 font-mono">Featured on Home</span>
              <div className="text-2xl font-serif-luxury font-bold text-emerald-400">
                {testimonials.filter((t) => t.isFeatured && t.isPublished).length}
              </div>
            </div>
            <div className="bg-[#0A0A0D] border border-zinc-800 rounded-lg p-4 space-y-1">
              <span className="text-[10px] uppercase tracking-wider text-zinc-400 font-mono">Published Status</span>
              <div className="text-2xl font-serif-luxury font-bold text-white">
                {testimonials.filter((t) => t.isPublished).length} / {testimonials.length}
              </div>
            </div>
          </div>

          {/* Testimonials List */}
          {loadingTestimonials ? (
            <div className="p-16 text-center text-zinc-500 bg-[#0A0A0D] border border-zinc-800 rounded-lg">
              <Loader2 className="w-6 h-6 animate-spin mx-auto text-amber-400 mb-2" />
              <span>Loading client testimonials from MySQL...</span>
            </div>
          ) : testimonials.length === 0 ? (
            <div className="p-16 text-center text-zinc-500 bg-[#0A0A0D] border border-zinc-800 rounded-lg space-y-3">
              <MessageSquareQuote className="w-8 h-8 mx-auto text-zinc-600" />
              <p>No testimonials found in database.</p>
              <button
                onClick={openNewTestimonialModal}
                className="px-4 py-2 bg-amber-400 text-black font-bold text-xs uppercase rounded"
              >
                Add First Testimonial
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {testimonials.map((item) => (
                <div
                  key={item.id}
                  className="bg-[#0A0A0D] border border-zinc-800 hover:border-amber-500/40 rounded-lg p-6 space-y-4 shadow-xl transition-all relative flex flex-col justify-between"
                >
                  {/* Top Bar: Stars, Tag, Badges */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-1 text-amber-400">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`w-3.5 h-3.5 ${
                              i < item.rating ? 'fill-amber-400 text-amber-400' : 'text-zinc-700'
                            }`}
                          />
                        ))}
                      </div>

                      <div className="flex items-center space-x-2">
                        {item.isFeatured && (
                          <span className="px-2 py-0.5 bg-amber-950/60 border border-amber-500/40 text-amber-300 text-[9px] rounded uppercase font-bold tracking-wider">
                            ★ Featured
                          </span>
                        )}
                        <span
                          className={`px-2 py-0.5 rounded text-[9px] uppercase font-bold tracking-wider ${
                            item.isPublished
                              ? 'bg-emerald-950/60 border border-emerald-500/40 text-emerald-400'
                              : 'bg-zinc-900 border border-zinc-700 text-zinc-500'
                          }`}
                        >
                          {item.isPublished ? 'Published' : 'Draft'}
                        </span>
                        <span className="text-[10px] text-zinc-500 font-mono">#{item.displayOrder}</span>
                      </div>
                    </div>

                    {/* Product Mention Tag */}
                    {item.productTag && (
                      <div className="inline-flex items-center space-x-1.5 px-2.5 py-1 bg-zinc-900 border border-zinc-800 rounded text-[10px] text-amber-300/90 font-mono font-medium">
                        <Tag className="w-3 h-3 text-amber-400" />
                        <span>{item.productTag}</span>
                      </div>
                    )}

                    {/* Quote */}
                    <p className="text-xs sm:text-sm text-zinc-200 leading-relaxed font-light italic">
                      &ldquo;{item.quote}&rdquo;
                    </p>
                  </div>

                  {/* Bottom Bar: Client Info & Actions */}
                  <div className="pt-4 border-t border-zinc-900 flex items-center justify-between mt-4">
                    <div className="flex items-center space-x-3">
                      {item.avatarUrl ? (
                        <div className="relative w-8 h-8 rounded-full overflow-hidden border border-amber-500/30 bg-zinc-900 flex-shrink-0">
                          <Image
                            src={item.avatarUrl}
                            alt={item.clientName}
                            fill
                            className="object-contain"
                          />
                        </div>
                      ) : (
                        <div className="w-8 h-8 rounded-full bg-zinc-900 border border-amber-500/30 flex items-center justify-center text-amber-400 text-xs font-bold font-mono flex-shrink-0">
                          {item.clientName.charAt(0)}
                        </div>
                      )}
                      <div>
                        <span className="font-bold text-white text-xs block font-serif-luxury">
                          {item.clientName}
                        </span>
                        <span className="text-[10px] text-zinc-400 block font-light">
                          {item.clientRole} · {item.location}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => openEditTestimonialModal(item)}
                        className="px-2.5 py-1.5 bg-zinc-900 border border-zinc-700 hover:border-amber-400 text-zinc-200 hover:text-white rounded text-xs flex items-center space-x-1 transition-colors"
                        title="Edit Testimonial"
                      >
                        <Edit2 className="w-3 h-3 text-amber-400" />
                        <span>Edit</span>
                      </button>
                      <button
                        onClick={() => handleDeleteTestimonial(item.id, item.clientName)}
                        disabled={deletingId === item.id}
                        className="p-1.5 bg-zinc-900 border border-zinc-700 hover:border-red-500 text-zinc-400 hover:text-red-400 rounded transition-colors disabled:opacity-50"
                        title="Delete Testimonial"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: FAQS                                                               */}
      {/* ========================================================================= */}
      {activeTab === 'faqs' && (
        <div className="space-y-6">
          {/* Search & Category Filter Toolbar */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-[#0A0A0D] border border-zinc-800 rounded-lg p-4">
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" />
              <input
                type="text"
                value={faqSearchQuery}
                onChange={(e) => setFaqSearchQuery(e.target.value)}
                placeholder="Search questions or answers..."
                className="w-full bg-zinc-950 border border-zinc-700 rounded pl-10 pr-4 py-2 text-xs text-white placeholder:text-zinc-600 focus:outline-none focus:border-amber-400"
              />
            </div>

            <div className="flex items-center space-x-2 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
              {['All', ...FAQ_CATEGORIES].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setFaqCategoryFilter(cat)}
                  className={`px-3 py-1.5 rounded text-[11px] font-semibold tracking-wider uppercase whitespace-nowrap transition-all ${
                    faqCategoryFilter === cat
                      ? 'bg-amber-400 text-black font-bold'
                      : 'bg-zinc-900 border border-zinc-700 text-zinc-400 hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* FAQs Accordion Table */}
          {loadingFaqs ? (
            <div className="p-16 text-center text-zinc-500 bg-[#0A0A0D] border border-zinc-800 rounded-lg">
              <Loader2 className="w-6 h-6 animate-spin mx-auto text-amber-400 mb-2" />
              <span>Loading FAQ entries from MySQL...</span>
            </div>
          ) : filteredFaqs.length === 0 ? (
            <div className="p-16 text-center text-zinc-500 bg-[#0A0A0D] border border-zinc-800 rounded-lg space-y-3">
              <HelpCircle className="w-8 h-8 mx-auto text-zinc-600" />
              <p>No questions match your current search or category filter.</p>
              <button
                onClick={openNewFaqModal}
                className="px-4 py-2 bg-amber-400 text-black font-bold text-xs uppercase rounded"
              >
                Add New Question
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredFaqs.map((faq) => {
                const isExpanded = faqExpandedId === faq.id;
                return (
                  <div
                    key={faq.id}
                    className="bg-[#0A0A0D] border border-zinc-800 hover:border-zinc-700 rounded-lg overflow-hidden transition-all shadow-md"
                  >
                    {/* Accordion Header */}
                    <div
                      onClick={() => setFaqExpandedId(isExpanded ? null : faq.id)}
                      className="p-4 sm:p-5 flex items-center justify-between cursor-pointer select-none space-x-4"
                    >
                      <div className="flex items-center space-x-3 flex-1 min-w-0">
                        <span className="w-6 h-6 rounded-full bg-zinc-900 border border-amber-500/30 text-amber-400 font-mono text-xs flex items-center justify-center flex-shrink-0">
                          {faq.displayOrder}
                        </span>
                        <div className="flex flex-col sm:flex-row sm:items-center sm:space-x-3 gap-1 min-w-0">
                          <span className="px-2 py-0.5 rounded bg-zinc-900 border border-zinc-700 text-amber-400 text-[10px] font-mono uppercase font-semibold w-max flex-shrink-0">
                            {faq.category}
                          </span>
                          <span className="font-bold text-white text-xs sm:text-sm truncate">
                            {faq.question}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center space-x-3 flex-shrink-0">
                        <span
                          className={`px-2 py-0.5 rounded text-[9px] uppercase font-bold tracking-wider ${
                            faq.isPublished
                              ? 'bg-emerald-950/60 border border-emerald-500/40 text-emerald-400'
                              : 'bg-zinc-900 border border-zinc-700 text-zinc-500'
                          }`}
                        >
                          {faq.isPublished ? 'Published' : 'Draft'}
                        </span>

                        <div className="flex items-center space-x-1.5" onClick={(e) => e.stopPropagation()}>
                          <button
                            onClick={() => openEditFaqModal(faq)}
                            className="p-1.5 bg-zinc-900 border border-zinc-700 hover:border-amber-400 text-zinc-300 hover:text-white rounded"
                            title="Edit FAQ"
                          >
                            <Edit2 className="w-3.5 h-3.5 text-amber-400" />
                          </button>
                          <button
                            onClick={() => handleDeleteFaq(faq.id, faq.question)}
                            disabled={deletingId === faq.id}
                            className="p-1.5 bg-zinc-900 border border-zinc-700 hover:border-red-500 text-zinc-400 hover:text-red-400 rounded disabled:opacity-50"
                            title="Delete FAQ"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="text-zinc-400">
                          {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                        </div>
                      </div>
                    </div>

                    {/* Accordion Body */}
                    {isExpanded && (
                      <div className="px-5 pb-5 pt-2 text-xs text-zinc-300 leading-relaxed font-light border-t border-zinc-900 bg-zinc-950/50">
                        <p className="whitespace-pre-line">{faq.answer}</p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: CREATE / EDIT TESTIMONIAL                                         */}
      {/* ========================================================================= */}
      {testimonialModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#0A0A0D] border-2 border-amber-500/50 rounded-lg p-6 sm:p-8 max-w-lg w-full space-y-6 shadow-2xl my-8">
            <div className="flex items-center justify-between pb-4 border-b border-zinc-800">
              <div className="flex items-center space-x-2">
                <MessageSquareQuote className="w-5 h-5 text-amber-400" />
                <h2 className="font-serif-luxury text-xl font-bold text-white uppercase tracking-wider">
                  {editingTestimonial ? 'Edit Client Testimonial' : 'Create Client Testimonial'}
                </h2>
              </div>
              <button
                onClick={() => setTestimonialModalOpen(false)}
                className="text-zinc-400 hover:text-white p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveTestimonial} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5 font-medium">
                    Client Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={testimonialForm.clientName}
                    onChange={(e) =>
                      setTestimonialForm({ ...testimonialForm, clientName: e.target.value })
                    }
                    placeholder="e.g. Victoria Sterling"
                    className="w-full bg-zinc-950 border border-zinc-700 rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400 font-serif-luxury"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5 font-medium">
                    Star Rating (1–5) *
                  </label>
                  <select
                    value={testimonialForm.rating}
                    onChange={(e) =>
                      setTestimonialForm({ ...testimonialForm, rating: Number(e.target.value) })
                    }
                    className="w-full bg-zinc-950 border border-zinc-700 rounded px-3 py-2 text-xs text-amber-400 font-bold focus:outline-none focus:border-amber-400"
                  >
                    <option value={5}>★★★★★ (5 Stars)</option>
                    <option value={4}>★★★★☆ (4 Stars)</option>
                    <option value={3}>★★★☆☆ (3 Stars)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5 font-medium">
                    Client Role / Title
                  </label>
                  <input
                    type="text"
                    value={testimonialForm.clientRole}
                    onChange={(e) =>
                      setTestimonialForm({ ...testimonialForm, clientRole: e.target.value })
                    }
                    placeholder="e.g. Verified Connoisseur"
                    className="w-full bg-zinc-950 border border-zinc-700 rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5 font-medium">
                    Location
                  </label>
                  <input
                    type="text"
                    value={testimonialForm.location}
                    onChange={(e) =>
                      setTestimonialForm({ ...testimonialForm, location: e.target.value })
                    }
                    placeholder="e.g. Beverly Hills, CA"
                    className="w-full bg-zinc-950 border border-zinc-700 rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              {/* Product Mention Tag */}
              <div>
                <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5 font-medium">
                  Associated Product Tag
                </label>
                <input
                  type="text"
                  value={testimonialForm.productTag}
                  onChange={(e) =>
                    setTestimonialForm({ ...testimonialForm, productTag: e.target.value })
                  }
                  placeholder="e.g. S3X COPHEE™"
                  className="w-full bg-zinc-950 border border-zinc-700 rounded px-3 py-2 text-xs text-amber-300 font-mono focus:outline-none focus:border-amber-400 mb-2"
                />
                <div className="flex flex-wrap gap-1.5">
                  {PRODUCT_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setTestimonialForm({ ...testimonialForm, productTag: preset })}
                      className="px-2 py-0.5 bg-zinc-900 border border-zinc-800 text-[10px] text-zinc-400 hover:text-amber-300 rounded font-mono"
                    >
                      + {preset}
                    </button>
                  ))}
                </div>
              </div>

              {/* Quote narrative */}
              <div>
                <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5 font-medium">
                  Client Quote Narrative *
                </label>
                <textarea
                  required
                  rows={4}
                  value={testimonialForm.quote}
                  onChange={(e) =>
                    setTestimonialForm({ ...testimonialForm, quote: e.target.value })
                  }
                  placeholder="Write the verified endorsement or quote..."
                  className="w-full bg-zinc-950 border border-zinc-700 rounded p-3 text-xs text-zinc-200 focus:outline-none focus:border-amber-400 leading-relaxed font-light"
                />
              </div>

              {/* Avatar / Icon Asset */}
              <div>
                <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5 font-medium">
                  Avatar / Icon Asset URL
                </label>
                <input
                  type="text"
                  value={testimonialForm.avatarUrl}
                  onChange={(e) =>
                    setTestimonialForm({ ...testimonialForm, avatarUrl: e.target.value })
                  }
                  placeholder="/assets/images/lips-red-right.png"
                  className="w-full bg-zinc-950 border border-zinc-700 rounded px-3 py-2 text-xs text-zinc-300 font-mono focus:outline-none focus:border-amber-400 mb-2"
                />
                <div className="flex flex-wrap gap-1.5">
                  {AVATAR_PRESETS.map((item) => (
                    <button
                      key={item.url}
                      type="button"
                      onClick={() => setTestimonialForm({ ...testimonialForm, avatarUrl: item.url })}
                      className="px-2 py-0.5 bg-zinc-900 border border-zinc-800 text-[10px] text-zinc-400 hover:text-amber-300 rounded font-mono"
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Toggles & Display Order */}
              <div className="p-4 bg-zinc-950 rounded border border-zinc-800 flex flex-wrap items-center justify-between gap-4">
                <label className="flex items-center space-x-2 cursor-pointer text-xs">
                  <input
                    type="checkbox"
                    checked={testimonialForm.isFeatured}
                    onChange={(e) =>
                      setTestimonialForm({ ...testimonialForm, isFeatured: e.target.checked })
                    }
                    className="rounded border-zinc-700 bg-zinc-900 text-amber-400"
                  />
                  <span className="text-amber-300 font-semibold">Feature on Home</span>
                </label>

                <label className="flex items-center space-x-2 cursor-pointer text-xs">
                  <input
                    type="checkbox"
                    checked={testimonialForm.isPublished}
                    onChange={(e) =>
                      setTestimonialForm({ ...testimonialForm, isPublished: e.target.checked })
                    }
                    className="rounded border-zinc-700 bg-zinc-900 text-amber-400"
                  />
                  <span className="text-white">Published</span>
                </label>

                <div className="flex items-center space-x-2">
                  <span className="text-[11px] text-zinc-400 uppercase">Order:</span>
                  <input
                    type="number"
                    value={testimonialForm.displayOrder}
                    onChange={(e) =>
                      setTestimonialForm({
                        ...testimonialForm,
                        displayOrder: Number(e.target.value),
                      })
                    }
                    className="w-14 bg-zinc-900 border border-zinc-700 rounded px-2 py-1 text-xs text-white text-center font-mono"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end space-x-3 pt-4 border-t border-zinc-800">
                <button
                  type="button"
                  onClick={() => setTestimonialModalOpen(false)}
                  className="px-4 py-2 text-xs text-zinc-400 hover:text-white bg-zinc-900 border border-zinc-700 rounded"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-6 py-2 bg-gold-gradient text-black font-extrabold text-xs tracking-wider uppercase rounded shadow hover:brightness-110 flex items-center space-x-2 disabled:opacity-50"
                >
                  {isSaving ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <>
                      <Save className="w-3.5 h-3.5" />
                      <span>{editingTestimonial ? 'Update Testimonial' : 'Publish Testimonial'}</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: CREATE / EDIT FAQ                                                  */}
      {/* ========================================================================= */}
      {faqModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#0A0A0D] border-2 border-amber-500/50 rounded-lg p-6 sm:p-8 max-w-lg w-full space-y-6 shadow-2xl my-8">
            <div className="flex items-center justify-between pb-4 border-b border-zinc-800">
              <div className="flex items-center space-x-2">
                <HelpCircle className="w-5 h-5 text-amber-400" />
                <h2 className="font-serif-luxury text-xl font-bold text-white uppercase tracking-wider">
                  {editingFaq ? 'Edit FAQ Entry' : 'Create FAQ Entry'}
                </h2>
              </div>
              <button
                onClick={() => setFaqModalOpen(false)}
                className="text-zinc-400 hover:text-white p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveFaq} className="space-y-4">
              <div>
                <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5 font-medium">
                  Category *
                </label>
                <div className="grid grid-cols-2 gap-2 mb-2">
                  {FAQ_CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setFaqForm({ ...faqForm, category: cat })}
                      className={`p-2 rounded border text-left text-xs transition-all ${
                        faqForm.category === cat
                          ? 'bg-amber-950/40 border-amber-400 text-amber-300 font-bold'
                          : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:text-white'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  required
                  value={faqForm.category}
                  onChange={(e) => setFaqForm({ ...faqForm, category: e.target.value })}
                  placeholder="Custom Category"
                  className="w-full bg-zinc-950 border border-zinc-700 rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5 font-medium">
                  Question *
                </label>
                <input
                  type="text"
                  required
                  value={faqForm.question}
                  onChange={(e) => setFaqForm({ ...faqForm, question: e.target.value })}
                  placeholder="e.g. What makes RAWdeoDRIVE Cophee 100% caffeine-free?"
                  className="w-full bg-zinc-950 border border-zinc-700 rounded px-3 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400 font-bold"
                />
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5 font-medium">
                  Answer Narrative *
                </label>
                <textarea
                  required
                  rows={5}
                  value={faqForm.answer}
                  onChange={(e) => setFaqForm({ ...faqForm, answer: e.target.value })}
                  placeholder="Provide comprehensive, luxury answer details..."
                  className="w-full bg-zinc-950 border border-zinc-700 rounded p-3 text-xs text-zinc-200 focus:outline-none focus:border-amber-400 leading-relaxed font-light"
                />
              </div>

              {/* Toggles & Display Order */}
              <div className="p-4 bg-zinc-950 rounded border border-zinc-800 flex items-center justify-between">
                <label className="flex items-center space-x-2 cursor-pointer text-xs">
                  <input
                    type="checkbox"
                    checked={faqForm.isPublished}
                    onChange={(e) => setFaqForm({ ...faqForm, isPublished: e.target.checked })}
                    className="rounded border-zinc-700 bg-zinc-900 text-amber-400"
                  />
                  <span className="text-white font-semibold">Published on Storefront</span>
                </label>

                <div className="flex items-center space-x-2">
                  <span className="text-[11px] text-zinc-400 uppercase">Order:</span>
                  <input
                    type="number"
                    value={faqForm.displayOrder}
                    onChange={(e) =>
                      setFaqForm({ ...faqForm, displayOrder: Number(e.target.value) })
                    }
                    className="w-14 bg-zinc-900 border border-zinc-700 rounded px-2 py-1 text-xs text-white text-center font-mono"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end space-x-3 pt-4 border-t border-zinc-800">
                <button
                  type="button"
                  onClick={() => setFaqModalOpen(false)}
                  className="px-4 py-2 text-xs text-zinc-400 hover:text-white bg-zinc-900 border border-zinc-700 rounded"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-6 py-2 bg-gold-gradient text-black font-extrabold text-xs tracking-wider uppercase rounded shadow hover:brightness-110 flex items-center space-x-2 disabled:opacity-50"
                >
                  {isSaving ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <>
                      <Save className="w-3.5 h-3.5" />
                      <span>{editingFaq ? 'Update FAQ' : 'Publish FAQ'}</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
