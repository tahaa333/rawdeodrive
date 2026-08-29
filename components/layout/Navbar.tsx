'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { ShoppingBag, Menu, X, User, ChevronRight, Sparkles, Truck, Sun, Moon } from 'lucide-react';
import { useCart } from '@/lib/cart/CartContext';
import { useTheme } from '@/lib/theme/ThemeContext';
import { cn } from '@/lib/utils';

export function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [announcement, setAnnouncement] = useState<{ enabled: boolean; text: string; loaded: boolean }>({
    enabled: false,
    text: '',
    loaded: false,
  });
  const { itemCount, setIsCartOpen } = useCart();
  const { mode, toggleMode } = useTheme();
  const pathname = usePathname();

  // Hide customer navbar on all /admin pages
  if (pathname?.startsWith('/admin')) {
    return null;
  }

  // Fetch live announcement settings on mount
  useEffect(() => {
    async function loadSettings() {
      try {
        const res = await fetch('/api/settings', { cache: 'no-store' });
        const data = await res.json();
        if (data.success && data.settings) {
          setAnnouncement({
            enabled: Boolean(data.settings.announcementEnabled),
            text: data.settings.announcementText || '',
            loaded: true,
          });
        } else {
          setAnnouncement((prev) => ({ ...prev, loaded: true }));
        }
      } catch (e) {
        console.warn('Failed to load announcement settings:', e);
        setAnnouncement((prev) => ({ ...prev, loaded: true }));
      }
    }
    loadSettings();
  }, []);

  // Scroll detection for sticky luxury blur
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [mobileMenuOpen]);

  const navLinksLeft = [
    { label: 'Shop', href: '/shop' },
    { label: 'Catalogue', href: '/catalogue' },
    { label: 'Brand Story', href: '/about' },
  ];

  const navLinksRight = [
    { label: 'Lab Reports', href: '/lab-reports' },
    { label: 'Contact', href: '/contact' },
  ];

  const allNavLinks = [
    { label: 'Home', href: '/' },
    { label: 'Shop All Formulations', href: '/shop' },
    { label: 'Catalogue', href: '/catalogue' },
    { label: 'Brand Story & Philosophy', href: '/about' },
    { label: 'Lab Reports & Certificates', href: '/lab-reports' },
    { label: 'Concierge & Contact', href: '/contact' },
    { label: 'Track Your Order', href: '/track-order' },
    { label: 'Client Account', href: '/account' },
  ];

  return (
    <>
      <header
        className={cn(
          'fixed top-0 left-0 right-0 z-50 transition-all duration-500 border-b',
          isScrolled
            ? 'bg-[#050505]/95 dark:bg-[#050505]/95 bg-[#FBF9F5]/95 backdrop-blur-md border-amber-500/20 dark:border-amber-500/20 border-[#D4AF37]/30 py-0 shadow-[0_10px_30px_rgba(0,0,0,0.8)] dark:shadow-[0_10px_30px_rgba(0,0,0,0.8)] shadow-[0_10px_30px_rgba(184,134,11,0.08)]'
            : 'bg-gradient-to-b from-black/95 via-black/85 to-transparent dark:from-black/95 dark:via-black/85 dark:to-transparent from-[#FBF9F5]/95 via-[#FBF9F5]/85 to-transparent border-white/5 dark:border-white/5 border-[#D4AF37]/15 py-0'
        )}
      >
        {/* ================= TOP BAR GLOBAL ANNOUNCEMENT ================= */}
        {announcement.loaded && announcement.enabled && Boolean(announcement.text) && (
          <div className="bg-gradient-to-r dark:from-[#0E0906] dark:via-[#1F1407] dark:to-[#0E0906] from-[#FAF4EA] via-[#F4E9D5] to-[#FAF4EA] border-b border-amber-500/30 dark:border-amber-500/30 border-[#D4AF37]/40 py-2 px-4 text-center">
            <div className="max-w-7xl mx-auto flex items-center justify-center space-x-2 text-[10px] sm:text-[11px] font-mono tracking-[0.2em] uppercase text-amber-900 dark:text-amber-300">
              <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 animate-pulse flex-shrink-0" />
              <span className="font-semibold">{announcement.text}</span>
            </div>
          </div>
        )}

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5">
          {/* ================= DESKTOP NAVBAR ================= */}
          <div className="hidden lg:grid grid-cols-12 items-center">
            {/* 1. Left: Secondary Text Logo + Left Links */}
            <div className="col-span-5 flex items-center space-x-8">
              <Link href="/" className="group flex items-center space-x-2 flex-shrink-0" title="RAWdeoDRIVE™">
                <div className="relative h-7 w-28 transition-transform duration-300 group-hover:scale-105">
                  <Image
                    src="/assets/images/rawwhite.png"
                    alt="RAWdeoDRIVE Secondary Mark"
                    fill
                    className="object-contain object-left filter dark:brightness-110 dark:invert-0 invert contrast-125"
                    priority
                  />
                </div>
              </Link>

              <nav className="flex items-center space-x-6">
                {navLinksLeft.map((link) => {
                  const isActive = pathname === link.href;
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      className={cn(
                        'text-xs tracking-[0.2em] uppercase font-medium transition-all duration-300 relative py-1',
                        isActive
                          ? 'text-amber-800 dark:text-amber-400 font-bold'
                          : 'text-zinc-700 dark:text-zinc-300 hover:text-amber-700 dark:hover:text-amber-300'
                      )}
                    >
                      {link.label}
                      {isActive && (
                        <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-amber-400 via-amber-500 to-amber-700 rounded-full" />
                      )}
                    </Link>
                  );
                })}
              </nav>
            </div>

            {/* 2. Center: Primary RAWdeoDRIVE Emblem Logo */}
            <div className="col-span-2 flex justify-center">
              <Link href="/" className="group relative block" title="RAWdeoDRIVE Homepage">
                <div className="relative w-28 h-16 sm:w-32 sm:h-18 transition-transform duration-500 group-hover:scale-105">
                  <Image
                    src="/assets/images/logo.png"
                    alt="RAWdeoDRIVE Primary Logo"
                    fill
                    className="object-contain drop-shadow-[0_0_15px_rgba(212,175,55,0.45)]"
                    priority
                  />
                </div>
              </Link>
            </div>

            {/* 3. Right: Right Navigation Links + Track Order + Profile + Theme Switcher + Cart Icon */}
            <div className="col-span-5 flex items-center justify-end space-x-6">
              <nav className="flex items-center space-x-6">
                {navLinksRight.map((link) => {
                  const isActive = pathname === link.href;
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      className={cn(
                        'text-xs tracking-[0.2em] uppercase font-medium transition-all duration-300 relative py-1',
                        isActive
                          ? 'text-amber-800 dark:text-amber-400 font-bold'
                          : 'text-zinc-700 dark:text-zinc-300 hover:text-amber-700 dark:hover:text-amber-300'
                      )}
                    >
                      {link.label}
                      {isActive && (
                        <span className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-amber-400 via-amber-500 to-amber-700 rounded-full" />
                      )}
                    </Link>
                  );
                })}
              </nav>

              {/* Action Icons: Track Order -> Profile -> Theme Toggle -> Cart */}
              <div className="flex items-center space-x-3 pl-2 border-l border-zinc-300 dark:border-zinc-800">
                {/* Theme Mode Toggle Button */}
                <button
                  onClick={toggleMode}
                  className="p-2 text-zinc-700 dark:text-zinc-300 hover:text-amber-700 dark:hover:text-amber-400 transition-colors relative group flex items-center"
                  title={mode === 'dark' ? 'Switch to Imperial Alabaster Light Mode' : 'Switch to Luxury Dark Mode'}
                  aria-label="Toggle Theme Mode"
                >
                  {mode === 'dark' ? (
                    <Sun className="w-5 h-5 transition-transform duration-300 group-hover:rotate-45 text-amber-300" />
                  ) : (
                    <Moon className="w-5 h-5 transition-transform duration-300 group-hover:-rotate-12 text-amber-800" />
                  )}
                </button>

                {/* Track Order Icon Button */}
                <Link
                  href="/track-order"
                  className={cn(
                    'p-2 text-zinc-700 dark:text-zinc-300 hover:text-amber-700 dark:hover:text-amber-400 transition-colors relative group flex items-center',
                    pathname === '/track-order' ? 'text-amber-700 dark:text-amber-400 font-bold' : ''
                  )}
                  title="Track Your Order"
                  aria-label="Track Your Order"
                >
                  <Truck className="w-5 h-5 transition-transform duration-300 group-hover:scale-110" />
                </Link>

                {/* User Profile Icon Button */}
                <Link
                  href="/account"
                  className={cn(
                    'p-2 text-zinc-700 dark:text-zinc-300 hover:text-amber-700 dark:hover:text-amber-400 transition-colors relative group flex items-center',
                    pathname.startsWith('/account') || pathname === '/login' ? 'text-amber-700 dark:text-amber-400 font-bold' : ''
                  )}
                  title="Client Account & Orders"
                  aria-label="Client Account & Orders"
                >
                  <User className="w-5 h-5 transition-transform duration-300 group-hover:scale-110" />
                </Link>

                {/* Cart Drawer Trigger Button */}
                <button
                  onClick={() => setIsCartOpen(true)}
                  className="relative p-2 text-zinc-800 dark:text-zinc-200 hover:text-amber-700 dark:hover:text-amber-400 transition-colors group flex items-center space-x-2"
                  aria-label={`Shopping Cart with ${itemCount} items`}
                >
                  <div className="relative">
                    <ShoppingBag className="w-5 h-5 transition-transform duration-300 group-hover:scale-110" />
                    {itemCount > 0 && (
                      <span className="absolute -top-2 -right-2 bg-gradient-to-r from-amber-400 via-amber-500 to-amber-600 text-black font-bold text-[10px] w-4 h-4 rounded-full flex items-center justify-center shadow-lg animate-pulse-slow">
                        {itemCount}
                      </span>
                    )}
                  </div>
                  <span className="text-[11px] tracking-[0.18em] uppercase hidden xl:inline-block font-semibold">
                    Cart
                  </span>
                </button>
              </div>
            </div>
          </div>

          {/* ================= MOBILE NAVBAR ================= */}
          <div className="flex lg:hidden items-center justify-between">
            {/* Hamburger Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-zinc-800 dark:text-zinc-300 hover:text-amber-600 dark:hover:text-amber-400 focus:outline-none transition-colors"
              aria-label="Toggle Navigation Menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>

            {/* Both Logos Side by Side on Mobile */}
            <Link href="/" className="flex items-center space-x-3" onClick={() => setMobileMenuOpen(false)}>
              <div className="relative w-12 h-12">
                <Image
                  src="/assets/images/logo.png"
                  alt="RAWdeoDRIVE Primary Logo"
                  fill
                  className="object-contain drop-shadow-[0_0_8px_rgba(212,175,55,0.3)]"
                />
              </div>
              <div className="relative h-5 w-24">
                <Image
                  src="/assets/images/rawwhite.png"
                  alt="RAWdeoDRIVE Wordmark"
                  fill
                  className="object-contain object-left filter dark:brightness-110 dark:invert-0 invert contrast-125"
                />
              </div>
            </Link>

            {/* Mobile Action Icons: Theme Toggle + Track Order + User Profile + Cart Trigger */}
            <div className="flex items-center space-x-1">
              <button
                onClick={toggleMode}
                className="p-1.5 text-zinc-700 dark:text-zinc-300 hover:text-amber-600 dark:hover:text-amber-400 transition-colors"
                title={mode === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                aria-label="Toggle Theme Mode"
              >
                {mode === 'dark' ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4 text-amber-800" />}
              </button>
              <Link
                href="/track-order"
                className="p-1.5 text-zinc-700 dark:text-zinc-300 hover:text-amber-600 dark:hover:text-amber-400 transition-colors"
                title="Track Order"
                aria-label="Track Order"
              >
                <Truck className="w-4 h-4 sm:w-5 sm:h-5" />
              </Link>
              <Link
                href="/account"
                className="p-1.5 text-zinc-700 dark:text-zinc-300 hover:text-amber-600 dark:hover:text-amber-400 transition-colors"
                title="User Profile"
                aria-label="User Profile"
              >
                <User className="w-4 h-4 sm:w-5 sm:h-5" />
              </Link>
              <button
                onClick={() => setIsCartOpen(true)}
                className="relative p-1.5 text-zinc-800 dark:text-zinc-200 hover:text-amber-600 dark:hover:text-amber-400 transition-colors"
                aria-label={`Shopping Cart with ${itemCount} items`}
              >
                <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5" />
                {itemCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-amber-400 text-black font-bold text-[10px] w-4 h-4 rounded-full flex items-center justify-center">
                    {itemCount}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* ================= MOBILE ANIMATED DRAWER ================= */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 bg-[#050505]/98 dark:bg-[#050505]/98 bg-[#FBF9F5]/98 backdrop-blur-xl lg:hidden flex flex-col justify-between pt-24 pb-8 px-6 animate-in fade-in duration-300">
          <div className="space-y-6">
            <div className="text-center pb-4 border-b border-amber-500/20 dark:border-amber-500/20 border-[#D4AF37]/30">
              <div className="text-[11px] uppercase tracking-[0.3em] text-amber-600 dark:text-amber-400 font-semibold">
                The Art of Health
              </div>
              <div className="text-xs text-zinc-600 dark:text-zinc-400 mt-1 tracking-wider">
                Creative Health Culture
              </div>
            </div>

            <nav className="flex flex-col space-y-4">
              {allNavLinks.map((link) => {
                const isActive = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={cn(
                      'flex items-center justify-between py-2 text-sm tracking-[0.2em] uppercase transition-colors',
                      isActive
                        ? 'text-amber-800 dark:text-amber-400 font-bold'
                        : 'text-zinc-800 dark:text-zinc-300 hover:text-amber-600 dark:hover:text-white'
                    )}
                  >
                    <span>{link.label}</span>
                    <ChevronRight className="w-4 h-4 text-amber-500/50" />
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="space-y-4 pt-6 border-t border-zinc-300 dark:border-zinc-800 text-center">
            {/* Theme Toggle Button inside mobile drawer */}
            <button
              onClick={toggleMode}
              className="w-full py-2.5 px-4 bg-zinc-100 dark:bg-zinc-900 border border-amber-500/30 rounded flex items-center justify-center space-x-2 text-xs uppercase tracking-wider font-semibold text-zinc-800 dark:text-zinc-200 hover:border-amber-400 transition-colors"
            >
              {mode === 'dark' ? (
                <>
                  <Sun className="w-4 h-4 text-amber-400" />
                  <span>Switch to Imperial Light Mode</span>
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4 text-amber-800" />
                  <span>Switch to Luxury Dark Mode</span>
                </>
              )}
            </button>

            <button
              onClick={() => {
                setMobileMenuOpen(false);
                setIsCartOpen(true);
              }}
              className="w-full py-3 bg-gradient-to-r from-amber-300 via-amber-400 to-amber-600 text-black font-bold text-xs uppercase tracking-[0.2em] rounded-sm shadow-lg"
            >
              View Cart ({itemCount})
            </button>
            <p className="text-[11px] text-zinc-600 dark:text-zinc-500 tracking-widest uppercase">
              RAWdeoDRIVE™ · USA Direct Concierge
            </p>
          </div>
        </div>
      )}
    </>
  );
}

export default Navbar;
