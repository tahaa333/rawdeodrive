import { NextRequest, NextResponse } from 'next/server';
import OrderService from '@/lib/services/OrderService';

export async function POST(req: NextRequest) {
  try {
    const event = await req.json();

    if (event.event_type === 'PAYMENT.CAPTURE.COMPLETED') {
      const capture = event.resource;
      const orderNumber = capture.custom_id || capture.invoice_id;
      if (orderNumber) {
        await OrderService.markOrderAsPaid(orderNumber, 'PAYPAL', capture.id, {
          payerEmail: event.resource?.payer?.email_address,
        });
      }
    }

    return NextResponse.json({ received: true });
  } catch (error: any) {
    console.error('PayPal Webhook error:', error);
    return NextResponse.json({ error: error.message || 'Webhook processing failed' }, { status: 400 });
  }
}
