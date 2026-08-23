import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db/prisma';
import mockStore from '@/lib/db/mockStore';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const orderNumber = searchParams.get('orderNumber')?.trim();
    const email = searchParams.get('email')?.trim().toLowerCase();

    if (!orderNumber) {
      return NextResponse.json({ error: 'Order reference number is required.' }, { status: 400 });
    }

    let order: any = null;

    try {
      order = await prisma.order.findUnique({
        where: { orderNumber },
        include: {
          items: true,
          shipments: {
            include: {
              events: { orderBy: { eventTimestamp: 'desc' } },
            },
          },
        },
      });
    } catch {
      order = null;
    }

    if (!order) {
      order = mockStore.orders.find((o) => o.orderNumber === orderNumber);
    }

    if (!order) {
      return NextResponse.json({ error: 'No order found with that reference number.' }, { status: 404 });
    }

    // Optional email security check
    if (email && order.customerEmail.toLowerCase() !== email) {
      return NextResponse.json({ error: 'Order reference and email address do not match.' }, { status: 403 });
    }

    const shipment = order.shipments?.[0];

    return NextResponse.json({
      success: true,
      order: {
        orderNumber: order.orderNumber,
        customerName: order.customerName,
        createdAt: order.createdAt,
        orderStatus: order.orderStatus,
        paymentStatus: order.paymentStatus,
        shipmentStatus: order.shipmentStatus,
        totalAmount: Number(order.totalAmount),
        shippingAddress: order.shippingAddress || order.shippingAddressSnapshot,
        courierName: shipment?.courierName || 'USPS Priority Express',
        trackingNumber: shipment?.trackingNumber || `PENDING-${order.orderNumber}`,
        trackingUrl: shipment?.trackingUrl || null,
        events: shipment?.events || [
          {
            status: order.orderStatus,
            description: 'Order confirmed and verified in private laboratory queue.',
            timestamp: order.createdAt,
          },
        ],
        items: order.items.map((i: any) => ({
          productName: i.productName,
          quantity: i.quantity,
          priceSnapshot: Number(i.priceSnapshot || i.price),
          thumbnailUrl: i.thumbnailUrl,
        })),
      },
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Tracking lookup failed.' }, { status: 500 });
  }
}
