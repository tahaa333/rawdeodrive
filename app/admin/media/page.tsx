'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Image from 'next/image';
import {
  Image as ImageIcon,
  Upload,
  Search,
  Trash2,
  Copy,
  Check,
  ExternalLink,
  RefreshCw,
  Edit3,
  Eye,
  X,
  Plus,
  Folder,
  SlidersHorizontal,
  CheckCircle2,
  AlertCircle,
  FolderOpen,
  ArrowRight,
  Layers,
  Sparkles,
} from 'lucide-react';

interface MediaItem {
  id: string;
  name: string;
  path: string;
  folder: 'assets/images' | 'assets/products';
  category: string;
  extension: string;
  size: string;
  sizeBytes: number;
  modifiedAt: string;
}

const CATEGORIES = [
  'All Assets',
  'Product Images',
  'Product Page Images',
  'Website Catalogue Images',
  'Brand Logos',
  'Featured Product Images',
];

export default function AdminMediaPage() {
  const [mediaList, setMediaList] = useState<MediaItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('All Assets');
  const [selectedFolder, setSelectedFolder] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Modals state
  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MediaItem | null>(null);
  const [previewItem, setPreviewItem] = useState<MediaItem | null>(null);

  // Upload Form State
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadPreview, setUploadPreview] = useState<string | null>(null);
  const [uploadFolder, setUploadFolder] = useState<'assets/images' | 'assets/products'>('assets/images');
  const [customName, setCustomName] = useState('');
  const [overwrite, setOverwrite] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  // Edit / Replace Form State
  const [replaceFile, setReplaceFile] = useState<File | null>(null);
  const [replacePreview, setReplacePreview] = useState<string | null>(null);
  const [newName, setNewName] = useState('');
  const [newFolder, setNewFolder] = useState<'assets/images' | 'assets/products'>('assets/images');
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const fetchMedia = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/admin/media');
      const data = await res.json();
      if (data.success && Array.isArray(data.files)) {
        setMediaList(data.files);
      }
    } catch (err) {
      console.error('Failed to load media vault:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMedia();
  }, []);

  const handleCopyUrl = (id: string, pathUrl: string) => {
    navigator.clipboard.writeText(pathUrl);
    setCopiedId(id);
    setStatusMsg({ type: 'success', text: `Copied path "${pathUrl}" to clipboard.` });
    setTimeout(() => setCopiedId(null), 2500);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadFile(file);
    setCustomName(file.name);
    setUploadPreview(URL.createObjectURL(file));
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadFile) return;

    setIsUploading(true);
    setStatusMsg(null);

    const formData = new FormData();
    formData.append('file', uploadFile);
    formData.append('targetFolder', uploadFolder);
    formData.append('customName', customName);
    formData.append('overwrite', overwrite ? 'true' : 'false');

    try {
      const res = await fetch('/api/admin/media', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Upload failed.');
      }

      setStatusMsg({ type: 'success', text: data.message || `File uploaded to ${uploadFolder}/` });
      setIsUploadOpen(false);
      setUploadFile(null);
      setUploadPreview(null);
      setCustomName('');
      fetchMedia();
    } catch (err: any) {
      setStatusMsg({ type: 'error', text: err.message || 'Error uploading file.' });
    } finally {
      setIsUploading(false);
    }
  };

  const handleOpenEdit = (item: MediaItem) => {
    setEditingItem(item);
    setNewName(item.name);
    setNewFolder(item.folder);
    setReplaceFile(null);
    setReplacePreview(null);
  };

  const handleReplaceFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setReplaceFile(file);
    setReplacePreview(URL.createObjectURL(file));
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;

    setIsSavingEdit(true);
    setStatusMsg(null);

    try {
      // 1. If replacement file provided, upload & overwrite
      if (replaceFile) {
        const formData = new FormData();
        formData.append('file', replaceFile);
        formData.append('targetFolder', newFolder);
        formData.append('customName', newName || editingItem.name);
        formData.append('overwrite', 'true');

        const uploadRes = await fetch('/api/admin/media', {
          method: 'POST',
          body: formData,
        });

        const uploadData = await uploadRes.json();
        if (!uploadRes.ok || !uploadData.success) {
          throw new Error(uploadData.error || 'Failed to replace image file.');
        }
      } else if (newName !== editingItem.name || newFolder !== editingItem.folder) {
        // 2. Rename or move file
        const renameRes = await fetch('/api/admin/media', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            oldPath: editingItem.path,
            newName: newName,
            newFolder: newFolder,
          }),
        });

        const renameData = await renameRes.json();
        if (!renameRes.ok || !renameData.success) {
          throw new Error(renameData.error || 'Failed to update asset name/location.');
        }
      }

      setStatusMsg({ type: 'success', text: `Asset updated successfully in ${newFolder}/.` });
      setEditingItem(null);
      fetchMedia();
    } catch (err: any) {
      setStatusMsg({ type: 'error', text: err.message || 'Error updating asset.' });
    } finally {
      setIsSavingEdit(false);
    }
  };

  const handleDelete = async (item: MediaItem) => {
    if (!confirm(`Are you sure you want to permanently delete "${item.name}" from ${item.folder}/?`)) return;

    try {
      const res = await fetch(`/api/admin/media?path=${encodeURIComponent(item.path)}`, {
        method: 'DELETE',
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to delete file.');
      }

      setStatusMsg({ type: 'success', text: data.message || `File "${item.name}" removed.` });
      fetchMedia();
    } catch (err: any) {
      alert(err.message || 'Error deleting file.');
    }
  };

  // Category counts
  const counts = useMemo(() => {
    const map: Record<string, number> = { 'All Assets': mediaList.length };
    CATEGORIES.forEach((cat) => {
      if (cat !== 'All Assets') {
        map[cat] = mediaList.filter((m) => m.category === cat).length;
      }
    });
    return map;
  }, [mediaList]);

  // Filtered Media
  const filteredMedia = useMemo(() => {
    return mediaList.filter((item) => {
      // Category filter
      if (selectedCategory !== 'All Assets' && item.category !== selectedCategory) {
        return false;
      }
      // Folder filter
      if (selectedFolder !== 'all' && item.folder !== selectedFolder) {
        return false;
      }
      // Search filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          item.name.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q) ||
          item.folder.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [mediaList, selectedCategory, selectedFolder, searchQuery]);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="pb-6 border-b border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-2 text-[10px] uppercase tracking-[0.3em] text-amber-400 font-bold mb-1">
            <ImageIcon className="w-3.5 h-3.5" />
            <span>Filesystem Asset Storage Engine</span>
          </div>
          <h1 className="font-serif-luxury text-3xl font-black text-white">
            Server Media & Asset Vault
          </h1>
          <p className="text-xs text-zinc-400 font-light">
            Centralized media vault for Product imagery, Page editorials, Catalogue assets, Logos, and Homepage showcases.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={fetchMedia}
            disabled={loading}
            className="px-4 py-2.5 bg-zinc-900 border border-zinc-700 hover:border-amber-400 text-zinc-300 hover:text-white text-xs rounded transition-all flex items-center space-x-2"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-amber-400' : ''}`} />
            <span>{loading ? 'Syncing...' : 'Sync Vault'}</span>
          </button>

          <button
            onClick={() => {
              setUploadFile(null);
              setUploadPreview(null);
              setCustomName('');
              setIsUploadOpen(true);
            }}
            className="px-5 py-2.5 bg-gold-gradient text-black font-extrabold text-xs uppercase tracking-wider rounded flex items-center space-x-2 shadow hover:brightness-110 active:scale-95 transition-all"
          >
            <Upload className="w-4 h-4" />
            <span>Upload Media Asset</span>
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

      {/* Section Categories Navigation */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-[10px] uppercase tracking-widest text-zinc-400 font-bold">
            Filter by Organized Category:
          </span>
          <span className="text-xs text-amber-400 font-mono font-bold">
            Showing {filteredMedia.length} of {mediaList.length} Assets
          </span>
        </div>

        <div className="flex flex-wrap gap-2 pb-2">
          {CATEGORIES.map((cat) => {
            const count = counts[cat] || 0;
            const isSelected = selectedCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-2 text-xs font-semibold uppercase tracking-wider rounded-md transition-all flex items-center space-x-2 ${
                  isSelected
                    ? 'bg-amber-400 text-black shadow-[0_0_15px_rgba(212,175,55,0.4)] font-bold'
                    : 'bg-[#0A0A0D] border border-zinc-800 text-zinc-400 hover:text-white hover:border-zinc-700'
                }`}
              >
                <span>{cat}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono font-bold ${
                    isSelected ? 'bg-black text-amber-400' : 'bg-zinc-800 text-zinc-400'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Controls & Search Filter Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-[#0A0A0D] p-4 rounded-lg border border-zinc-800">
        {/* Search */}
        <div className="relative w-full sm:max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by asset filename, category, or extension..."
            className="w-full pl-10 pr-4 py-2 bg-zinc-950 border border-zinc-700 text-white text-xs rounded focus:outline-none focus:border-amber-400 placeholder:text-zinc-600 font-mono"
          />
        </div>

        {/* Folder Filter Pill */}
        <div className="flex items-center space-x-2 w-full sm:w-auto self-start sm:self-auto">
          <span className="text-[11px] text-zinc-400 uppercase font-mono flex items-center space-x-1">
            <Folder className="w-3.5 h-3.5 text-amber-400" />
            <span>Folder:</span>
          </span>
          <select
            value={selectedFolder}
            onChange={(e) => setSelectedFolder(e.target.value)}
            className="bg-zinc-950 border border-zinc-700 rounded px-3 py-1.5 text-xs text-amber-300 font-mono focus:outline-none focus:border-amber-400"
          >
            <option value="all">All Storage Folders</option>
            <option value="assets/images">📁 assets/images/</option>
            <option value="assets/products">📁 assets/products/</option>
          </select>
        </div>
      </div>

      {/* Media Assets Grid */}
      {filteredMedia.length === 0 && !loading ? (
        <div className="p-12 bg-[#0A0A0D] border border-zinc-800 rounded-lg text-center space-y-3">
          <ImageIcon className="w-8 h-8 text-zinc-600 mx-auto" />
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">No Media Assets Found</h3>
          <p className="text-xs text-zinc-500 max-w-md mx-auto">
            No files matched your active category filter or search query. Click the upload button above to add new assets.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-5">
          {filteredMedia.map((item) => {
            const isCopied = copiedId === item.id;
            return (
              <div
                key={item.id}
                className="bg-[#0A0A0D] border border-zinc-800 hover:border-amber-500/50 rounded-lg p-3 space-y-3 transition-all duration-200 flex flex-col justify-between group shadow-lg"
              >
                {/* Image Thumbnail with Overlay */}
                <div
                  onClick={() => setPreviewItem(item)}
                  className="relative w-full h-40 bg-zinc-950 rounded border border-zinc-800/80 p-2 flex items-center justify-center overflow-hidden cursor-pointer group-hover:border-amber-500/30"
                >
                  <Image
                    src={item.path}
                    alt={item.name}
                    fill
                    unoptimized
                    className="object-contain p-2 group-hover:scale-105 transition-transform duration-300 drop-shadow-[0_0_10px_rgba(212,175,55,0.15)]"
                  />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <span className="p-2 bg-black/80 border border-amber-500/50 rounded-full text-amber-400 shadow">
                      <Eye className="w-4 h-4" />
                    </span>
                  </div>
                </div>

                {/* Info */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[9px] uppercase font-mono px-1.5 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-amber-400 truncate max-w-[120px]">
                      {item.category}
                    </span>
                    <span className="text-[10px] text-zinc-500 font-mono">{item.size}</span>
                  </div>

                  <span
                    className="text-xs font-bold text-white block truncate pt-0.5"
                    title={item.name}
                  >
                    {item.name}
                  </span>

                  <span className="text-[10px] text-zinc-500 font-mono block truncate">
                    /{item.folder}
                  </span>
                </div>

                {/* Actions */}
                <div className="pt-2 border-t border-zinc-800/80 space-y-2">
                  <div className="flex items-center justify-between">
                    <button
                      onClick={() => handleCopyUrl(item.id, item.path)}
                      className={`text-[10px] flex items-center space-x-1 font-mono uppercase transition-colors ${
                        isCopied ? 'text-emerald-400 font-bold' : 'text-zinc-400 hover:text-amber-300'
                      }`}
                      title="Copy relative path"
                    >
                      {isCopied ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-400" />
                          <span>Copied!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          <span>Copy Path</span>
                        </>
                      )}
                    </button>

                    <a
                      href={item.path}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-zinc-500 hover:text-amber-400 p-1"
                      title="Open full size in new tab"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>

                  <div className="grid grid-cols-2 gap-1.5 pt-1">
                    <button
                      onClick={() => handleOpenEdit(item)}
                      className="py-1 bg-zinc-900 border border-zinc-700 hover:border-amber-400 text-[11px] font-semibold rounded text-zinc-300 hover:text-white transition-colors flex items-center justify-center space-x-1"
                    >
                      <Edit3 className="w-3 h-3 text-amber-400" />
                      <span>Edit</span>
                    </button>

                    <button
                      onClick={() => handleDelete(item)}
                      className="py-1 bg-zinc-900 border border-zinc-700 hover:border-red-500 text-[11px] font-semibold rounded text-zinc-400 hover:text-red-400 transition-colors flex items-center justify-center space-x-1"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ================= UPLOAD MODAL ================= */}
      {isUploadOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0C0C0E] border-2 border-amber-500/50 rounded-lg max-w-lg w-full p-6 sm:p-8 space-y-6 shadow-2xl animate-in fade-in zoom-in-95">
            <div className="flex justify-between items-center pb-4 border-b border-zinc-800">
              <div className="flex items-center space-x-2">
                <Upload className="w-5 h-5 text-amber-400" />
                <h3 className="font-serif-luxury text-xl font-bold text-white uppercase tracking-wider">
                  Upload Media Asset
                </h3>
              </div>
              <button
                onClick={() => setIsUploadOpen(false)}
                className="text-zinc-400 hover:text-white p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUploadSubmit} className="space-y-5">
              {/* Destination Folder Selector */}
              <div>
                <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5 font-medium">
                  Destination Storage Folder *
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setUploadFolder('assets/images')}
                    className={`p-3 rounded border text-left text-xs font-mono transition-all ${
                      uploadFolder === 'assets/images'
                        ? 'bg-amber-950/40 border-amber-400 text-amber-300 font-bold shadow'
                        : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:border-zinc-700'
                    }`}
                  >
                    <span className="block text-[10px] uppercase text-zinc-500 font-sans">Default Library</span>
                    <span>📁 assets/images/</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setUploadFolder('assets/products')}
                    className={`p-3 rounded border text-left text-xs font-mono transition-all ${
                      uploadFolder === 'assets/products'
                        ? 'bg-amber-950/40 border-amber-400 text-amber-300 font-bold shadow'
                        : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:border-zinc-700'
                    }`}
                  >
                    <span className="block text-[10px] uppercase text-zinc-500 font-sans">Product Packshots</span>
                    <span>📁 assets/products/</span>
                  </button>
                </div>
              </div>

              {/* File Drop & Selection */}
              <div>
                <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5 font-medium">
                  Select Image File (PNG, JPG, WebP, SVG) *
                </label>
                <label className="border-2 border-dashed border-zinc-700 hover:border-amber-400/60 rounded-lg p-6 flex flex-col items-center justify-center cursor-pointer bg-zinc-950 text-center space-y-2 transition-colors">
                  {uploadPreview ? (
                    <div className="relative w-32 h-32 bg-zinc-900 rounded p-1">
                      <Image src={uploadPreview} alt="Preview" fill unoptimized className="object-contain p-1" />
                    </div>
                  ) : (
                    <>
                      <ImageIcon className="w-8 h-8 text-zinc-500" />
                      <span className="text-xs text-zinc-300">Click to choose image or drag & drop</span>
                      <span className="text-[10px] text-zinc-500 font-mono">Max size: 25 MB</span>
                    </>
                  )}
                  <input
                    type="file"
                    required
                    accept="image/*"
                    onChange={handleFileSelect}
                    className="hidden"
                  />
                </label>
              </div>

              {/* Custom Filename */}
              <div>
                <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5 font-medium">
                  Target Filename (Optional Custom Override)
                </label>
                <input
                  type="text"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  placeholder="e.g. s3x-cophee.png or custom-hero.jpg"
                  className="w-full bg-zinc-950 border border-zinc-700 rounded px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400 font-mono"
                />
              </div>

              {/* Overwrite Toggle */}
              <div className="flex items-center space-x-2 pt-1">
                <input
                  type="checkbox"
                  id="overwriteToggle"
                  checked={overwrite}
                  onChange={(e) => setOverwrite(e.target.checked)}
                  className="rounded border-zinc-700 text-amber-400 focus:ring-amber-400 bg-zinc-900"
                />
                <label htmlFor="overwriteToggle" className="text-xs text-zinc-300 cursor-pointer select-none">
                  Overwrite existing asset if filename matches
                </label>
              </div>

              {/* Actions */}
              <div className="pt-3 border-t border-zinc-800 flex justify-between items-center">
                <button
                  type="button"
                  onClick={() => setIsUploadOpen(false)}
                  className="px-4 py-2 bg-zinc-900 border border-zinc-700 text-zinc-300 hover:text-white text-xs rounded"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isUploading || !uploadFile}
                  className="px-6 py-2.5 bg-gold-gradient text-black font-extrabold text-xs uppercase tracking-wider rounded shadow hover:brightness-110 disabled:opacity-50 flex items-center space-x-2"
                >
                  {isUploading ? (
                    <span>Uploading...</span>
                  ) : (
                    <>
                      <Upload className="w-4 h-4" />
                      <span>Upload to Server</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= EDIT / REPLACE MODAL ================= */}
      {editingItem && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0C0C0E] border-2 border-amber-500/50 rounded-lg max-w-lg w-full p-6 sm:p-8 space-y-6 shadow-2xl animate-in fade-in zoom-in-95">
            <div className="flex justify-between items-center pb-4 border-b border-zinc-800">
              <div className="flex items-center space-x-2">
                <Edit3 className="w-5 h-5 text-amber-400" />
                <h3 className="font-serif-luxury text-xl font-bold text-white uppercase tracking-wider">
                  Edit & Replace Asset
                </h3>
              </div>
              <button
                onClick={() => setEditingItem(null)}
                className="text-zinc-400 hover:text-white p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="space-y-5">
              {/* Current Asset Preview */}
              <div className="p-4 bg-zinc-950 rounded-lg border border-zinc-800 flex items-center space-x-4">
                <div className="relative w-20 h-20 bg-zinc-900 rounded p-1 flex-shrink-0">
                  <Image
                    src={replacePreview || editingItem.path}
                    alt={editingItem.name}
                    fill
                    unoptimized
                    className="object-contain p-1"
                  />
                </div>
                <div className="space-y-1 text-xs">
                  <span className="text-[10px] text-amber-400 uppercase font-mono block">
                    Current Location: /{editingItem.folder}
                  </span>
                  <p className="font-bold text-white truncate max-w-[240px]">{editingItem.name}</p>
                  <p className="text-zinc-500 font-mono text-[11px]">{editingItem.size}</p>
                </div>
              </div>

              {/* Replace Image with New File */}
              <div>
                <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5 font-medium">
                  Replace Image File (Optional)
                </label>
                <label className="border-2 border-dashed border-zinc-700 hover:border-amber-400/60 rounded-lg p-4 flex flex-col items-center justify-center cursor-pointer bg-zinc-950 text-center space-y-1 transition-colors">
                  <Upload className="w-5 h-5 text-amber-400" />
                  <span className="text-xs text-zinc-300">
                    {replaceFile ? replaceFile.name : 'Choose new image to overwrite this file'}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleReplaceFileSelect}
                    className="hidden"
                  />
                </label>
              </div>

              {/* Rename File */}
              <div>
                <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5 font-medium">
                  Filename *
                </label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full bg-zinc-950 border border-zinc-700 rounded px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400 font-mono"
                />
              </div>

              {/* Change Folder */}
              <div>
                <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1.5 font-medium">
                  Target Folder Location
                </label>
                <select
                  value={newFolder}
                  onChange={(e) => setNewFolder(e.target.value as any)}
                  className="w-full bg-zinc-950 border border-zinc-700 rounded px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-400 font-mono"
                >
                  <option value="assets/images">📁 assets/images/</option>
                  <option value="assets/products">📁 assets/products/</option>
                </select>
              </div>

              {/* Actions */}
              <div className="pt-3 border-t border-zinc-800 flex justify-between items-center">
                <button
                  type="button"
                  onClick={() => setEditingItem(null)}
                  className="px-4 py-2 bg-zinc-900 border border-zinc-700 text-zinc-300 hover:text-white text-xs rounded"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isSavingEdit}
                  className="px-6 py-2.5 bg-gold-gradient text-black font-extrabold text-xs uppercase tracking-wider rounded shadow hover:brightness-110 disabled:opacity-50 flex items-center space-x-2"
                >
                  {isSavingEdit ? (
                    <span>Saving Changes...</span>
                  ) : (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Save & Overwrite</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= FULL RES PREVIEW MODAL ================= */}
      {previewItem && (
        <div
          onClick={() => setPreviewItem(null)}
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4 cursor-pointer"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-[#0C0C0E] border border-amber-500/40 rounded-lg max-w-3xl w-full p-6 space-y-4 shadow-2xl cursor-default animate-in fade-in"
          >
            <div className="flex justify-between items-center pb-3 border-b border-zinc-800">
              <div>
                <span className="text-[10px] text-amber-400 uppercase font-mono block">
                  {previewItem.category} · /{previewItem.folder}
                </span>
                <h4 className="font-serif-luxury text-lg font-bold text-white">
                  {previewItem.name}
                </h4>
              </div>
              <button
                onClick={() => setPreviewItem(null)}
                className="text-zinc-400 hover:text-white p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative w-full h-80 sm:h-96 bg-zinc-950 rounded border border-zinc-800 p-4 flex items-center justify-center">
              <Image
                src={previewItem.path}
                alt={previewItem.name}
                fill
                unoptimized
                className="object-contain p-4 drop-shadow-[0_0_30px_rgba(212,175,55,0.3)]"
              />
            </div>

            <div className="flex justify-between items-center pt-2">
              <span className="text-xs text-zinc-400 font-mono">Size: {previewItem.size}</span>

              <div className="flex items-center space-x-3">
                <button
                  onClick={() => handleCopyUrl(previewItem.id, previewItem.path)}
                  className="px-4 py-2 bg-zinc-900 border border-zinc-700 hover:border-amber-400 text-xs font-semibold text-zinc-200 rounded flex items-center space-x-1.5"
                >
                  <Copy className="w-3.5 h-3.5 text-amber-400" />
                  <span>Copy Path</span>
                </button>

                <a
                  href={previewItem.path}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 bg-gold-gradient text-black font-extrabold text-xs uppercase tracking-wider rounded flex items-center space-x-1.5 shadow"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Open Full Size</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

