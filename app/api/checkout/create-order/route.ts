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

    // 1. Transactionally validate prices, tax, shipping, and coupons on the server
    const order = await OrderService.createOrder({
      userId,
      customerName,
      customerEmail,
      customerPhone,
      shippingAddress,
      items,
      couponCode,
      notes,
    });

    const totalAmount = Number(order.totalAmount);

    // 2. Initialize Payment Provider Intent / Order
    if (paymentMethod === 'STRIPE') {
      const { paymentIntentId } = body;
      let stripeIntent: any = null;

      if (paymentIntentId && paymentIntentId.startsWith('pi_')) {
        stripeIntent = await PaymentService.attachOrderToPaymentIntent(
          paymentIntentId,
          order.orderNumber,
          totalAmount,
          customerEmail
        );
      } else {
        stripeIntent = await PaymentService.createStripePaymentIntent(
          order.orderNumber,
          totalAmount,
          customerEmail
        );
      }

      return NextResponse.json({
        success: true,
        orderNumber: order.orderNumber,
        orderId: order.id,
        totalAmount,
        stripe: stripeIntent,
      });
    } else if (paymentMethod === 'PAYPAL') {
      const paypalOrder = await PaymentService.createPayPalOrder(order.orderNumber, totalAmount);
      return NextResponse.json({
        success: true,
        orderNumber: order.orderNumber,
        orderId: order.id,
        totalAmount,
        paypal: paypalOrder,
      });
    } else {
      return NextResponse.json({ error: 'Unsupported payment method.' }, { status: 400 });
    }
  } catch (error: any) {
    console.error('Checkout creation error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to initialize order checkout.' },
      { status: 500 }
    );
  }
}
