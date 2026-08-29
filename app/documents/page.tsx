import React from 'react';
import Link from 'next/link';
import { FileText, Download, Sparkles, BookOpen } from 'lucide-react';
import mockStore from '@/lib/db/mockStore';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Documents & Sommelier Guides | RAWdeoDRIVE™',
  description: 'Access official brand manifestos, brewing ritual guides, and quality declarations.',
};

export default function DocumentsPage() {
  const docs = mockStore.documents;

  return (
    <div className="bg-[#050505] dark:bg-[#050505] bg-[#FAF7F2] text-[#18130E] dark:text-white pt-28 pb-28 min-h-screen transition-colors duration-500">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="text-center space-y-4">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-amber-100 dark:bg-amber-950/40 border border-amber-600/30 dark:border-amber-500/30 text-amber-900 dark:text-amber-300 text-xs tracking-[0.3em] uppercase font-semibold">
            <BookOpen className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
            <span>Official Publications</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-serif-luxury font-black text-gold-gradient tracking-tight">
            DOCUMENTS & RITUAL GUIDES
          </h1>

          <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 font-light max-w-lg mx-auto">
            Explore our curated sommelier brewing guides, botanical manifestos, and brand literature.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6">
          {docs.map((doc) => (
            <div
              key={doc.id}
              className="bg-white dark:bg-[#0C0C0E] border border-zinc-200 dark:border-zinc-800 hover:border-amber-500/40 rounded-lg p-6 sm:p-8 space-y-3 transition-colors shadow-sm"
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] uppercase tracking-widest text-amber-800 dark:text-amber-400 font-bold">
                  {doc.type.replace(/_/g, ' ')}
                </span>
                <span className="text-xs text-zinc-500 font-mono">PDF Document</span>
              </div>

              <h2 className="font-serif-luxury text-lg font-bold text-zinc-900 dark:text-white">
                {doc.title}
              </h2>

              <p className="text-xs text-zinc-700 dark:text-zinc-300 font-light leading-relaxed">
                {doc.summary}
              </p>

              <div className="pt-3">
                <a
                  href={doc.filePath}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center space-x-2 px-4 py-2 bg-amber-50 dark:bg-zinc-900 border border-amber-500/40 text-amber-900 dark:text-amber-300 hover:bg-amber-500 hover:text-white dark:hover:text-white text-xs font-bold uppercase tracking-wider rounded transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download Publication</span>
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
