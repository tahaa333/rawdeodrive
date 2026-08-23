import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  const response = NextResponse.json({ success: true, message: 'Logged out successfully.' });
  response.cookies.delete('rdd_customer_token');
  response.cookies.delete('rdd_admin_token');
  return response;
}
