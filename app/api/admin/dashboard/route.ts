import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db/prisma';

export const dynamic = 'force-dynamic';

const LUXURY_PALETTE = [
  { bar: 'from-amber-500 to-amber-300', text: 'text-amber-400', hex: '#D4AF37' },
  { bar: 'from-blue-600 to-blue-400', text: 'text-blue-400', hex: '#3B82F6' },
  { bar: 'from-emerald-600 to-emerald-400', text: 'text-emerald-400', hex: '#10B981' },
  { bar: 'from-purple-600 to-purple-400', text: 'text-purple-400', hex: '#8B5CF6' },
  { bar: 'from-rose-600 to-rose-400', text: 'text-rose-400', hex: '#F43F5E' },
];

export async function GET(req: NextRequest) {
  try {
    const orders = await prisma.order.findMany({
      include: {
        items: true,
        shipments: true,
        payments: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    const products = await prisma.product.findMany({
      orderBy: { displayOrder: 'asc' },
    });

    const totalCustomers = await prisma.user.count();

    // 1. Filter completed / paid orders
    const paidOrders = orders.filter(
      (o) => o.paymentStatus === 'PAID' || o.orderStatus === 'CONFIRMED' || o.orderStatus === 'DELIVERED'
    );
    const nonRefundedPaidOrders = paidOrders.filter(
      (o) => o.paymentStatus !== 'REFUNDED' && o.orderStatus !== 'REFUNDED'
    );

    const totalRevenue = nonRefundedPaidOrders.reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);

    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).getTime();

    const todaysRevenue = nonRefundedPaidOrders
      .filter((o) => new Date(o.createdAt).getTime() >= startOfToday)
      .reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);

    const monthlyRevenue = nonRefundedPaidOrders
      .filter((o) => new Date(o.createdAt).getTime() >= startOfMonth)
      .reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);

    const totalOrders = orders.length;
    const pendingOrders = orders.filter((o) => o.orderStatus === 'PENDING_PAYMENT').length;
    const refundedOrders = orders.filter((o) => o.orderStatus === 'REFUNDED' || o.paymentStatus === 'REFUNDED').length;
    const activeShipments = orders.filter((o) =>
      ['PACKED', 'SHIPPED', 'IN_TRANSIT', 'OUT_FOR_DELIVERY'].includes(o.shipmentStatus) &&
      o.orderStatus !== 'REFUNDED'
    ).length;

    const lowStockProducts = products.filter(
      (p) => Number(p.stockQuantity) <= Number(p.lowStockThreshold)
    );

    // 2. Build 14-day daily revenue & velocity trajectory from real MySQL orders
    const trajectory: { dayLabel: string; date: string; revenue: number; orderCount: number }[] = [];
    for (let i = 13; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dayStart = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0).getTime();
      const dayEnd = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59, 999).getTime();

      const dayLabel = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      const dayShort = `D${14 - i}`;

      const dayOrders = nonRefundedPaidOrders.filter((o) => {
        const t = new Date(o.createdAt).getTime();
        return t >= dayStart && t <= dayEnd;
      });

      const dayRev = dayOrders.reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);

      trajectory.push({
        dayLabel,
        date: dayShort,
        revenue: Number(dayRev.toFixed(2)),
        orderCount: dayOrders.length,
      });
    }

    // 3. Compute Formulation Sales Share from actual OrderItems in MySQL
    const productStatsMap: Record<string, { name: string; units: number; revenue: number }> = {};

    // Initialize all existing products
    for (const p of products) {
      productStatsMap[p.name] = { name: p.name, units: 0, revenue: 0 };
    }

    let totalItemRevenue = 0;
    let totalUnitsSold = 0;

    for (const order of nonRefundedPaidOrders) {
      for (const item of order.items) {
        const pName = item.productName || 'Custom Formulation';
        if (!productStatsMap[pName]) {
          productStatsMap[pName] = { name: pName, units: 0, revenue: 0 };
        }
        const itemRev = Number(item.subtotal || Number(item.priceSnapshot) * item.quantity || 0);
        productStatsMap[pName].units += item.quantity;
        productStatsMap[pName].revenue += itemRev;
        totalItemRevenue += itemRev;
        totalUnitsSold += item.quantity;
      }
    }

    const formulationShare = Object.values(productStatsMap)
      .map((item, idx) => {
        const palette = LUXURY_PALETTE[idx % LUXURY_PALETTE.length];
        const percentage = totalItemRevenue > 0
          ? Math.round((item.revenue / totalItemRevenue) * 100)
          : (totalUnitsSold > 0 ? Math.round((item.units / totalUnitsSold) * 100) : 0);

        return {
          name: item.name,
          unitsSold: item.units,
          revenue: Number(item.revenue.toFixed(2)),
          percentage,
          colorClass: palette.bar,
          textClass: palette.text,
          hex: palette.hex,
        };
      })
      .sort((a, b) => b.revenue - a.revenue);

    return NextResponse.json({
      success: true,
      stats: {
        totalRevenue,
        todaysRevenue,
        monthlyRevenue,
        totalOrders,
        pendingOrders,
        refundedOrders,
        activeShipments,
        totalCustomers,
      },
      trajectory,
      formulationShare,
      recentOrders: orders.slice(0, 10),
      lowStockProducts,
      totalProducts: products.length,
    });
  } catch (error: any) {
    console.error('[Admin Dashboard API Error]:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch dashboard metrics' },
      { status: 500 }
    );
  }
}
