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
      refundedOrders: 0,
      activeShipments: 0,
      totalCustomers: 0,
    },
    trajectory: [],
    formulationShare: [],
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
  const trajectory = data.trajectory || [];
  const formulationShare = data.formulationShare || [];
  const recentOrders = data.recentOrders || [];
  const lowStockProducts = data.lowStockProducts || [];

  // Trajectory maximum for scale
  const maxTrajectoryRev = Math.max(...trajectory.map((t: any) => t.revenue || 0), 100);

  const getOrderStatusBadge = (status: string) => {
    if (status === 'REFUNDED') {
      return 'bg-red-950/80 border border-red-500 text-red-400 font-bold';
    }
    if (status === 'DELIVERED' || status === 'CONFIRMED') {
      return 'bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 font-bold';
    }
    if (status === 'CANCELLED') {
      return 'bg-red-950/80 border border-red-500/50 text-red-400 font-bold';
    }
    return 'bg-zinc-900 border border-zinc-700 text-zinc-300 font-bold';
  };

  const getPaymentBadge = (status: string) => {
    if (status === 'REFUNDED') {
      return 'bg-red-950/80 border border-red-500 text-red-400 font-bold';
    }
    if (status === 'PAID') {
      return 'bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 font-bold';
    }
    if (status === 'FAILED') {
      return 'bg-red-950/80 border border-red-500/50 text-red-400 font-bold';
    }
    return 'bg-amber-950/60 border border-amber-500/40 text-amber-300 font-bold';
  };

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
            <div className="p-2 bg-amber-950/40 border border-amber-500/30 text-amber-400 rounded">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-serif-luxury font-black text-white">
            {formatPrice(stats.totalRevenue)}
          </div>
          <div className="text-xs text-zinc-400 flex items-center space-x-2">
            <span className="text-emerald-400 font-semibold">{formatPrice(stats.todaysRevenue)}</span>
            <span>settled today</span>
          </div>
        </div>

        {/* Card 2: Total Orders */}
        <div className="bg-[#0A0A0D] border border-zinc-800 rounded-lg p-6 space-y-3 shadow-xl">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase tracking-widest text-zinc-400 font-bold">
              Orders Processed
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
            {stats.refundedOrders > 0 && (
              <span className="text-red-400 ml-2">({stats.refundedOrders} refunded)</span>
            )}
          </div>
        </div>

        {/* Card 3: Active Customers */}
        <Link
          href="/admin/users"
          className="bg-[#0A0A0D] border border-zinc-800 hover:border-amber-500/50 rounded-lg p-6 space-y-3 shadow-xl transition-all group block"
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase tracking-widest text-zinc-400 group-hover:text-amber-400 font-bold transition-colors">
              Private Client Accounts
            </span>
            <div className="p-2 bg-zinc-900 border border-zinc-700 group-hover:border-amber-400 text-zinc-300 group-hover:text-amber-300 rounded transition-colors">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="text-3xl font-serif-luxury font-black text-white">
            {stats.totalCustomers}
          </div>
          <div className="text-xs text-emerald-400 font-medium flex items-center justify-between">
            <span>Live MySQL Registry</span>
            <span className="text-[10px] text-amber-400 uppercase tracking-wider group-hover:underline">Manage &rarr;</span>
          </div>
        </Link>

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
            {data.totalProducts || 0} SKUs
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
              <p className="text-xs text-zinc-400 font-light">14-day transactional volume (USD)</p>
            </div>
            <span className="text-xs text-amber-400 font-mono">Live Sync</span>
          </div>

          {/* Bar Chart Visualizer with Real Database Data */}
          <div className="h-52 flex items-end justify-between gap-2 pt-6 border-b border-zinc-800 px-2">
            {trajectory.length > 0 ? (
              trajectory.map((t: any, i: number) => {
                const heightPercent = t.revenue > 0
                  ? Math.max(8, Math.min(100, Math.round((t.revenue / maxTrajectoryRev) * 100)))
                  : 4;

                return (
                  <div key={i} className="flex-1 flex flex-col items-center gap-1 group relative">
                    {/* Tooltip on Hover */}
                    <div className="absolute -top-10 bg-zinc-900 border border-amber-500/40 text-amber-300 text-[10px] font-mono px-2 py-1 rounded shadow-2xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap z-20">
                      {t.dayLabel}: {formatPrice(t.revenue)} ({t.orderCount} ord)
                    </div>

                    <div
                      className={`w-full rounded-t transition-all duration-300 ${
                        t.revenue > 0
                          ? 'bg-gradient-to-t from-amber-600 via-amber-400 to-amber-200 group-hover:brightness-125 shadow-[0_0_10px_rgba(212,175,55,0.4)]'
                          : 'bg-zinc-800/80 group-hover:bg-zinc-700'
                      }`}
                      style={{ height: `${heightPercent}%` }}
                    />
                    <span className="text-[9px] text-zinc-500 font-mono hidden sm:block">
                      {t.date}
                    </span>
                  </div>
                );
              })
            ) : (
              <div className="w-full h-full flex items-center justify-center text-xs text-zinc-500 italic">
                Awaiting initial order records to compute trajectory graph.
              </div>
            )}
          </div>

          <div className="flex justify-between items-center text-xs text-zinc-400 pt-2 flex-wrap gap-2">
            <span>Month-To-Date Revenue: <strong className="text-white font-mono">{formatPrice(stats.monthlyRevenue)}</strong></span>
            <span>Pending Orders: <strong className="text-amber-400">{stats.pendingOrders}</strong></span>
          </div>
        </div>

        {/* Product Share Breakdown (4 cols) */}
        <div className="lg:col-span-4 bg-[#0A0A0D] border border-zinc-800 rounded-lg p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="font-serif-luxury text-lg font-bold text-white uppercase tracking-wider">
              Formulation Sales Share
            </h3>
            <span className="text-[10px] text-zinc-400 font-mono uppercase">Live DB</span>
          </div>

          <div className="space-y-5 text-xs">
            {formulationShare.length > 0 ? (
              formulationShare.map((item: any, idx: number) => (
                <div key={idx} className="space-y-1.5">
                  <div className="flex justify-between items-center text-zinc-300">
                    <span className="font-medium truncate max-w-[170px]" title={item.name}>
                      {item.name}
                    </span>
                    <div className="flex items-center space-x-2 font-mono">
                      <span className="text-zinc-400 text-[11px]">
                        {item.unitsSold > 0 ? `${item.unitsSold} units · ${formatPrice(item.revenue)}` : '$0.00'}
                      </span>
                      <span className={`${item.textClass || 'text-amber-400'} font-bold`}>
                        {item.percentage}%
                      </span>
                    </div>
                  </div>
                  <div className="w-full bg-zinc-900 h-2 rounded-full overflow-hidden">
                    <div
                      className={`bg-gradient-to-r ${item.colorClass || 'from-amber-500 to-amber-300'} h-full rounded-full transition-all duration-500`}
                      style={{ width: `${Math.max(item.percentage > 0 ? item.percentage : 0, 2)}%` }}
                    />
                  </div>
                </div>
              ))
            ) : (
              <div className="p-4 bg-zinc-950 border border-zinc-800 rounded text-center text-xs text-zinc-500 italic">
                No active formulation sales recorded yet.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recent Orders Stream */}
      <div className="bg-[#0A0A0D] border border-amber-500/20 rounded-lg p-6 sm:p-8 space-y-6 shadow-xl">
        <div className="flex items-center justify-between pb-4 border-b border-zinc-800">
          <div>
            <h3 className="font-serif-luxury text-lg font-bold text-white uppercase tracking-wider">
              Recent Order Telemetry Stream
            </h3>
            <p className="text-xs text-zinc-400 font-light">Latest incoming client reservations</p>
          </div>
          <Link
            href="/admin/orders"
            className="text-xs text-amber-400 hover:text-amber-300 flex items-center space-x-1 font-mono uppercase"
          >
            <span>View All Orders</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-zinc-300">
            <thead className="bg-zinc-950 border-b border-zinc-800 text-[10px] uppercase tracking-wider text-zinc-500 font-mono">
              <tr>
                <th className="p-4">Reference</th>
                <th className="p-4">Client</th>
                <th className="p-4">Formulations</th>
                <th className="p-4">Total Amount</th>
                <th className="p-4">Payment</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-900 font-light">
              {recentOrders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-zinc-500">
                    No orders logged in database yet.
                  </td>
                </tr>
              ) : (
                recentOrders.map((order: any) => (
                  <tr key={order.id} className="hover:bg-zinc-950/60 transition-colors">
                    <td className="p-4 font-mono font-bold text-amber-300">
                      {order.orderNumber}
                    </td>
                    <td className="p-4 font-medium text-white">
                      {order.customerName}
                    </td>
                    <td className="p-4 text-zinc-400">
                      {order.items?.map((i: any) => `${i.productName} (x${i.quantity})`).join(', ') || 'N/A'}
                    </td>
                    <td className="p-4 font-bold text-white font-mono">
                      {formatPrice(order.totalAmount)}
                    </td>
                    <td className="p-4">
                      <span className={`px-2 py-0.5 text-[10px] uppercase rounded font-mono ${getPaymentBadge(order.paymentStatus)}`}>
                        {order.paymentStatus}
                      </span>
                    </td>
                    <td className="p-4">
                      <span className={`px-2 py-0.5 text-[10px] uppercase rounded font-mono ${getOrderStatusBadge(order.orderStatus)}`}>
                        {order.orderStatus.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="p-4 text-right text-zinc-500 font-mono text-[11px]">
                      {formatDate(order.createdAt)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
