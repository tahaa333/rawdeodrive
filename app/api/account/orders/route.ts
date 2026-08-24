import { NextRequest, NextResponse } from 'next/server';
import AuthService from '@/lib/services/AuthService';
import prisma from '@/lib/db/prisma';
import mockStore from '@/lib/db/mockStore';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const session = await AuthService.getCustomerSession();

    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    let orders: any[] = [];
    try {
      const user = await prisma.user.findUnique({
        where: { id: session.userId },
        select: { id: true, email: true, phone: true },
      });

      const userEmail = (user?.email || session.email || '').toLowerCase().trim();
      const userPhone = user?.phone?.trim();

      orders = await prisma.order.findMany({
        where: {
          OR: [
            { userId: session.userId },
            ...(userEmail ? [{ customerEmail: userEmail }] : []),
            ...(userPhone ? [{ customerPhone: userPhone }] : []),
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
      console.warn('[Account Orders API] DB query fallback:', dbErr);
      orders = mockStore.orders.filter(
        (o) => o.userId === session.userId || o.customerEmail === session.email
      );
    }

    return NextResponse.json({
      success: true,
      orders,
    });
  } catch (error: any) {
    console.error('[Account Orders Error]:', error);
    return NextResponse.json({ error: error.message || 'Failed to fetch customer orders' }, { status: 500 });
  }
}
