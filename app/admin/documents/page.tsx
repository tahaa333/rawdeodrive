'use client';

import React, { useState } from 'react';
import { FileText, Plus, Trash2, Download, CheckCircle2 } from 'lucide-react';
import mockStore from '@/lib/db/mockStore';

export default function AdminDocumentsPage() {
  const [reports, setReports] = useState(mockStore.labReports);
  const [isAdding, setIsAdding] = useState(false);

  const [form, setForm] = useState({
    title: '',
    batchNumber: '',
    productName: 'S3X COPHEE™',
    productId: 'prod_s3x_cophee_01',
    summary: '',
    filePath: '/storage/lab-reports/custom-batch-assay.pdf',
    testDate: '2026-08-20',
  });

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title) return;

    const newReport = {
      id: `lab_${Date.now()}`,
      ...form,
      isPublic: true,
    };

    const updated = [newReport, ...reports];
    setReports(updated);
    mockStore.labReports = updated;
    setIsAdding(false);
    setForm({
      title: '',
      batchNumber: '',
      productName: 'S3X COPHEE™',
      productId: 'prod_s3x_cophee_01',
      summary: '',
      filePath: '/storage/lab-reports/custom-batch-assay.pdf',
      testDate: '2026-08-20',
    });
  };

  const handleDelete = (id: string) => {
    const updated = reports.filter((r) => r.id !== id);
    setReports(updated);
    mockStore.labReports = updated;
  };

  return (
    <div className="space-y-10">
      <div className="pb-6 border-b border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-2 text-[10px] uppercase tracking-[0.3em] text-amber-400 font-bold mb-1">
            <FileText className="w-3.5 h-3.5" />
            <span>Purity & Verification Assays</span>
          </div>
          <h1 className="font-serif-luxury text-3xl font-black text-white">
            Lab Tests & COA Depository Manager
          </h1>
          <p className="text-xs text-zinc-400 font-light">
            Upload and link third-party laboratory analysis reports directly to customer-facing product pages.
          </p>
        </div>

        <button
          onClick={() => setIsAdding(!isAdding)}
          className="px-5 py-3 bg-gold-gradient text-black font-extrabold text-xs uppercase tracking-wider rounded flex items-center space-x-2 shadow"
        >
          <Plus className="w-4 h-4" />
          <span>{isAdding ? 'Cancel' : 'Upload New Lab Certificate'}</span>
        </button>
      </div>

      {isAdding && (
        <form
          onSubmit={handleAddSubmit}
          className="bg-[#0A0A0D] border border-amber-500/40 rounded-lg p-6 sm:p-8 space-y-4 shadow-2xl animate-in fade-in"
        >
          <h3 className="font-serif-luxury text-lg font-bold text-white uppercase tracking-wider">
            Record Laboratory Test Assay
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1">
                Report Title *
              </label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. S3X COPHEE Heavy Metal & Caffeine Assay"
                className="w-full bg-zinc-950 border border-zinc-700 rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1">
                Batch / Lot Identifier *
              </label>
              <input
                type="text"
                required
                value={form.batchNumber}
                onChange={(e) => setForm({ ...form, batchNumber: e.target.value })}
                placeholder="LOT-S3X-2026A"
                className="w-full bg-zinc-950 border border-zinc-700 rounded px-3 py-2 text-xs text-amber-300 font-mono focus:outline-none focus:border-amber-400"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1">
                Associated Formulation
              </label>
              <select
                value={form.productId}
                onChange={(e) => {
                  const pName = e.target.value === 'prod_s3x_cophee_01' ? 'S3X COPHEE™' : 'PRIMUS COPHEE™ (SPC)';
                  setForm({ ...form, productId: e.target.value, productName: pName });
                }}
                className="w-full bg-zinc-950 border border-zinc-700 rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
              >
                <option value="prod_s3x_cophee_01">S3X COPHEE™</option>
                <option value="prod_primus_cophee_02">PRIMUS COPHEE™ (SPC)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1">
                Test Date
              </label>
              <input
                type="date"
                value={form.testDate}
                onChange={(e) => setForm({ ...form, testDate: e.target.value })}
                className="w-full bg-zinc-950 border border-zinc-700 rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs uppercase tracking-wider text-zinc-400 mb-1">
                Executive Scientific Summary
              </label>
              <textarea
                rows={3}
                value={form.summary}
                onChange={(e) => setForm({ ...form, summary: e.target.value })}
                placeholder="Verified absence of synthetic adulterants, 0.0% caffeine chromatography..."
                className="w-full bg-zinc-950 border border-zinc-700 rounded p-3 text-xs text-white focus:outline-none focus:border-amber-400"
              />
            </div>
          </div>

          <button
            type="submit"
            className="px-6 py-2.5 bg-gold-gradient text-black font-bold text-xs uppercase tracking-wider rounded shadow"
          >
            Publish Laboratory Assay
          </button>
        </form>
      )}

      {/* Reports Grid */}
      <div className="grid grid-cols-1 gap-6">
        {reports.map((report) => (
          <div
            key={report.id}
            className="bg-[#0A0A0D] border border-zinc-800 rounded-lg p-6 sm:p-8 space-y-4 shadow-xl"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-zinc-800">
              <div>
                <span className="text-[10px] text-amber-400 uppercase tracking-widest font-bold block">
                  {report.productName}
                </span>
                <h3 className="font-serif-luxury text-lg font-bold text-white">
                  {report.title}
                </h3>
              </div>

              <div className="flex items-center space-x-3 text-xs">
                <span className="px-2.5 py-1 bg-zinc-950 font-mono text-amber-300 border border-zinc-800 rounded">
                  Lot: {report.batchNumber}
                </span>
                <span className="text-zinc-500 font-mono">{report.testDate}</span>
                <button
                  onClick={() => handleDelete(report.id)}
                  className="p-1.5 text-zinc-500 hover:text-red-400"
                  title="Remove report"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <p className="text-xs text-zinc-300 leading-relaxed font-light">
              {report.summary}
            </p>

            <div className="pt-2 flex items-center justify-between text-xs text-zinc-500">
              <span className="text-emerald-400 flex items-center space-x-1.5">
                <CheckCircle2 className="w-4 h-4" />
                <span>Verified Public Certificate (COA)</span>
              </span>
              <a
                href={report.filePath}
                target="_blank"
                rel="noopener noreferrer"
                className="text-amber-400 hover:underline uppercase text-[11px] font-bold"
              >
                Inspect File PDF ↗
              </a>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
