import { NextRequest, NextResponse } from 'next/server';
import OrderService from '@/lib/services/OrderService';
import PaymentService from '@/lib/services/PaymentService';
import AuthService from '@/lib/services/AuthService';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      customerName,
      customerEmail,
      customerPhone,
      shippingAddress,
      items,
      couponCode,
      paymentMethod, // 'STRIPE' or 'PAYPAL'
      paymentIntentId,
      paypalOrderId,
      notes,
    } = body;

    // Check optional authenticated user session
    const customerSession = await AuthService.getCustomerSession();
    const userId = customerSession?.userId;

    if (!customerName || !customerEmail || !customerPhone || !shippingAddress || !items || items.length === 0) {
      return NextResponse.json(
        { error: 'Missing required customer or shipping details.' },
        { status: 400 }
      );
    }

    if (shippingAddress.country !== 'US') {
      return NextResponse.json(
        { error: 'Shipping is currently only available within the United States.' },
        { status: 400 }
      );
    }

    // 1. STRIPE VERIFICATION: Order is created ONLY AFTER payment has succeeded
    if (paymentMethod === 'STRIPE') {
      if (!paymentIntentId) {
        return NextResponse.json(
          { error: 'Stripe PaymentIntent ID is required before placing the order.' },
          { status: 400 }
        );
      }

      // Query Stripe API directly to verify capture status
      const piStatus = await PaymentService.getPaymentIntentStatus(paymentIntentId);

      if (!piStatus.succeeded || piStatus.status !== 'succeeded') {
        const failureReason =
          piStatus.lastPaymentError ||
          `Payment authorization not completed (Status: ${piStatus.status}). Order was not placed.`;

        console.warn(`[CreateOrder Blocked] Stripe payment intent ${paymentIntentId} not succeeded: ${piStatus.status}`);

        return NextResponse.json(
          {
            error: failureReason,
            status: piStatus.status,
            succeeded: false,
          },
          { status: 402 } // 402 Payment Required / Declined
        );
      }

      // Payment is verified SUCCEEDED! Create the order directly as PAID & CONFIRMED.
      const order = await OrderService.createOrder({
        userId,
        customerName,
        customerEmail,
        customerPhone,
        shippingAddress,
        items,
        couponCode,
        notes,
        paymentStatus: 'PAID',
        orderStatus: 'CONFIRMED',
        paymentMethod: 'STRIPE',
        paymentIntentId,
      });

      return NextResponse.json({
        success: true,
        orderNumber: order.orderNumber,
        orderId: order.id,
        status: 'CONFIRMED',
        totalAmount: Number(order.totalAmount),
      });
    }

    // 2. PAYPAL VERIFICATION
    if (paymentMethod === 'PAYPAL') {
      if (!paypalOrderId) {
        return NextResponse.json(
          { error: 'PayPal authorization order ID is required.' },
          { status: 400 }
        );
      }

      const order = await OrderService.createOrder({
        userId,
        customerName,
        customerEmail,
        customerPhone,
        shippingAddress,
        items,
        couponCode,
        notes,
        paymentStatus: 'PAID',
        orderStatus: 'CONFIRMED',
        paymentMethod: 'PAYPAL',
        paymentIntentId: paypalOrderId,
      });

      return NextResponse.json({
        success: true,
        orderNumber: order.orderNumber,
        orderId: order.id,
        status: 'CONFIRMED',
        totalAmount: Number(order.totalAmount),
      });
    }

    return NextResponse.json({ error: 'Unsupported payment method.' }, { status: 400 });
  } catch (error: any) {
    console.error('Checkout order creation error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to process order.' },
      { status: 500 }
    );
  }
}
