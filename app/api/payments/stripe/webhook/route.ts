import { NextRequest, NextResponse } from 'next/server';
import PaymentService from '@/lib/services/PaymentService';

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    const signature = req.headers.get('stripe-signature') || '';

    const result = await PaymentService.handleStripeWebhook(rawBody, signature);
    return NextResponse.json(result);
  } catch (error: any) {
    console.error('Stripe Webhook error:', error);
    return NextResponse.json({ error: error.message || 'Webhook processing failed' }, { status: 400 });
  }
}
