'use client';

import React, { useState } from 'react';
import { Share2, Check, Copy } from 'lucide-react';
import { XIcon, FacebookIcon, WhatsAppIcon } from '@/components/ui/SocialIcons';

interface BlogShareBarProps {
  title: string;
  url: string;
}

export default function BlogShareBar({ title, url }: BlogShareBarProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      if (typeof window !== 'undefined' && navigator.clipboard) {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 3000);
      }
    } catch (e) {
      console.warn('Clipboard copy failed:', e);
    }
  };

  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
      <div className="flex items-center space-x-2 text-xs uppercase tracking-widest text-zinc-500 font-mono font-bold">
        <Share2 className="w-4 h-4 text-amber-500" />
        <span>Share This Editorial</span>
      </div>

      <div className="flex items-center space-x-3">
        {/* X / Twitter */}
        <a
          href={`https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`}
          target="_blank"
          rel="noopener noreferrer"
          className="p-2.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:border-amber-500 rounded-full text-zinc-700 dark:text-zinc-300 hover:text-amber-500 transition-colors shadow-sm"
          title="Share on X"
        >
          <XIcon className="w-3.5 h-3.5" />
        </a>

        {/* Facebook */}
        <a
          href={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`}
          target="_blank"
          rel="noopener noreferrer"
          className="p-2.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:border-amber-500 rounded-full text-zinc-700 dark:text-zinc-300 hover:text-amber-500 transition-colors shadow-sm"
          title="Share on Facebook"
        >
          <FacebookIcon className="w-3.5 h-3.5" />
        </a>

        {/* WhatsApp */}
        <a
          href={`https://api.whatsapp.com/send?text=${encodedTitle}%20${encodedUrl}`}
          target="_blank"
          rel="noopener noreferrer"
          className="p-2.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:border-amber-500 rounded-full text-zinc-700 dark:text-zinc-300 hover:text-amber-500 transition-colors shadow-sm"
          title="Share on WhatsApp"
        >
          <WhatsAppIcon className="w-3.5 h-3.5" />
        </a>

        {/* Copy Link */}
        <button
          onClick={handleCopy}
          className="px-3.5 py-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:border-amber-500 rounded-full text-xs font-mono text-zinc-700 dark:text-zinc-300 hover:text-amber-500 flex items-center space-x-1.5 transition-colors shadow-sm"
          title="Copy article link"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-emerald-500 dark:text-emerald-400 font-bold">Copied!</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>Copy Link</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
