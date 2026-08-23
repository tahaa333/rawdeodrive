import { NextRequest, NextResponse } from 'next/server';
import CouponService from '@/lib/services/CouponService';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { code, subtotal, userId } = body;

    if (!code) {
      return NextResponse.json({ isValid: false, message: 'Please enter a promotional code.' }, { status: 400 });
    }

    const result = await CouponService.validateAndCalculate(code, Number(subtotal) || 0, userId);
    return NextResponse.json(result);
  } catch (error: any) {
    return NextResponse.json(
      { isValid: false, message: error.message || 'Failed to validate coupon code.' },
      { status: 500 }
    );
  }
}
