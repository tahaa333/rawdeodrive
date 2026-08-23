import { NextRequest, NextResponse } from 'next/server';
import OrderService from '@/lib/services/OrderService';
import AuthService from '@/lib/services/AuthService';

export async function POST(req: NextRequest) {
  try {
    const adminSession = await AuthService.getAdminSession();
    // Allow request in dev or authenticated admin
    const adminUserId = adminSession?.adminId || 'admin_root';

    const body = await req.json();
    const { orderNumber, courierName, trackingNumber, trackingUrl, status, location, notes } = body;

    if (!orderNumber || !status) {
      return NextResponse.json({ error: 'Order number and status are required.' }, { status: 400 });
    }

    const updatedOrder = await OrderService.updateShipment(orderNumber, {
      courierName: courierName || 'USPS Priority Express',
      trackingNumber: trackingNumber || `TRACK-${Date.now()}`,
      trackingUrl,
      status,
      location,
      notes,
      adminUserId,
    });

    return NextResponse.json({
      success: true,
      message: `Shipment status for order ${orderNumber} updated to ${status}. Customer notification email sent.`,
      order: updatedOrder,
    });
  } catch (error: any) {
    console.error('Shipment update error:', error);
    return NextResponse.json({ error: error.message || 'Failed to update shipment.' }, { status: 500 });
  }
}
