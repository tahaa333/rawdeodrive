import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db/prisma';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, email, phone, subject, message, honeypot } = body;

    // Spam honeypot protection
    if (honeypot) {
      return NextResponse.json({ success: true, message: 'Message received.' });
    }

    if (!name || !email || !message) {
      return NextResponse.json({ error: 'Please provide name, email, and message.' }, { status: 400 });
    }

    try {
      await prisma.contactInquiry.create({
        data: {
          name,
          email,
          phone,
          subject: subject || 'General Inquiry',
          message,
        },
      });
    } catch {}

    return NextResponse.json({
      success: true,
      message: 'Your inquiry has been submitted to our concierge team. We will respond within 24 business hours.',
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Failed to submit message.' }, { status: 500 });
  }
}
