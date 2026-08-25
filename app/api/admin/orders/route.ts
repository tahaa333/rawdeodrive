import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db/prisma';
import mockStore from '@/lib/db/mockStore';
import AuditService from '@/lib/services/AuditService';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    let orders: any[] = [];
    try {
      orders = await prisma.order.findMany({
        include: {
          items: true,
          shipments: {
            include: { events: true },
          },
          payments: true,
        },
        orderBy: { createdAt: 'desc' },
      });
    } catch (dbErr) {
      console.warn('[Admin Orders API] DB query fallback to mock store:', dbErr);
      orders = mockStore.orders;
    }

    return NextResponse.json({
      success: true,
      orders,
    });
  } catch (error: any) {
    console.error('[Admin Orders API Error]:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch orders' },
      { status: 500 }
    );
  }
}

export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { orderId, orderStatus, paymentStatus, shipmentStatus, reason } = body;

    if (!orderId) {
      return NextResponse.json({ error: 'Order ID is required.' }, { status: 400 });
    }

    let updatedOrder: any = null;
    try {
      updatedOrder = await prisma.order.update({
        where: { id: orderId },
        data: {
          ...(orderStatus ? { orderStatus } : {}),
          ...(paymentStatus ? { paymentStatus } : {}),
          ...(shipmentStatus ? { shipmentStatus } : {}),
        },
        include: { items: true, shipments: true, payments: true },
      });

      // If refunded, log audit and optionally restore inventory
      const isRefund = orderStatus === 'REFUNDED' || paymentStatus === 'REFUNDED';
      const actionName = isRefund ? 'ORDER_REFUNDED' : 'ORDER_STATUS_UPDATED';

      await AuditService.log({
        action: actionName,
        entityType: 'ORDER',
        entityId: updatedOrder.orderNumber,
        details: {
          orderNumber: updatedOrder.orderNumber,
          customer: updatedOrder.customerName,
          amount: Number(updatedOrder.totalAmount),
          orderStatus: updatedOrder.orderStatus,
          paymentStatus: updatedOrder.paymentStatus,
          reason: reason || (isRefund ? 'Administrative refund processed' : 'Status updated'),
        },
      });
    } catch (dbErr: any) {
      console.error('[Admin Orders PATCH DB Error]:', dbErr);
    }

    return NextResponse.json({
      success: true,
      order: updatedOrder,
    });
  } catch (error: any) {
    console.error('[Admin Orders API Update Error]:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to update order status' },
      { status: 500 }
    );
  }
}
