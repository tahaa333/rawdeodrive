'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  BookOpen,
  Plus,
  Edit2,
  Trash2,
  Eye,
  Search,
  Check,
  Save,
  X,
  Loader2,
  Sparkles,
  Calendar,
  Clock,
  Globe,
  Share2,
  FileText,
  ImageIcon,
  Lock,
  Unlock,
  AlertCircle,
  ExternalLink,
} from 'lucide-react';

export default function AdminBlogsPage() {
  const [blogs, setBlogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'draft'>('all');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  // Editor Modal State
  const [isEditing, setIsEditing] = useState(false);
  const [editingBlog, setEditingBlog] = useState<any | null>(null);
  const [activeTab, setActiveTab] = useState<'content' | 'media' | 'seo' | 'publishing'>('content');
  const [slugLocked, setSlugLocked] = useState(true);

  // Form State
  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    excerpt: '',
    content: '',
    heroBanner: '/assets/images/s3x-hero.jpg',
    images: [] as string[],
    category: 'Botanical Science',
    authorName: 'RAWdeoDRIVE™ Editorial',
    authorAvatar: '/assets/images/goldlogo.png',
    readTimeMinutes: 4,
    isPublished: true,
    isFeatured: false,
    displayOrder: 0,
    publishedAt: new Date().toISOString().slice(0, 16),
    metaTitle: '',
    metaDescription: '',
    metaKeywords: '',
    canonicalUrl: '',
    ogImage: '',
  });

  const fetchBlogs = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/admin/blogs');
      const data = await res.json();
      if (data.success && Array.isArray(data.blogs)) {
        setBlogs(data.blogs);
      }
    } catch (err) {
      console.error('Failed to load blogs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBlogs();
  }, []);

  // Handle open create modal
  const handleCreateNew = () => {
    setEditingBlog(null);
    setFormData({
      title: '',
      slug: '',
      excerpt: '',
      content: '',
      heroBanner: '/assets/images/s3x-hero.jpg',
      images: [],
      category: 'Botanical Science',
      authorName: 'RAWdeoDRIVE™ Editorial',
      authorAvatar: '/assets/images/goldlogo.png',
      readTimeMinutes: 4,
      isPublished: true,
      isFeatured: false,
      displayOrder: 0,
      publishedAt: new Date().toISOString().slice(0, 16),
      metaTitle: '',
      metaDescription: '',
      metaKeywords: '',
      canonicalUrl: '',
      ogImage: '',
    });
    setSlugLocked(false);
    setActiveTab('content');
    setIsEditing(true);
  };

  // Handle open edit modal
  const handleEdit = (blog: any) => {
    setEditingBlog(blog);
    setFormData({
      title: blog.title || '',
      slug: blog.slug || '',
      excerpt: blog.excerpt || '',
      content: blog.content || '',
      heroBanner: blog.heroBanner || '/assets/images/s3x-hero.jpg',
      images: Array.isArray(blog.images) ? blog.images : [],
      category: blog.category || 'Botanical Science',
      authorName: blog.authorName || 'RAWdeoDRIVE™ Editorial',
      authorAvatar: blog.authorAvatar || '/assets/images/goldlogo.png',
      readTimeMinutes: blog.readTimeMinutes || 4,
      isPublished: blog.isPublished !== false,
      isFeatured: Boolean(blog.isFeatured),
      displayOrder: blog.displayOrder || 0,
      publishedAt: blog.publishedAt ? new Date(blog.publishedAt).toISOString().slice(0, 16) : new Date().toISOString().slice(0, 16),
      metaTitle: blog.metaTitle || '',
      metaDescription: blog.metaDescription || '',
      metaKeywords: blog.metaKeywords || '',
      canonicalUrl: blog.canonicalUrl || '',
      ogImage: blog.ogImage || '',
    });
    setSlugLocked(true);
    setActiveTab('content');
    setIsEditing(true);
  };

  // Handle Title change and auto-slug
  const handleTitleChange = (val: string) => {
    const updated: any = { title: val };
    if (!slugLocked && (!editingBlog || !formData.slug)) {
      updated.slug = val
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
    }
    setFormData((prev) => ({ ...prev, ...updated }));
  };

  // Quick helper to insert markdown snippets
  const insertFormatting = (prefix: string, suffix: string = '') => {
    setFormData((prev) => ({
      ...prev,
      content: prev.content + `\n\n${prefix}Your Text Here${suffix}`,
    }));
  };

  // Handle Save
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.slug) {
      alert('Article title and URL slug are required.');
      return;
    }

    try {
      setSaving(true);
      setStatusMsg(null);

      if (editingBlog) {
        // PUT update
        const res = await fetch('/api/admin/blogs', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: editingBlog.id, ...formData }),
        });
        const data = await res.json();
        if (!res.ok || !data.success) throw new Error(data.error || 'Failed to update article');
        setStatusMsg(`Editorial "${formData.title}" updated successfully.`);
      } else {
        // POST create
        const res = await fetch('/api/admin/blogs', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(formData),
        });
        const data = await res.json();
        if (!res.ok || !data.success) throw new Error(data.error || 'Failed to create article');
        setStatusMsg(`Editorial "${formData.title}" published successfully.`);
      }

      setIsEditing(false);
      await fetchBlogs();
      setTimeout(() => setStatusMsg(null), 4000);
    } catch (err: any) {
      alert(err.message || 'Error saving article');
    } finally {
      setSaving(false);
    }
  };

  // Handle Delete
  const handleDelete = async (blog: any) => {
    if (!confirm(`Are you sure you want to permanently delete "${blog.title}"?`)) return;

    try {
      const res = await fetch(`/api/admin/blogs?id=${blog.id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Failed to delete article');
      setStatusMsg(`Article deleted successfully.`);
      await fetchBlogs();
      setTimeout(() => setStatusMsg(null), 3000);
    } catch (err: any) {
      alert(err.message || 'Error deleting article');
    }
  };

  // Quick Toggle Published
  const handleTogglePublish = async (blog: any) => {
    try {
      const updatedStatus = !blog.isPublished;
      const res = await fetch('/api/admin/blogs', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: blog.id, isPublished: updatedStatus }),
      });
      const data = await res.json();
      if (data.success) {
        setBlogs((prev) =>
          prev.map((b) => (b.id === blog.id ? { ...b, isPublished: updatedStatus } : b))
        );
      }
    } catch (err) {
      console.error('Failed to toggle publish status:', err);
    }
  };

  // Filtered List
  const filteredBlogs = useMemo(() => {
    return blogs.filter((blog) => {
      if (statusFilter === 'published' && !blog.isPublished) return false;
      if (statusFilter === 'draft' && blog.isPublished) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesTitle = blog.title?.toLowerCase().includes(q);
        const matchesSlug = blog.slug?.toLowerCase().includes(q);
        const matchesCategory = blog.category?.toLowerCase().includes(q);
        if (!matchesTitle && !matchesSlug && !matchesCategory) return false;
      }

      return true;
    });
  }, [blogs, statusFilter, searchQuery]);

  // Google SERP calculation metrics
  const seoTitle = formData.metaTitle || (formData.title ? `${formData.title} | RAWdeoDRIVE™ Journal` : 'RAWdeoDRIVE™ Editorial');
  const seoDesc = formData.metaDescription || formData.excerpt || 'Read the latest botanical science editorials and sensory rituals from RAWdeoDRIVE.';
  const seoSlug = formData.slug || 'article-slug';

  return (
    <div className="space-y-8 p-4 sm:p-8 max-w-7xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-zinc-800">
        <div>
          <div className="flex items-center space-x-2.5">
            <BookOpen className="w-5 h-5 text-amber-400" />
            <h1 className="text-xl sm:text-2xl font-serif-luxury font-bold text-white tracking-wide uppercase">
              Editorial & Blog CMS Studio
            </h1>
          </div>
          <p className="text-xs text-zinc-400 mt-1 font-light">
            Manage public journal editorials, botanical science articles, and advanced Google SEO configurations.
          </p>
        </div>

        <button
          onClick={handleCreateNew}
          className="px-5 py-2.5 bg-gold-gradient text-black font-extrabold text-xs uppercase tracking-wider rounded flex items-center space-x-2 shadow-[0_0_20px_rgba(212,175,55,0.3)] hover:scale-105 active:scale-95 transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Create New Editorial</span>
        </button>
      </div>

      {/* Toast Alert */}
      {statusMsg && (
        <div className="p-4 bg-emerald-950/80 border border-emerald-500/50 rounded-lg flex items-center space-x-3 text-emerald-300 text-xs font-mono animate-fadeIn">
          <Check className="w-4 h-4 text-emerald-400 flex-shrink-0" />
          <span>{statusMsg}</span>
        </div>
      )}

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 bg-[#0A0A0D] border border-zinc-800 rounded-lg">
          <span className="text-[10px] text-zinc-500 uppercase tracking-widest font-mono block">Total Articles</span>
          <span className="text-2xl font-serif-luxury font-bold text-white">{blogs.length}</span>
        </div>
        <div className="p-4 bg-[#0A0A0D] border border-zinc-800 rounded-lg">
          <span className="text-[10px] text-zinc-500 uppercase tracking-widest font-mono block">Live Published</span>
          <span className="text-2xl font-serif-luxury font-bold text-emerald-400">
            {blogs.filter((b) => b.isPublished).length}
          </span>
        </div>
        <div className="p-4 bg-[#0A0A0D] border border-zinc-800 rounded-lg">
          <span className="text-[10px] text-zinc-500 uppercase tracking-widest font-mono block">Drafts / Review</span>
          <span className="text-2xl font-serif-luxury font-bold text-amber-400">
            {blogs.filter((b) => !b.isPublished).length}
          </span>
        </div>
        <div className="p-4 bg-[#0A0A0D] border border-zinc-800 rounded-lg">
          <span className="text-[10px] text-zinc-500 uppercase tracking-widest font-mono block">Featured on Home</span>
          <span className="text-2xl font-serif-luxury font-bold text-purple-400">
            {blogs.filter((b) => b.isFeatured).length}
          </span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-[#0A0A0D] border border-zinc-800 rounded-lg p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
          <input
            type="text"
            placeholder="Search by title or slug..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-zinc-950 border border-zinc-800 rounded text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-amber-400"
          />
        </div>

        <div className="flex items-center space-x-2 w-full sm:w-auto">
          {(['all', 'published', 'draft'] as const).map((filter) => (
            <button
              key={filter}
              onClick={() => setStatusFilter(filter)}
              className={`px-3 py-1.5 rounded text-xs font-mono uppercase tracking-wider transition-colors ${
                statusFilter === filter
                  ? 'bg-amber-400/20 text-amber-300 border border-amber-400/40 font-bold'
                  : 'bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800'
              }`}
            >
              {filter}
            </button>
          ))}
        </div>
      </div>

      {/* Articles Table */}
      <div className="bg-[#0A0A0D] border border-zinc-800 rounded-lg overflow-hidden shadow-xl">
        <div className="p-4 border-b border-zinc-800 flex items-center justify-between">
          <span className="font-serif-luxury text-sm font-bold text-white uppercase tracking-wider">
            Journal Editorial Archive ({filteredBlogs.length})
          </span>
          <span className="text-xs text-zinc-500 font-mono">
            Click &quot;Edit&quot; to customize content, images & Google SEO metadata.
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-zinc-300">
            <thead className="bg-zinc-950 border-b border-zinc-800 text-[10px] uppercase tracking-wider text-zinc-500 font-mono">
              <tr>
                <th className="p-4">Editorial Article</th>
                <th className="p-4">Slug / Category</th>
                <th className="p-4">Author & Read Time</th>
                <th className="p-4">Publish Date</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-900 font-light">
              {loading && blogs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-zinc-500">
                    <Loader2 className="w-5 h-5 animate-spin mx-auto text-amber-400 mb-2" />
                    Loading editorials from database...
                  </td>
                </tr>
              ) : filteredBlogs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-zinc-500">
                    No articles found matching your criteria.
                  </td>
                </tr>
              ) : (
                filteredBlogs.map((blog) => {
                  const formattedDate = new Date(blog.publishedAt).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  });

                  return (
                    <tr key={blog.id} className="hover:bg-zinc-900/50 transition-colors">
                      {/* Title & Banner */}
                      <td className="p-4">
                        <div className="flex items-center space-x-3">
                          <div className="relative w-14 h-10 bg-zinc-950 border border-zinc-800 rounded overflow-hidden flex-shrink-0">
                            <Image
                              src={blog.heroBanner || '/assets/images/s3x-hero.jpg'}
                              alt={blog.title}
                              fill
                              unoptimized
                              className="object-cover"
                            />
                          </div>
                          <div>
                            <span className="font-bold text-white block text-sm font-serif-luxury line-clamp-1">
                              {blog.title}
                            </span>
                            <span className="text-[10px] text-zinc-500 line-clamp-1 max-w-xs font-light">
                              {blog.excerpt}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Slug & Category */}
                      <td className="p-4 font-mono">
                        <div className="text-[11px] text-amber-400">/{blog.slug}</div>
                        <span className="inline-block mt-0.5 px-2 py-0.5 bg-zinc-900 border border-zinc-800 rounded text-[9px] text-zinc-400 uppercase">
                          {blog.category}
                        </span>
                      </td>

                      {/* Author */}
                      <td className="p-4">
                        <div className="text-white font-medium">{blog.authorName}</div>
                        <div className="text-[10px] text-zinc-500 font-mono">{blog.readTimeMinutes} min read</div>
                      </td>

                      {/* Date */}
                      <td className="p-4 font-mono text-zinc-400 text-[11px]">
                        {formattedDate}
                      </td>

                      {/* Status */}
                      <td className="p-4">
                        <button
                          onClick={() => handleTogglePublish(blog)}
                          className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded text-[10px] font-bold uppercase tracking-wider transition-all ${
                            blog.isPublished
                              ? 'bg-emerald-950/70 border border-emerald-500/50 text-emerald-400 hover:bg-emerald-900/50'
                              : 'bg-zinc-900 border border-zinc-700 text-zinc-400 hover:text-white'
                          }`}
                          title="Click to toggle publish status"
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${blog.isPublished ? 'bg-emerald-400 animate-pulse' : 'bg-zinc-500'}`} />
                          <span>{blog.isPublished ? 'Published' : 'Draft'}</span>
                        </button>
                      </td>

                      {/* Actions */}
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end space-x-2">
                          <Link
                            href={`/blog/${blog.slug}`}
                            target="_blank"
                            className="p-2 bg-zinc-900 border border-zinc-700 hover:border-amber-400 text-zinc-400 hover:text-amber-300 rounded transition-colors"
                            title="View live article page"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </Link>

                          <button
                            onClick={() => handleEdit(blog)}
                            className="px-3 py-1.5 bg-zinc-900 border border-zinc-700 hover:border-amber-400 text-zinc-200 hover:text-white rounded text-xs font-semibold flex items-center space-x-1 transition-colors"
                          >
                            <Edit2 className="w-3.5 h-3.5 text-amber-400" />
                            <span>Edit</span>
                          </button>

                          <button
                            onClick={() => handleDelete(blog)}
                            className="p-2 bg-zinc-900 border border-zinc-700 hover:border-red-500 text-zinc-400 hover:text-red-400 rounded transition-colors"
                            title="Delete article"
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

      {/* Editor Modal */}
      {isEditing && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
          <div className="bg-[#0D0D11] border border-amber-500/30 rounded-xl w-full max-w-4xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden">
            {/* Modal Header */}
            <div className="p-5 border-b border-zinc-800 flex items-center justify-between bg-zinc-950">
              <div className="flex items-center space-x-2.5">
                <BookOpen className="w-5 h-5 text-amber-400" />
                <h2 className="font-serif-luxury text-base font-bold text-white uppercase tracking-wider">
                  {editingBlog ? `Edit Editorial: ${editingBlog.title}` : 'Create New Journal Editorial'}
                </h2>
              </div>
              <button
                onClick={() => setIsEditing(false)}
                className="p-1.5 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Tabs */}
            <div className="flex border-b border-zinc-800 bg-[#09090C] px-4">
              {[
                { id: 'content', label: 'Story & Content', icon: FileText },
                { id: 'media', label: 'Hero Visuals', icon: ImageIcon },
                { id: 'seo', label: 'Google SEO Engine', icon: Globe },
                { id: 'publishing', label: 'Publish Settings', icon: Sparkles },
              ].map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`flex items-center space-x-2 px-4 py-3 text-xs font-semibold uppercase tracking-wider border-b-2 transition-all ${
                      isActive
                        ? 'border-amber-400 text-amber-400 bg-zinc-900/60'
                        : 'border-transparent text-zinc-400 hover:text-white hover:bg-zinc-900/30'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Modal Body Form */}
            <form onSubmit={handleSave} className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* TAB 1: Content & Storytelling */}
              {activeTab === 'content' && (
                <div className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2">
                      <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5 font-medium">
                        Article Headline / Title *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.title}
                        onChange={(e) => handleTitleChange(e.target.value)}
                        placeholder="e.g. The Science of Sensual Vitality: Why Caffeine-Free Adaptogens Outperform Coffee"
                        className="w-full bg-zinc-900 border border-zinc-700 rounded px-4 py-2.5 text-sm text-white focus:outline-none focus:border-amber-400 font-serif-luxury"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="block text-xs uppercase tracking-wider text-zinc-400 font-medium">
                          URL Slug *
                        </label>
                        <button
                          type="button"
                          onClick={() => setSlugLocked(!slugLocked)}
                          className="text-[10px] text-amber-400 hover:underline flex items-center space-x-1"
                        >
                          {slugLocked ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                          <span>{slugLocked ? 'Locked' : 'Unlocked'}</span>
                        </button>
                      </div>
                      <input
                        type="text"
                        required
                        disabled={slugLocked}
                        value={formData.slug}
                        onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                        className="w-full bg-zinc-900 border border-zinc-700 rounded px-3.5 py-2 text-xs text-amber-300 font-mono disabled:opacity-60"
                      />
                    </div>

                    <div>
                      <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5 font-medium">
                        Category
                      </label>
                      <select
                        value={formData.category}
                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                        className="w-full bg-zinc-900 border border-zinc-700 rounded px-3.5 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                      >
                        <option value="Botanical Science">Botanical Science</option>
                        <option value="Sensory Rituals">Sensory Rituals</option>
                        <option value="Product Formulations">Product Formulations</option>
                        <option value="Health Culture">Health Culture</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5 font-medium">
                        Author Name
                      </label>
                      <input
                        type="text"
                        value={formData.authorName}
                        onChange={(e) => setFormData({ ...formData, authorName: e.target.value })}
                        className="w-full bg-zinc-900 border border-zinc-700 rounded px-3.5 py-2 text-xs text-white"
                      />
                    </div>

                    <div>
                      <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5 font-medium">
                        Estimated Read Time (Minutes)
                      </label>
                      <input
                        type="number"
                        min={1}
                        value={formData.readTimeMinutes}
                        onChange={(e) => setFormData({ ...formData, readTimeMinutes: Number(e.target.value) })}
                        className="w-full bg-zinc-900 border border-zinc-700 rounded px-3.5 py-2 text-xs text-white font-mono"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5 font-medium">
                      Short Description / Excerpt (Lead Summary) *
                    </label>
                    <textarea
                      rows={2}
                      required
                      value={formData.excerpt}
                      onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
                      placeholder="Brief 1-2 sentence lead paragraph outlining key takeaways."
                      className="w-full bg-zinc-900 border border-zinc-700 rounded px-3.5 py-2 text-xs text-white focus:outline-none focus:border-amber-400 font-light"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="block text-xs uppercase tracking-wider text-zinc-400 font-medium">
                        Full Article Content (Markdown Supported) *
                      </label>
                      <div className="flex items-center space-x-1.5">
                        <button
                          type="button"
                          onClick={() => insertFormatting('### ')}
                          className="px-2 py-0.5 bg-zinc-800 text-[10px] text-zinc-300 hover:text-white rounded"
                        >
                          + H3 Heading
                        </button>
                        <button
                          type="button"
                          onClick={() => insertFormatting('> ')}
                          className="px-2 py-0.5 bg-zinc-800 text-[10px] text-zinc-300 hover:text-white rounded"
                        >
                          + Quote
                        </button>
                        <button
                          type="button"
                          onClick={() => insertFormatting('* Point 1\n* Point 2')}
                          className="px-2 py-0.5 bg-zinc-800 text-[10px] text-zinc-300 hover:text-white rounded"
                        >
                          + Bullet List
                        </button>
                        <button
                          type="button"
                          onClick={() => insertFormatting('---')}
                          className="px-2 py-0.5 bg-zinc-800 text-[10px] text-zinc-300 hover:text-white rounded"
                        >
                          + Divider
                        </button>
                      </div>
                    </div>
                    <textarea
                      rows={12}
                      required
                      value={formData.content}
                      onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                      placeholder="Write your article in markdown format. Use ### for headers, > for quotes, * for bullet lists."
                      className="w-full bg-zinc-900 border border-zinc-700 rounded px-4 py-3 text-xs sm:text-sm text-zinc-200 focus:outline-none focus:border-amber-400 font-mono leading-relaxed"
                    />
                  </div>
                </div>
              )}

              {/* TAB 2: Visuals & Media */}
              {activeTab === 'media' && (
                <div className="space-y-6">
                  <div>
                    <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5 font-medium">
                      Hero Banner Image URL *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.heroBanner}
                      onChange={(e) => setFormData({ ...formData, heroBanner: e.target.value })}
                      placeholder="/assets/images/s3x-hero.jpg or https://..."
                      className="w-full bg-zinc-900 border border-zinc-700 rounded px-3.5 py-2.5 text-xs text-white font-mono focus:outline-none focus:border-amber-400"
                    />

                    {/* Quick Image Presets */}
                    <div className="mt-2 flex flex-wrap items-center gap-2 text-[10px] text-zinc-400">
                      <span>Quick Presets:</span>
                      {[
                        { label: 'S3X Hero Banner', url: '/assets/images/s3x-hero.jpg' },
                        { label: 'S3X Cophee Product', url: '/assets/images/s3x-cophee.png' },
                        { label: 'Primus Cophee', url: '/assets/images/primus.png' },
                        { label: 'Botanical Face Oil', url: '/assets/products/facefully.png' },
                      ].map((preset) => (
                        <button
                          key={preset.url}
                          type="button"
                          onClick={() => setFormData({ ...formData, heroBanner: preset.url })}
                          className="px-2 py-0.5 bg-zinc-900 border border-zinc-700 hover:border-amber-400 text-amber-300 rounded"
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Live Thumbnail Preview */}
                  <div className="p-4 bg-zinc-950 rounded-lg border border-zinc-800 space-y-2">
                    <span className="text-xs uppercase tracking-wider text-amber-400 font-bold block">
                      Hero Banner Live Preview
                    </span>
                    <div className="relative aspect-[16/9] w-full max-w-lg rounded-lg overflow-hidden border border-zinc-800 bg-zinc-900">
                      <Image
                        src={formData.heroBanner || '/assets/images/s3x-hero.jpg'}
                        alt="Hero Preview"
                        fill
                        unoptimized
                        className="object-cover"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: Advanced SEO Engine */}
              {activeTab === 'seo' && (
                <div className="space-y-6">
                  {/* Google SERP Live Simulator Widget */}
                  <div className="p-5 bg-white text-zinc-900 rounded-lg border border-zinc-300 shadow-md space-y-1.5 font-sans">
                    <div className="flex items-center space-x-2 text-xs text-zinc-500 mb-1">
                      <Globe className="w-3.5 h-3.5 text-blue-600" />
                      <span>Google Search Result Simulator</span>
                    </div>
                    <div className="text-[12px] text-[#202124] flex items-center space-x-1">
                      <span>https://rawdeodrive.com</span>
                      <span className="text-zinc-400">› blog › {seoSlug}</span>
                    </div>
                    <h3 className="text-base sm:text-lg text-[#1a0dab] hover:underline font-medium line-clamp-1 cursor-pointer">
                      {seoTitle}
                    </h3>
                    <p className="text-xs text-[#4d5156] line-clamp-2 leading-relaxed font-light">
                      {seoDesc}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-4">
                    {/* Meta Title */}
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="block text-xs uppercase tracking-wider text-zinc-400 font-medium">
                          Meta Title (SEO Headline)
                        </label>
                        <span className={`text-[10px] font-mono ${seoTitle.length > 60 ? 'text-red-400' : 'text-emerald-400'}`}>
                          {seoTitle.length} / 60 Chars (Optimal: 50-60)
                        </span>
                      </div>
                      <input
                        type="text"
                        value={formData.metaTitle}
                        onChange={(e) => setFormData({ ...formData, metaTitle: e.target.value })}
                        placeholder={formData.title ? `${formData.title} | RAWdeoDRIVE™` : ''}
                        className="w-full bg-zinc-900 border border-zinc-700 rounded px-3.5 py-2 text-xs text-white"
                      />
                    </div>

                    {/* Meta Description */}
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="block text-xs uppercase tracking-wider text-zinc-400 font-medium">
                          Meta Description (Search Snippet)
                        </label>
                        <span className={`text-[10px] font-mono ${seoDesc.length > 160 ? 'text-red-400' : 'text-emerald-400'}`}>
                          {seoDesc.length} / 160 Chars (Optimal: 120-160)
                        </span>
                      </div>
                      <textarea
                        rows={2}
                        value={formData.metaDescription}
                        onChange={(e) => setFormData({ ...formData, metaDescription: e.target.value })}
                        placeholder="Concise 150-character summary displayed in Google search results."
                        className="w-full bg-zinc-900 border border-zinc-700 rounded px-3.5 py-2 text-xs text-white"
                      />
                    </div>

                    {/* Keywords */}
                    <div>
                      <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5 font-medium">
                        Meta Keywords (Comma-separated)
                      </label>
                      <input
                        type="text"
                        value={formData.metaKeywords}
                        onChange={(e) => setFormData({ ...formData, metaKeywords: e.target.value })}
                        placeholder="adaptogens, caffeine free coffee, maca root, rawdeodrive journal"
                        className="w-full bg-zinc-900 border border-zinc-700 rounded px-3.5 py-2 text-xs text-white"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 4: Publishing Settings */}
              {activeTab === 'publishing' && (
                <div className="space-y-6">
                  <div className="p-4 bg-zinc-950 rounded-lg border border-zinc-800 space-y-4">
                    <span className="text-xs uppercase tracking-wider text-amber-400 font-bold block">
                      Storefront Visibility & Placement
                    </span>

                    <label className="flex items-center space-x-3 text-xs text-zinc-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.isPublished}
                        onChange={(e) => setFormData({ ...formData, isPublished: e.target.checked })}
                        className="rounded border-zinc-700 bg-zinc-900 text-amber-400 w-4 h-4"
                      />
                      <div>
                        <span className="font-bold text-white block">Published on Storefront</span>
                        <span className="text-[10px] text-zinc-500">
                          When checked, this article is live on /blog and searchable by Google.
                        </span>
                      </div>
                    </label>

                    <label className="flex items-center space-x-3 text-xs text-zinc-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.isFeatured}
                        onChange={(e) => setFormData({ ...formData, isFeatured: e.target.checked })}
                        className="rounded border-zinc-700 bg-zinc-900 text-amber-400 w-4 h-4"
                      />
                      <div>
                        <span className="font-bold text-white block">Feature on Homepage</span>
                        <span className="text-[10px] text-zinc-500">
                          Highlights this editorial in the top 4 latest posts on the main homepage.
                        </span>
                      </div>
                    </label>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5 font-medium">
                        Publication Timestamp
                      </label>
                      <input
                        type="datetime-local"
                        value={formData.publishedAt}
                        onChange={(e) => setFormData({ ...formData, publishedAt: e.target.value })}
                        className="w-full bg-zinc-900 border border-zinc-700 rounded px-3.5 py-2 text-xs text-white font-mono"
                      />
                    </div>

                    <div>
                      <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5 font-medium">
                        Display Priority Order
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={formData.displayOrder}
                        onChange={(e) => setFormData({ ...formData, displayOrder: Number(e.target.value) })}
                        className="w-full bg-zinc-900 border border-zinc-700 rounded px-3.5 py-2 text-xs text-white font-mono"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Modal Footer Controls */}
              <div className="pt-6 border-t border-zinc-800 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-5 py-2.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 text-xs uppercase tracking-wider font-mono rounded"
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
                      <span>SAVING EDITORIAL...</span>
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4" />
                      <span>SAVE & PUBLISH EDITORIAL</span>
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
