import { NextRequest, NextResponse } from 'next/server';
import VerificationService from '@/lib/services/VerificationService';
import AuthService from '@/lib/services/AuthService';
import prisma from '@/lib/db/prisma';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { identifier, code, channel } = body;

    if (!identifier || !code) {
      return NextResponse.json({ error: 'Identifier and OTP code are required.' }, { status: 400 });
    }

    const cleanIdentifier = identifier.trim().toLowerCase();
    const result = await VerificationService.verifyOtp(cleanIdentifier, code, channel || 'sms');

    if (!result.success) {
      return NextResponse.json({ error: result.message }, { status: 400 });
    }

    // Update DB verification flag
    let user: any = null;
    try {
      const session = await AuthService.getCustomerSession();
      if (channel === 'sms') {
        let found = await prisma.user.findFirst({ where: { phone: cleanIdentifier } });
        if (!found && session?.userId) {
          found = await prisma.user.findUnique({ where: { id: session.userId } });
        }
        if (found) {
          user = await prisma.user.update({
            where: { id: found.id },
            data: {
              phone: found.phone || cleanIdentifier,
              phoneVerified: true,
              phoneVerifiedAt: new Date(),
            },
          });
        }
      } else {
        let found = await prisma.user.findFirst({ where: { email: cleanIdentifier } });
        if (!found && session?.userId) {
          found = await prisma.user.findUnique({ where: { id: session.userId } });
        }
        if (found) {
          user = await prisma.user.update({
            where: { id: found.id },
            data: {
              email: found.email || cleanIdentifier,
              emailVerified: true,
              emailVerifiedAt: new Date(),
            },
          });
        }
      }
    } catch (dbErr) {
      console.warn('DB error during OTP verification update:', dbErr);
    }

    const response = NextResponse.json({
      success: true,
      message: 'Identity verified successfully.',
      user: user
        ? {
            id: user.id,
            name: user.name,
            email: user.email,
            phone: user.phone,
            emailVerified: user.emailVerified,
            phoneVerified: user.phoneVerified,
          }
        : undefined,
    });

    // Issue customer session token if user exists
    if (user) {
      const token = await AuthService.createCustomerToken({
        userId: user.id,
        email: user.email,
        name: user.name,
        role: 'CUSTOMER',
        phoneVerified: user.phoneVerified || false,
        emailVerified: user.emailVerified || false,
      });

      response.cookies.set('rdd_customer_token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/',
        maxAge: 30 * 24 * 60 * 60, // 30 days
      });
    }

    return response;
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Verification failed.' }, { status: 500 });
  }
}
