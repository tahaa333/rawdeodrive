import { NextRequest, NextResponse } from 'next/server';
import PaymentService from '@/lib/services/PaymentService';
import OrderService from '@/lib/services/OrderService';
import prisma from '@/lib/db/prisma';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { paymentIntentId, orderNumber } = body;

    if (!paymentIntentId && !orderNumber) {
      return NextResponse.json({ error: 'Missing payment parameters.' }, { status: 400 });
    }

    // 1. If orderNumber is passed, check if it is already confirmed in DB
    if (orderNumber) {
      const existingOrder = await prisma.order.findFirst({
        where: { orderNumber },
        include: { items: true, payments: true },
      });

      if (existingOrder) {
        if (existingOrder.paymentStatus === 'PAID') {
          return NextResponse.json({
            success: true,
            verified: true,
            orderNumber: existingOrder.orderNumber,
            status: 'PAID',
          });
        }
      }
    }

    // 2. Query Stripe directly for payment status
    if (paymentIntentId) {
      const piStatus = await PaymentService.getPaymentIntentStatus(paymentIntentId);

      if (!piStatus.succeeded || piStatus.status !== 'succeeded') {
        return NextResponse.json({
          success: false,
          verified: false,
          status: piStatus.status,
          error: piStatus.lastPaymentError || 'Payment was declined or has not been authorized.',
        });
      }

      // Payment SUCCEEDED on Stripe! Check if an order already exists for this payment intent
      const existingPaid = await prisma.order.findFirst({
        where: {
          payments: {
            some: { providerPaymentId: paymentIntentId },
          },
        },
      });

      if (existingPaid) {
        return NextResponse.json({
          success: true,
          verified: true,
          orderNumber: existingPaid.orderNumber,
          status: 'PAID',
        });
      }

      // If order is present by orderNumber, mark it as paid
      if (orderNumber) {
        const marked = await OrderService.markOrderAsPaid(orderNumber, 'STRIPE', paymentIntentId);
        if (marked) {
          return NextResponse.json({
            success: true,
            verified: true,
            orderNumber: marked.orderNumber,
            status: 'PAID',
          });
        }
      }

      return NextResponse.json({
        success: true,
        verified: true,
        status: 'PAID',
      });
    }

    return NextResponse.json({
      success: false,
      verified: false,
      error: 'Unable to verify payment status.',
    });
  } catch (error: any) {
    console.error('[Verify Payment Status Error]:', error);
    return NextResponse.json(
      { error: error.message || 'Payment verification failed.' },
      { status: 500 }
    );
  }
}
