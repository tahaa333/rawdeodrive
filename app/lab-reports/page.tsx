import React from 'react';
import Link from 'next/link';
import { ShieldCheck, FileText, Download, Sparkles, CheckCircle2 } from 'lucide-react';
import mockStore from '@/lib/db/mockStore';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Lab Tests & Reports | Third-Party Botanical Assays',
  description: 'Verified third-party laboratory analysis and COAs for RAWdeoDRIVE caffeine-free Cophee formulations.',
};

export default function LabReportsPage() {
  const reports = mockStore.labReports;

  return (
    <div className="bg-[#050505] dark:bg-[#050505] bg-[#FAF7F2] text-[#18130E] dark:text-white pt-28 pb-28 min-h-screen transition-colors duration-500">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-amber-100 dark:bg-amber-950/40 border border-amber-600/30 dark:border-amber-500/30 text-amber-900 dark:text-amber-300 text-xs tracking-[0.3em] uppercase font-semibold">
            <ShieldCheck className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
            <span>Purity Verification</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-serif-luxury font-black text-gold-gradient tracking-tight">
            LAB TESTS & CERTIFICATES (COA)
          </h1>

          <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 font-light max-w-xl mx-auto leading-relaxed">
            Science provides the structure. Experience provides the meaning. We publish independent third-party assays verifying 100% caffeine-free purity, adaptogenic bio-actives, and heavy metal screens.
          </p>
        </div>

        {/* Quality Standards Banner */}
        <div className="bg-white dark:bg-[#0C0C0E] border border-[#D4AF37]/35 dark:border-amber-500/20 rounded-lg p-6 sm:p-8 grid grid-cols-1 md:grid-cols-3 gap-6 text-center shadow-[0_10px_35px_rgba(184,134,11,0.06)] dark:shadow-none">
          <div className="space-y-1">
            <div className="text-amber-800 dark:text-amber-400 font-bold text-lg">0.0% Caffeine</div>
            <p className="text-xs text-zinc-600 dark:text-zinc-400 font-light">
              HPLC chromatography verified zero synthetic or natural caffeine.
            </p>
          </div>

          <div className="space-y-1">
            <div className="text-amber-800 dark:text-amber-400 font-bold text-lg">Heavy Metal Screen</div>
            <p className="text-xs text-zinc-600 dark:text-zinc-400 font-light">
              ICP-MS tested for Lead, Arsenic, Cadmium, and Mercury well below USP standards.
            </p>
          </div>

          <div className="space-y-1">
            <div className="text-amber-800 dark:text-amber-400 font-bold text-lg">Active Bio-Markers</div>
            <p className="text-xs text-zinc-600 dark:text-zinc-400 font-light">
              Standardized Cordycepin, Beta-Glucans, and Macamides potency verified.
            </p>
          </div>
        </div>

        {/* Reports List */}
        <div className="space-y-6">
          <h2 className="font-serif-luxury text-xl font-bold text-zinc-900 dark:text-white uppercase tracking-wider">
            Official Certificates of Analysis
          </h2>

          <div className="grid grid-cols-1 gap-6">
            {reports.map((report) => (
              <div
                key={report.id}
                className="bg-white dark:bg-[#0A0A0D] border border-zinc-200 dark:border-zinc-800 hover:border-amber-500/40 rounded-lg p-6 sm:p-8 space-y-4 transition-colors shadow-sm"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-zinc-200 dark:border-zinc-800">
                  <div>
                    <span className="text-[10px] uppercase tracking-widest text-amber-800 dark:text-amber-400 font-bold block">
                      {report.productName}
                    </span>
                    <h3 className="font-serif-luxury text-lg font-bold text-zinc-900 dark:text-white">
                      {report.title}
                    </h3>
                  </div>

                  <div className="flex items-center space-x-3 text-xs text-zinc-600 dark:text-zinc-400 font-mono">
                    <span className="px-2.5 py-1 bg-amber-50 dark:bg-zinc-900 border border-amber-200 dark:border-zinc-700 rounded text-amber-900 dark:text-amber-300">
                      Lot: {report.batchNumber}
                    </span>
                    <span>Date: {report.testDate}</span>
                  </div>
                </div>

                <p className="text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed font-light">
                  {report.summary}
                </p>

                <div className="pt-2 flex items-center justify-between">
                  <div className="flex items-center space-x-2 text-xs text-emerald-600 dark:text-emerald-400 font-medium">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Pass / Verified Purity</span>
                  </div>

                  <a
                    href={report.filePath}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center space-x-2 px-4 py-2 bg-amber-50 dark:bg-zinc-900 border border-amber-500/40 text-amber-900 dark:text-amber-300 hover:bg-amber-500 hover:text-white dark:hover:text-white text-xs font-bold uppercase tracking-wider rounded transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download Report PDF</span>
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
