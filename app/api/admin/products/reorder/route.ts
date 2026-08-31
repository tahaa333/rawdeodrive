import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db/prisma';
import mockStore from '@/lib/db/mockStore';
import AuditService from '@/lib/services/AuditService';
import AuthService from '@/lib/services/AuthService';
import { revalidatePath } from 'next/cache';
import dataCache from '@/lib/cache/dataCache';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { items, productIds } = body;

    let reorderList: { id: string; displayOrder: number }[] = [];

    if (Array.isArray(items) && items.length > 0) {
      reorderList = items;
    } else if (Array.isArray(productIds) && productIds.length > 0) {
      reorderList = productIds.map((id: string, idx: number) => ({
        id,
        displayOrder: idx + 1,
      }));
    } else {
      return NextResponse.json({ error: 'Invalid reorder payload' }, { status: 400 });
    }

    // 1. Update in MySQL Database via Prisma
    try {
      await prisma.$transaction(
        reorderList.map((item) =>
          prisma.product.update({
            where: { id: item.id },
            data: { displayOrder: item.displayOrder },
          })
        )
      );
    } catch (dbErr) {
      console.warn('[Products Reorder DB Warning]:', dbErr);
    }

    // 2. Update In-Memory MockStore
    if (mockStore.products && Array.isArray(mockStore.products)) {
      const orderMap = new Map(reorderList.map((i) => [i.id, i.displayOrder]));
      mockStore.products.forEach((p) => {
        if (orderMap.has(p.id)) {
          (p as any).displayOrder = orderMap.get(p.id);
        }
      });
      mockStore.products.sort((a, b) => ((a as any).displayOrder || 0) - ((b as any).displayOrder || 0));
    }

    // Invalidate caches
    dataCache.invalidate('product');
    dataCache.invalidate('published_shop');
    dataCache.invalidate('home_featured');

    // 3. Revalidate Paths
    try {
      revalidatePath('/');
      revalidatePath('/shop');
      revalidatePath('/catalogue');
      revalidatePath('/admin/products');
    } catch {}

    // 4. Audit Log
    const session = await AuthService.getAdminSession();
    await AuditService.log({
      adminUserId: session?.adminId || undefined,
      action: 'PRODUCTS_REORDERED',
      entityType: 'PRODUCT',
      details: { count: reorderList.length, order: reorderList },
    });

    return NextResponse.json({
      success: true,
      message: 'Product priority order updated successfully.',
      items: reorderList,
    });
  } catch (error: any) {
    console.error('[Admin Products Reorder Error]:', error);
    return NextResponse.json({ error: error.message || 'Failed to reorder products' }, { status: 500 });
  }
}
