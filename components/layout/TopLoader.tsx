'use client';

import React, { useEffect, useState, useRef } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';

export default function TopLoader() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [active, setActive] = useState(false);
  const [progress, setProgress] = useState(0);
  const safetyTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Complete and hide whenever pathname or searchParams change
  useEffect(() => {
    if (active) {
      setProgress(100);
      const hideTimer = setTimeout(() => {
        setActive(false);
        setProgress(0);
      }, 350);
      return () => clearTimeout(hideTimer);
    }
  }, [pathname, searchParams]);

  // Intercept internal link clicks to display progress bar
  useEffect(() => {
    const handleDocumentClick = (e: MouseEvent) => {
      const target = (e.target as HTMLElement).closest('a');
      if (!target) return;

      const href = target.getAttribute('href');
      if (!href) return;

      // Ignore external, anchors, mailto, tel, downloads, target="_blank"
      if (
        href.startsWith('http') ||
        href.startsWith('#') ||
        href.startsWith('mailto:') ||
        href.startsWith('tel:') ||
        target.getAttribute('target') === '_blank' ||
        e.ctrlKey ||
        e.metaKey ||
        e.shiftKey
      ) {
        return;
      }

      // Ignore if clicking the exact current full URL
      const currentUrl = window.location.pathname + window.location.search;
      if (href === currentUrl) return;

      // Clear any prior safety timeout
      if (safetyTimeoutRef.current) {
        clearTimeout(safetyTimeoutRef.current);
      }

      // Start progress bar
      setActive(true);
      setProgress(25);

      const t1 = setTimeout(() => setProgress((p) => (p < 65 ? 65 : p)), 120);
      const t2 = setTimeout(() => setProgress((p) => (p < 85 ? 85 : p)), 350);

      // GUARANTEED FAIL-SAFE TIMEOUT: Under NO circumstances can it stay stuck > 1.8 seconds!
      safetyTimeoutRef.current = setTimeout(() => {
        setProgress(100);
        setTimeout(() => {
          setActive(false);
          setProgress(0);
        }, 300);
      }, 1800);

      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
      };
    };

    document.addEventListener('click', handleDocumentClick, { capture: true });
    return () => {
      document.removeEventListener('click', handleDocumentClick, { capture: true });
      if (safetyTimeoutRef.current) clearTimeout(safetyTimeoutRef.current);
    };
  }, []);

  if (!active && progress === 0) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 h-[3px] z-[99999] pointer-events-none overflow-hidden transition-opacity duration-300"
      style={{ opacity: progress === 100 ? 0 : 1 }}
    >
      <div
        className="h-full bg-gradient-to-r from-[#D4AF37] via-[#FFF3B0] to-[#D4AF37] shadow-[0_0_15px_rgba(212,175,55,0.9)]"
        style={{
          width: `${progress}%`,
          transition: 'width 250ms ease-out, opacity 300ms ease-in-out',
        }}
      />
    </div>
  );
}
