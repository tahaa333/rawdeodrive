import { NextRequest, NextResponse } from 'next/server';
import OrderService from '@/lib/services/OrderService';
import PaymentService from '@/lib/services/PaymentService';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { orderNumber, provider, providerPaymentId, details } = body;

    if (!orderNumber || !provider || !providerPaymentId) {
      return NextResponse.json({ error: 'Missing payment confirmation parameters.' }, { status: 400 });
    }

    if (provider === 'STRIPE') {
      await PaymentService.verifyAndConfirmStripePayment(providerPaymentId, orderNumber);
    }

    const updatedOrder = await OrderService.markOrderAsPaid(
      orderNumber,
      provider,
      providerPaymentId,
      details
    );

    if (!updatedOrder) {
      return NextResponse.json({ error: `Order ${orderNumber} not found.` }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      orderNumber: updatedOrder.orderNumber,
      status: 'CONFIRMED',
    });
  } catch (error: any) {
    console.error('Payment confirmation error:', error);
    return NextResponse.json({ error: error.message || 'Payment confirmation failed.' }, { status: 500 });
  }
}
