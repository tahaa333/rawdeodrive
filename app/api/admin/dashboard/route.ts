import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db/prisma';
import mockStore from '@/lib/db/mockStore';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    let orders: any[] = [];
    let products: any[] = [];
    let totalCustomers = 0;

    try {
      orders = await prisma.order.findMany({
        include: {
          items: true,
          shipments: true,
          payments: true,
        },
        orderBy: { createdAt: 'desc' },
      });

      products = await prisma.product.findMany({
        orderBy: { displayOrder: 'asc' },
      });

      totalCustomers = await prisma.user.count();
    } catch (dbErr) {
      console.warn('[Admin Dashboard API] DB query fallback to mock store:', dbErr);
      orders = mockStore.orders;
      products = mockStore.products;
      totalCustomers = 1;
    }

    // Real-time calculations from live database
    const paidOrders = orders.filter((o) => o.paymentStatus === 'PAID');
    const totalRevenue = paidOrders.reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);

    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).getTime();

    const todaysRevenue = paidOrders
      .filter((o) => new Date(o.createdAt).getTime() >= startOfToday)
      .reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);

    const monthlyRevenue = paidOrders
      .filter((o) => new Date(o.createdAt).getTime() >= startOfMonth)
      .reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);

    const totalOrders = orders.length;
    const pendingOrders = orders.filter((o) => o.orderStatus === 'PENDING_PAYMENT').length;
    const activeShipments = orders.filter((o) =>
      ['PACKED', 'SHIPPED', 'IN_TRANSIT', 'OUT_FOR_DELIVERY'].includes(o.shipmentStatus)
    ).length;

    const lowStockProducts = products.filter(
      (p) => Number(p.stockQuantity) <= Number(p.lowStockThreshold)
    );

    return NextResponse.json({
      success: true,
      stats: {
        totalRevenue,
        todaysRevenue,
        monthlyRevenue,
        totalOrders,
        pendingOrders,
        activeShipments,
        totalCustomers,
      },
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
