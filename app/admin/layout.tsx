'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Truck,
  Tag,
  Boxes,
  FileEdit,
  Image as ImageIcon,
  FileText,
  Settings,
  History,
  LogOut,
  Sparkles,
  ExternalLink,
  Users,
  MessageSquareQuote,
  BookOpen,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  // If on admin login page, don't show the administrative sidebar shell
  if (pathname === '/admin/login') {
    return <>{children}</>;
  }

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/admin/login');
  };

  const navLinks = [
    { label: 'Executive Dashboard', href: '/admin', icon: LayoutDashboard },
    { label: 'Client Accounts', href: '/admin/users', icon: Users },
    { label: 'Formulations (Products)', href: '/admin/products', icon: Package },
    { label: 'Orders & Payments', href: '/admin/orders', icon: ShoppingCart },
    { label: 'Shipment & Tracking', href: '/admin/shipments', icon: Truck },
    { label: 'Promotions & Coupons', href: '/admin/coupons', icon: Tag },
    { label: 'Inventory Console', href: '/admin/inventory', icon: Boxes },
    { label: 'Hero & CMS Manager', href: '/admin/cms', icon: FileEdit },
    { label: 'Blog & Editorial CMS', href: '/admin/blogs', icon: BookOpen },
    { label: 'FAQs & Testimonials', href: '/admin/faq-testimonials', icon: MessageSquareQuote },
    { label: 'Media Library', href: '/admin/media', icon: ImageIcon },
    { label: 'Lab Reports & COAs', href: '/admin/documents', icon: FileText },
    { label: 'Tax & Store Settings', href: '/admin/settings', icon: Settings },
    { label: 'Audit Trail', href: '/admin/audit-logs', icon: History },
  ];

  // Ensure Admin CMS is always strictly locked to dark mode
  React.useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.classList.remove('light');
      document.documentElement.classList.add('dark');
      document.documentElement.setAttribute('data-theme', 'dark');
    }
  }, [pathname]);

  return (
    <div className="dark bg-[#050507] text-zinc-100 min-h-screen flex flex-col lg:flex-row [color-scheme:dark]">
      {/* Admin Sidebar Navigation */}
      <aside className="w-full lg:w-72 bg-[#09090C] border-r border-amber-500/20 flex flex-col justify-between p-6 flex-shrink-0">
        <div className="space-y-8">
          {/* Admin Header / Logo */}
          <div className="flex items-center space-x-3 pb-6 border-b border-zinc-800">
            <div className="relative w-9 h-9 flex-shrink-0">
              <Image
                src="/assets/images/goldlogo.png"
                alt="RAWdeoDRIVE™"
                fill
                className="object-contain"
              />
            </div>
            <div>
              <div className="text-xs uppercase tracking-[0.2em] font-black text-gold-gradient">
                RAWdeoDRIVE™
              </div>
              <span className="text-[10px] uppercase tracking-widest text-zinc-500 block font-mono">
                Executive Control
              </span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    'flex items-center space-x-3 px-3.5 py-2.5 rounded text-xs tracking-wider uppercase font-medium transition-all',
                    isActive
                      ? 'bg-amber-400 text-black font-bold shadow-[0_0_15px_rgba(212,175,55,0.4)]'
                      : 'text-zinc-400 hover:text-white hover:bg-zinc-900'
                  )}
                >
                  <Icon className="w-4 h-4 flex-shrink-0" />
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Footer Admin Actions */}
        <div className="pt-6 border-t border-zinc-800 space-y-3">
          <Link
            href="/"
            target="_blank"
            className="flex items-center justify-between px-3 py-2 text-[11px] uppercase tracking-wider text-zinc-400 hover:text-amber-300 transition-colors"
          >
            <span>View Live Storefront</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>

          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center space-x-2 py-2.5 bg-red-950/40 border border-red-500/30 text-red-300 hover:bg-red-900/50 rounded text-xs uppercase tracking-wider font-bold transition-all"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out of Console</span>
          </button>
        </div>
      </aside>

      {/* Admin Content Canvas */}
      <main className="flex-1 bg-[#050507] p-6 sm:p-10 lg:p-12 overflow-y-auto max-w-7xl w-full">
        {children}
      </main>
    </div>
  );
}
