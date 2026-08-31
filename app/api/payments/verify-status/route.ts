import { NextRequest, NextResponse } from 'next/server';
import PaymentService from '@/lib/services/PaymentService';
import OrderService from '@/lib/services/OrderService';
import prisma from '@/lib/db/prisma';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { paymentIntentId, orderNumber, clientDraftData } = body;

    if (!paymentIntentId && !orderNumber) {
      return NextResponse.json({ error: 'Missing payment parameters.' }, { status: 400 });
    }

    // 1. If orderNumber is passed, check if it is already confirmed in DB
    if (orderNumber && orderNumber !== 'RDD-2026-CONFIRMED' && orderNumber !== 'RDD-CONFIRMED') {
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
          error: piStatus.lastPaymentError || 'Payment authorization was declined or incomplete.',
        });
      }

      // Payment SUCCEEDED on Stripe! Check if an order already exists for this payment intent in DB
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

      // If order does not exist in DB yet (e.g. redirected directly by 3DS / wallet):
      // Reconstruct order data from clientDraftData or Stripe metadata!
      let customerName = clientDraftData?.formData?.fullName || piStatus.metadata?.customerName;
      let customerEmail = clientDraftData?.formData?.email || piStatus.metadata?.customerEmail;
      let customerPhone = clientDraftData?.formData?.phone || piStatus.metadata?.customerPhone;
      
      let shippingAddress = clientDraftData?.formData?.addressLine1
        ? {
            fullName: clientDraftData.formData.fullName,
            phone: clientDraftData.formData.phone,
            addressLine1: clientDraftData.formData.addressLine1,
            addressLine2: clientDraftData.formData.addressLine2,
            city: clientDraftData.formData.city,
            state: clientDraftData.formData.state,
            zipCode: clientDraftData.formData.zipCode,
            country: 'US',
          }
        : null;

      if (!shippingAddress && piStatus.metadata?.shippingAddress) {
        try {
          shippingAddress = JSON.parse(piStatus.metadata.shippingAddress);
        } catch {}
      }

      let items = (clientDraftData?.items && Array.isArray(clientDraftData.items) && clientDraftData.items.length > 0)
        ? clientDraftData.items.map((i: any) => ({ productId: i.id || i.productId, quantity: i.quantity || 1 }))
        : null;

      if (!items && piStatus.metadata?.items) {
        try {
          items = JSON.parse(piStatus.metadata.items);
        } catch {}
      }

      let couponCode = clientDraftData?.appliedCoupon?.code || piStatus.metadata?.couponCode;

      // Fallback: If minimal required fields are present, create the verified PAID order immediately
      if (customerName && customerEmail && customerPhone && shippingAddress && items && items.length > 0) {
        const createdOrder = await OrderService.createOrder({
          customerName,
          customerEmail,
          customerPhone,
          shippingAddress,
          items,
          couponCode,
          paymentStatus: 'PAID',
          orderStatus: 'CONFIRMED',
          paymentMethod: 'STRIPE',
          paymentIntentId,
        });

        return NextResponse.json({
          success: true,
          verified: true,
          orderNumber: createdOrder.orderNumber,
          status: 'PAID',
        });
      }

      // If orderNumber was also passed and exists, mark it as paid
      if (orderNumber && orderNumber !== 'RDD-2026-CONFIRMED' && orderNumber !== 'RDD-CONFIRMED') {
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
