import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db/prisma';
import AuditService from '@/lib/services/AuditService';

export const dynamic = 'force-dynamic';

// GET all inventory records
export async function GET(req: NextRequest) {
  try {
    const products = await prisma.product.findMany({
      include: {
        category: true,
        images: true,
      },
      orderBy: { displayOrder: 'asc' },
    });

    return NextResponse.json({
      success: true,
      products: products.map((p) => ({
        id: p.id,
        name: p.name,
        slug: p.slug,
        sku: p.sku,
        stockQuantity: p.stockQuantity,
        lowStockThreshold: p.lowStockThreshold,
        price: Number(p.price),
        salePrice: p.salePrice ? Number(p.salePrice) : null,
        categoryName: p.category?.name || 'Luxury Formulation',
        isPublished: p.isPublished,
      })),
    });
  } catch (error: any) {
    console.error('[Admin Inventory GET Error]:', error);
    return NextResponse.json({ error: error.message || 'Failed to fetch inventory' }, { status: 500 });
  }
}

// PATCH update stock quantity or threshold
export async function PATCH(req: NextRequest) {
  try {
    const body = await req.json();
    const { productId, stockDelta, stockQuantity, lowStockThreshold } = body;

    if (!productId) {
      return NextResponse.json({ error: 'Product ID is required' }, { status: 400 });
    }

    const currentProduct = await prisma.product.findUnique({
      where: { id: productId },
    });

    if (!currentProduct) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    let newStock = currentProduct.stockQuantity;
    if (stockQuantity !== undefined) {
      newStock = Math.max(0, parseInt(stockQuantity, 10));
    } else if (stockDelta !== undefined) {
      newStock = Math.max(0, currentProduct.stockQuantity + parseInt(stockDelta, 10));
    }

    const updated = await prisma.product.update({
      where: { id: productId },
      data: {
        stockQuantity: newStock,
        ...(lowStockThreshold !== undefined ? { lowStockThreshold: parseInt(lowStockThreshold, 10) } : {}),
      },
      include: { category: true },
    });

    await AuditService.log({
      action: 'INVENTORY_STOCK_UPDATED',
      entityType: 'PRODUCT_INVENTORY',
      entityId: updated.sku,
      details: {
        product: updated.name,
        sku: updated.sku,
        previousStock: currentProduct.stockQuantity,
        newStock: updated.stockQuantity,
        lowStockThreshold: updated.lowStockThreshold,
      },
    });

    return NextResponse.json({
      success: true,
      product: {
        id: updated.id,
        name: updated.name,
        sku: updated.sku,
        stockQuantity: updated.stockQuantity,
        lowStockThreshold: updated.lowStockThreshold,
        categoryName: updated.category?.name || 'Luxury Formulation',
      },
    });
  } catch (error: any) {
    console.error('[Admin Inventory PATCH Error]:', error);
    return NextResponse.json({ error: error.message || 'Failed to update stock' }, { status: 500 });
  }
}
