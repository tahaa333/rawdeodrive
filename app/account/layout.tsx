'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  User,
  Package,
  MapPin,
  Shield,
  LogOut,
  Sparkles,
  ChevronRight,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export default function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [userName, setUserName] = useState<string>('Private Client');

  useEffect(() => {
    fetch('/api/account/profile')
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.user?.name) {
          setUserName(data.user.name);
        }
      })
      .catch(() => {});
  }, []);

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  };

  const navItems = [
    { label: 'Account Overview', href: '/account', icon: User },
    { label: 'Orders & Shipments', href: '/account/orders', icon: Package },
    { label: 'Saved Addresses', href: '/account/addresses', icon: MapPin },
    { label: 'Security & Verification', href: '/account/security', icon: Shield },
  ];

  return (
    <div className="bg-[#050505] dark:bg-[#050505] bg-[#FAF4EB] text-[#18130E] dark:text-white pt-28 pb-28 min-h-screen transition-colors duration-500">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Portal Header */}
        <div className="mb-10 pb-6 border-b border-zinc-200 dark:border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center space-x-2 text-[10px] uppercase tracking-[0.3em] text-amber-800 dark:text-amber-400 font-bold mb-1">
              <Sparkles className="w-3 h-3 text-amber-600 dark:text-amber-400" />
              <span>RAWdeoDRIVE™ Client Sanctuary</span>
            </div>
            <h1 className="font-serif-luxury text-3xl font-black text-zinc-900 dark:text-white">
              {userName}
            </h1>
          </div>

          <div className="flex items-center space-x-4">
            <Link
              href="/shop"
              className="px-4 py-2 bg-white dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 hover:border-amber-500 text-xs font-semibold uppercase tracking-wider rounded transition-colors text-zinc-900 dark:text-white shadow-sm"
            >
              Explore Shop
            </Link>
            <button
              onClick={handleLogout}
              className="px-4 py-2 bg-red-100 dark:bg-red-950/40 border border-red-300 dark:border-red-500/30 text-red-900 dark:text-red-300 hover:bg-red-200 dark:hover:bg-red-900/50 text-xs font-semibold uppercase tracking-wider rounded transition-colors flex items-center space-x-1.5"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Sidebar Navigation (3 cols) */}
          <aside className="lg:col-span-3 space-y-2">
            <div className="bg-white dark:bg-[#0C0C0E] border border-[#D4AF37]/35 dark:border-amber-500/20 rounded-lg p-3 space-y-1 shadow-[0_10px_35px_rgba(184,134,11,0.06)] dark:shadow-none">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      'flex items-center justify-between px-3.5 py-3 rounded text-xs tracking-wider uppercase font-medium transition-all',
                      isActive
                        ? 'bg-amber-400 text-black font-bold shadow'
                        : 'text-zinc-600 dark:text-zinc-400 hover:text-black dark:hover:text-white hover:bg-amber-50 dark:hover:bg-zinc-900'
                    )}
                  >
                    <div className="flex items-center space-x-3">
                      <Icon className="w-4 h-4" />
                      <span>{item.label}</span>
                    </div>
                    <ChevronRight className={cn('w-3.5 h-3.5', isActive ? 'text-black' : 'text-zinc-400 dark:text-zinc-600')} />
                  </Link>
                );
              })}
            </div>

            <div className="p-4 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded text-[11px] text-zinc-600 dark:text-zinc-500 leading-relaxed">
              Need personalized formulation advice? Contact our private concierge at{' '}
              <a href="mailto:concierge@rawdeodrive.com" className="text-amber-800 dark:text-amber-400 underline font-medium">
                concierge@rawdeodrive.com
              </a>
            </div>
          </aside>

          {/* Main Content Area (9 cols) */}
          <main className="lg:col-span-9">{children}</main>
        </div>
      </div>
    </div>
  );
}
