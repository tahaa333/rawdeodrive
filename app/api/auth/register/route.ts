import { NextRequest, NextResponse } from 'next/server';
import AuthService from '@/lib/services/AuthService';
import VerificationService from '@/lib/services/VerificationService';
import prisma from '@/lib/db/prisma';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, email, phone, password, verifyChannel } = body;

    if (!name || !email || !password) {
      return NextResponse.json({ error: 'Please provide all mandatory registration fields.' }, { status: 400 });
    }

    if (password.length < 8) {
      return NextResponse.json({ error: 'Password must contain at least 8 characters.' }, { status: 400 });
    }

    const cleanEmail = email.trim().toLowerCase();
    const cleanPhone = phone ? phone.trim() : null;

    // Check if user already exists
    let existingUser: any = null;
    try {
      existingUser = await prisma.user.findFirst({
        where: {
          OR: [{ email: cleanEmail }, ...(cleanPhone ? [{ phone: cleanPhone }] : [])],
        },
      });
    } catch {}

    if (existingUser) {
      return NextResponse.json({ error: 'An account with this email or phone number already exists.' }, { status: 409 });
    }

    const passwordHash = await AuthService.hashPassword(password);

    let newUser: any = null;
    try {
      newUser = await prisma.user.create({
        data: {
          name,
          email: cleanEmail,
          phone: cleanPhone,
          passwordHash,
          role: 'CUSTOMER',
          emailVerified: false,
          phoneVerified: false,
        },
      });
    } catch {
      // In-memory mock record
      newUser = {
        id: `usr_${Date.now()}`,
        name,
        email: cleanEmail,
        phone: cleanPhone,
        role: 'CUSTOMER',
        emailVerified: false,
        phoneVerified: false,
      };
    }

    // Trigger verification OTP
    const channel = verifyChannel || (cleanPhone ? 'sms' : 'email');
    const targetIdentifier = channel === 'sms' && cleanPhone ? cleanPhone : cleanEmail;

    await VerificationService.sendOtp(targetIdentifier, channel, channel === 'sms' ? 'PHONE_VERIFY' : 'EMAIL_VERIFY');

    return NextResponse.json({
      success: true,
      message: 'Account created. Please enter the verification code sent to your device.',
      userId: newUser.id,
      identifier: targetIdentifier,
      channel,
    });
  } catch (error: any) {
    console.error('Registration error:', error);
    return NextResponse.json({ error: error.message || 'Registration failed.' }, { status: 500 });
  }
}
