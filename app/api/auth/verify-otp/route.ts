import { NextRequest, NextResponse } from 'next/server';
import VerificationService from '@/lib/services/VerificationService';
import prisma from '@/lib/db/prisma';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { identifier, code, channel } = body;

    if (!identifier || !code) {
      return NextResponse.json({ error: 'Identifier and OTP code are required.' }, { status: 400 });
    }

    const result = await VerificationService.verifyOtp(identifier, code, channel || 'sms');

    if (!result.success) {
      return NextResponse.json({ error: result.message }, { status: 400 });
    }

    // Update DB verification flag if user exists
    try {
      if (channel === 'sms') {
        await prisma.user.updateMany({
          where: { phone: identifier },
          data: { phoneVerified: true, phoneVerifiedAt: new Date() },
        });
      } else {
        await prisma.user.updateMany({
          where: { email: identifier },
          data: { emailVerified: true, emailVerifiedAt: new Date() },
        });
      }
    } catch {}

    return NextResponse.json({
      success: true,
      message: 'Identity verified successfully.',
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Verification failed.' }, { status: 500 });
  }
}
