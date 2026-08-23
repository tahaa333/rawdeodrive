import { NextRequest, NextResponse } from 'next/server';
import VerificationService from '@/lib/services/VerificationService';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { identifier, channel, type } = body;

    if (!identifier) {
      return NextResponse.json({ error: 'Phone number or email is required.' }, { status: 400 });
    }

    const result = await VerificationService.sendOtp(
      identifier,
      channel || 'sms',
      type || 'PHONE_VERIFY'
    );

    if (!result.success) {
      return NextResponse.json({ error: result.message, cooldown: result.cooldownSeconds }, { status: 429 });
    }

    return NextResponse.json({
      success: true,
      message: result.message,
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to dispatch verification code.' }, { status: 500 });
  }
}
