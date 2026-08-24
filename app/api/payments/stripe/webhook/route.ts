import { NextRequest, NextResponse } from 'next/server';
import PaymentService from '@/lib/services/PaymentService';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    const signature = req.headers.get('stripe-signature') || '';

    const result = await PaymentService.handleStripeWebhook(rawBody, signature);
    return NextResponse.json(result, { status: 200 });
  } catch (error: any) {
    console.error('[Stripe Webhook Handler Error]:', error);
    // Always return 200 OK to Stripe so it acknowledges receipt and does not mark delivery failed
    return NextResponse.json({ received: true, error: error.message || 'Error logged' }, { status: 200 });
  }
}
