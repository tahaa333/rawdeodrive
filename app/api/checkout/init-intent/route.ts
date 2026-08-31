import { NextRequest, NextResponse } from 'next/server';
import PaymentService from '@/lib/services/PaymentService';
import { TaxService, ShippingService, CartOfferService } from '@/lib/services/TaxAndShippingService';
import CouponService from '@/lib/services/CouponService';
import prisma from '@/lib/db/prisma';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      items,
      couponCode,
      email,
      existingPaymentIntentId,
      customerName,
      customerPhone,
      shippingAddress,
    } = body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: 'No items in cart' }, { status: 400 });
    }

    // Calculate verified prices from database
    const productIds = items.map((i: any) => i.id || i.productId);
    const dbProducts = await prisma.product.findMany({
      where: { id: { in: productIds } },
    });

    let rawSubtotal = 0;
    for (const item of items) {
      const p = dbProducts.find((dbP) => dbP.id === (item.id || item.productId));
      const price = p ? Number(p.salePrice || p.price) : Number(item.price || 0);
      rawSubtotal += price * (item.quantity || 1);
    }
    rawSubtotal = Number(rawSubtotal.toFixed(2));

    // 1. Coupon Discount
    let couponDiscount = 0;
    if (couponCode) {
      const couponRes = await CouponService.validateAndCalculate(couponCode, rawSubtotal);
      if (couponRes.isValid) {
        couponDiscount = couponRes.discountAmount;
      }
    }

    // 2. Active Cart Offer Discount
    const offerRes = await CartOfferService.calculateOfferDiscount(rawSubtotal);
    const offerDiscount = offerRes.offerDiscount;

    const totalDiscounts = Number((couponDiscount + offerDiscount).toFixed(2));
    const subtotalAfterDiscounts = Math.max(0, Number((rawSubtotal - totalDiscounts).toFixed(2)));

    // 3. Tax and Shipping
    const { taxAmount } = await TaxService.calculateTax(subtotalAfterDiscounts, shippingAddress?.state);
    const { shippingAmount } = await ShippingService.calculateShipping(rawSubtotal, 'US');

    const totalAmount = Number((subtotalAfterDiscounts + taxAmount + shippingAmount).toFixed(2));

    // Build metadata payload
    const metadata: Record<string, string> = {
      calculatedTotal: totalAmount.toFixed(2),
    };
    if (customerName) metadata.customerName = String(customerName).slice(0, 100);
    if (email) metadata.customerEmail = String(email).slice(0, 100);
    if (customerPhone) metadata.customerPhone = String(customerPhone).slice(0, 50);
    if (couponCode) metadata.couponCode = String(couponCode).slice(0, 50);
    if (shippingAddress) {
      try {
        metadata.shippingAddress = JSON.stringify(shippingAddress).slice(0, 480);
      } catch {}
    }
    try {
      metadata.items = JSON.stringify(items.map((i: any) => ({
        productId: i.id || i.productId,
        quantity: i.quantity || 1,
      }))).slice(0, 480);
    } catch {}

    const stripeIntent = await PaymentService.createDraftPaymentIntent(
      totalAmount,
      email,
      metadata,
      existingPaymentIntentId
    );

    return NextResponse.json({
      success: true,
      clientSecret: stripeIntent.clientSecret,
      paymentIntentId: stripeIntent.paymentIntentId,
      totalAmount,
      subtotal: rawSubtotal,
      discountAmount: totalDiscounts,
      couponDiscount,
      offerDiscount,
      taxAmount,
      shippingAmount,
    });
  } catch (error: any) {
    console.error('Init Payment Intent Error:', error);
    return NextResponse.json({ error: error.message || 'Failed to initialize payment' }, { status: 500 });
  }
}
