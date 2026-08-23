import { NextRequest, NextResponse } from 'next/server';
import AuthService from '@/lib/services/AuthService';
import prisma from '@/lib/db/prisma';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const session = await AuthService.getCustomerSession();

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    let user: any = null;
    let orders: any[] = [];

    try {
      user = await prisma.user.findUnique({
        where: { id: session.userId },
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
          role: true,
          emailVerified: true,
          phoneVerified: true,
          createdAt: true,
        },
      });

      if (!user && session.email) {
        user = await prisma.user.findUnique({
          where: { email: session.email },
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            role: true,
            emailVerified: true,
            phoneVerified: true,
            createdAt: true,
          },
        });
      }

      // Fetch user's orders
      orders = await prisma.order.findMany({
        where: {
          OR: [
            { userId: session.userId },
            { customerEmail: session.email },
          ],
        },
        include: {
          items: true,
          shipments: {
            include: { events: true },
          },
          payments: true,
        },
        orderBy: { createdAt: 'desc' },
      });
    } catch (dbErr) {
      console.warn('[Account Profile API] DB fallback:', dbErr);
    }

    const userData = user || {
      id: session.userId,
      name: session.name || 'Valued Client',
      email: session.email,
      phone: (session as any).phone || null,
      emailVerified: session.emailVerified,
      phoneVerified: session.phoneVerified,
    };

    return NextResponse.json({
      success: true,
      user: userData,
      orders,
      activeOrder: orders.find((o) => !['DELIVERED', 'CANCELLED', 'REFUNDED'].includes(o.orderStatus)) || orders[0] || null,
    });
  } catch (error: any) {
    console.error('[Account Profile Error]:', error);
    return NextResponse.json({ error: error.message || 'Failed to fetch account profile' }, { status: 500 });
  }
}
