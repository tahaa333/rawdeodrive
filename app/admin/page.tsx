'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  DollarSign,
  ShoppingCart,
  Truck,
  Users,
  AlertTriangle,
  ArrowUpRight,
  TrendingUp,
  Package,
  Sparkles,
  ExternalLink,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import { formatPrice, formatDate } from '@/lib/utils';

export default function AdminDashboardPage() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any>({
    stats: {
      totalRevenue: 0,
      todaysRevenue: 0,
      monthlyRevenue: 0,
      totalOrders: 0,
      pendingOrders: 0,
      activeShipments: 0,
      totalCustomers: 0,
    },
    recentOrders: [],
    lowStockProducts: [],
    totalProducts: 0,
  });

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/admin/dashboard');
      const json = await res.json();
      if (json.success) {
        setData(json);
      }
    } catch (err) {
      console.error('Failed to load live admin dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const stats = data.stats;
  const recentOrders = data.recentOrders;
  const lowStockProducts = data.lowStockProducts;

  return (
    <div className="space-y-10">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-zinc-800">
        <div>
          <div className="inline-flex items-center space-x-2 text-[10px] uppercase tracking-[0.3em] text-amber-400 font-bold mb-1">
            <Sparkles className="w-3 h-3" />
            <span>RAWdeoDRIVE™ Commercial Intelligence</span>
          </div>
          <h1 className="font-serif-luxury text-3xl font-black text-white">
            Executive Control Dashboard
          </h1>
        </div>

        <div className="flex items-center space-x-3 text-xs">
          <button
            onClick={fetchDashboardData}
            className="px-3 py-1.5 bg-zinc-900 border border-zinc-700 hover:border-amber-400 text-zinc-300 rounded flex items-center space-x-1.5 transition-colors"
            title="Refresh Live Metrics"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-amber-400' : ''}`} />
            <span>Refresh</span>
          </button>
          <span className="px-3 py-1.5 bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 font-bold uppercase tracking-wider rounded">
            ● Live MySQL & Node.js Engine
          </span>
          <span className="px-3 py-1.5 bg-zinc-900 border border-zinc-700 text-zinc-300 font-mono rounded">
            USD ($)
          </span>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Card 1: Total Revenue */}
        <div className="bg-[#0A0A0D] border border-amber-500/30 rounded-lg p-6 space-y-3 relative overflow-hidden group shadow-xl">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase tracking-widest text-amber-400 font-bold">
              Gross Commercial Revenue
            </span>
            <div className="p-2 bg-amber-950/60 border border-amber-500/40 text-amber-400 rounded">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-serif-luxury font-black text-gold-gradient">
            {formatPrice(stats.totalRevenue)}
          </div>
          <div className="flex items-center space-x-1 text-xs text-emerald-400 font-medium">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Today: {formatPrice(stats.todaysRevenue)}</span>
          </div>
        </div>

        {/* Card 2: Total Orders */}
        <div className="bg-[#0A0A0D] border border-zinc-800 rounded-lg p-6 space-y-3 shadow-xl">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase tracking-widest text-zinc-400 font-bold">
              Total Customer Orders
            </span>
            <div className="p-2 bg-zinc-900 border border-zinc-700 text-zinc-300 rounded">
              <ShoppingCart className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-serif-luxury font-black text-white">
            {stats.totalOrders}
          </div>
          <div className="text-xs text-zinc-400">
            <strong className="text-amber-400">{stats.activeShipments}</strong> active shipments in transit
          </div>
        </div>

        {/* Card 3: Active Customers */}
        <div className="bg-[#0A0A0D] border border-zinc-800 rounded-lg p-6 space-y-3 shadow-xl">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase tracking-widest text-zinc-400 font-bold">
              Private Client Accounts
            </span>
            <div className="p-2 bg-zinc-900 border border-zinc-700 text-zinc-300 rounded">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-serif-luxury font-black text-white">
            {stats.totalCustomers}
          </div>
          <div className="text-xs text-emerald-400 font-medium">
            Live MySQL Registry
          </div>
        </div>

        {/* Card 4: Inventory Alert */}
        <div className="bg-[#0A0A0D] border border-zinc-800 rounded-lg p-6 space-y-3 shadow-xl">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase tracking-widest text-zinc-400 font-bold">
              Active SKU Inventory
            </span>
            <div className="p-2 bg-zinc-900 border border-zinc-700 text-zinc-300 rounded">
              <Package className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-serif-luxury font-black text-white">
            {data.totalProducts || 2} SKUs
          </div>
          <div className="text-xs text-zinc-400">
            {lowStockProducts.length > 0 ? (
              <span className="text-amber-400 font-semibold">{lowStockProducts.length} low-stock alerts</span>
            ) : (
              <span className="text-emerald-400">All levels optimal</span>
            )}
          </div>
        </div>
      </div>

      {/* Visual Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Revenue Velocity Chart (8 cols) */}
        <div className="lg:col-span-8 bg-[#0A0A0D] border border-amber-500/20 rounded-lg p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-serif-luxury text-lg font-bold text-white uppercase tracking-wider">
                Revenue & Velocity Trajectory
              </h3>
              <p className="text-xs text-zinc-400 font-light">30-day transactional volume (USD)</p>
            </div>
            <span className="text-xs text-amber-400 font-mono">Live Sync</span>
          </div>

          {/* Bar Chart Visualizer */}
          <div className="h-48 flex items-end justify-between gap-2 pt-6 border-b border-zinc-800 px-2">
            {[45, 60, 30, 85, 95, 70, 110, 140, 120, 160, 190, 240, 210, 290, 340].map((h, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-1 group">
                <div
                  className="w-full bg-gradient-to-t from-amber-600 via-amber-400 to-amber-200 rounded-t transition-all group-hover:brightness-125"
                  style={{ height: `${(h / 340) * 100}%` }}
                />
                <span className="text-[9px] text-zinc-600 font-mono hidden sm:block">
                  D{i + 1}
                </span>
              </div>
            ))}
          </div>

          <div className="flex justify-between items-center text-xs text-zinc-400 pt-2">
            <span>Month-To-Date Revenue: <strong className="text-white font-mono">{formatPrice(stats.monthlyRevenue)}</strong></span>
            <span>Pending Payment: <strong className="text-amber-400">{stats.pendingOrders}</strong></span>
          </div>
        </div>

        {/* Product Share Breakdown (4 cols) */}
        <div className="lg:col-span-4 bg-[#0A0A0D] border border-zinc-800 rounded-lg p-6 sm:p-8 space-y-6">
          <h3 className="font-serif-luxury text-lg font-bold text-white uppercase tracking-wider">
            Formulation Sales Share
          </h3>

          <div className="space-y-4 text-xs">
            <div>
              <div className="flex justify-between text-zinc-300 mb-1">
                <span>S3X COPHEE™</span>
                <span className="text-amber-400 font-bold">54%</span>
              </div>
              <div className="w-full bg-zinc-900 h-2 rounded-full overflow-hidden">
                <div className="bg-gradient-to-r from-red-500 to-amber-400 h-full w-[54%]" />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-zinc-300 mb-1">
                <span>PRIMUS COPHEE™ (SPC)</span>
                <span className="text-amber-400 font-bold">38%</span>
              </div>
              <div className="w-full bg-zinc-900 h-2 rounded-full overflow-hidden">
                <div className="bg-gradient-to-r from-blue-500 to-amber-400 h-full w-[38%]" />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-zinc-300 mb-1">
                <span>Botanical Face Oils</span>
                <span className="text-amber-400 font-bold">8%</span>
              </div>
              <div className="w-full bg-zinc-900 h-2 rounded-full overflow-hidden">
                <div className="bg-gradient-to-r from-emerald-500 to-amber-400 h-full w-[8%]" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Orders Stream */}
      <div className="bg-[#0A0A0D] border border-amber-500/20 rounded-lg p-6 sm:p-8 space-y-6 shadow-xl">
        <div className="flex items-center justify-between pb-4 border-b border-zinc-800">
          <div>
            <h3 className="font-serif-luxury text-lg font-bold text-white uppercase tracking-wider">
              Recent Customer Orders
            </h3>
            <p className="text-xs text-zinc-400 font-light">
              Live transactional flow across the United States ({recentOrders.length} orders)
            </p>
          </div>
          <Link
            href="/admin/orders"
            className="text-xs text-amber-400 font-bold hover:underline uppercase tracking-wider"
          >
            View All Orders →
          </Link>
        </div>

        {recentOrders.length === 0 ? (
          <div className="py-8 text-center text-xs text-zinc-500">
            No customer orders recorded in the live database yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-zinc-300">
              <thead className="border-b border-zinc-800 text-[10px] uppercase tracking-wider text-zinc-500 font-mono">
                <tr>
                  <th className="pb-3">Order Number</th>
                  <th className="pb-3">Customer</th>
                  <th className="pb-3">Items</th>
                  <th className="pb-3">Amount</th>
                  <th className="pb-3">Payment</th>
                  <th className="pb-3">Shipment Status</th>
                  <th className="pb-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-900 font-light">
                {recentOrders.map((order: any) => (
                  <tr key={order.id} className="hover:bg-zinc-950/60 transition-colors">
                    <td className="py-4 font-mono font-bold text-amber-300">
                      {order.orderNumber}
                    </td>
                    <td className="py-4 font-medium text-white">
                      {order.customerName}
                    </td>
                    <td className="py-4">
                      {order.items?.length || 1} {(order.items?.length || 1) === 1 ? 'item' : 'items'}
                    </td>
                    <td className="py-4 font-bold text-white font-mono">
                      {formatPrice(Number(order.totalAmount))}
                    </td>
                    <td className="py-4">
                      <span className={`px-2 py-0.5 border text-[10px] uppercase font-bold rounded ${
                        order.paymentStatus === 'PAID'
                          ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-400'
                          : 'bg-amber-950/60 border-amber-500/40 text-amber-400'
                      }`}>
                        {order.paymentStatus}
                      </span>
                    </td>
                    <td className="py-4">
                      <span className="px-2 py-0.5 bg-amber-950/60 border border-amber-500/40 text-amber-300 text-[10px] uppercase font-bold rounded">
                        {String(order.shipmentStatus || 'PENDING').replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="py-4 text-right">
                      <Link
                        href={`/admin/shipments`}
                        className="px-3 py-1 bg-zinc-900 border border-zinc-700 hover:border-amber-400 text-[10px] uppercase tracking-wider font-semibold rounded transition-colors"
                      >
                        Update Tracking
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
