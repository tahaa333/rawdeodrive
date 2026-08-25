import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db/prisma';
import AuditService from '@/lib/services/AuditService';

export const dynamic = 'force-dynamic';

// GET all coupons from MySQL
export async function GET(req: NextRequest) {
  try {
    const coupons = await prisma.coupon.findMany({
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({
      success: true,
      coupons: coupons.map((c) => ({
        id: c.id,
        code: c.code,
        discountType: c.discountType,
        discountValue: Number(c.discountValue),
        minimumOrderAmount: c.minimumOrderAmount ? Number(c.minimumOrderAmount) : null,
        maximumDiscountAmount: c.maximumDiscountAmount ? Number(c.maximumDiscountAmount) : null,
        usageLimit: c.usageLimit,
        timesUsed: c.timesUsed,
        isActive: c.isActive,
        startDate: c.startDate,
        expiryDate: c.expiryDate,
        createdAt: c.createdAt,
      })),
    });
  } catch (error: any) {
    console.error('[Admin Coupons GET Error]:', error);
    return NextResponse.json({ error: error.message || 'Failed to fetch coupons' }, { status: 500 });
  }
}

// POST create new coupon in MySQL
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      code,
      discountType,
      discountValue,
      minimumOrderAmount,
      maximumDiscountAmount,
      usageLimit,
      isActive,
      expiryDate,
    } = body;

    if (!code || discountValue === undefined) {
      return NextResponse.json({ error: 'Coupon code and discount value are required.' }, { status: 400 });
    }

    const cleanCode = code.trim().toUpperCase();

    // Check duplicate
    const existing = await prisma.coupon.findUnique({
      where: { code: cleanCode },
    });

    if (existing) {
      return NextResponse.json({ error: `Coupon code "${cleanCode}" already exists.` }, { status: 400 });
    }

    const created = await prisma.coupon.create({
      data: {
        code: cleanCode,
        discountType: discountType === 'FIXED' ? 'FIXED' : 'PERCENTAGE',
        discountValue: parseFloat(discountValue),
        minimumOrderAmount: minimumOrderAmount ? parseFloat(minimumOrderAmount) : null,
        maximumDiscountAmount: maximumDiscountAmount ? parseFloat(maximumDiscountAmount) : null,
        usageLimit: usageLimit ? parseInt(usageLimit, 10) : null,
        isActive: isActive !== undefined ? isActive : true,
        expiryDate: expiryDate ? new Date(expiryDate) : null,
      },
    });

    await AuditService.log({
      action: 'COUPON_CREATED',
      entityType: 'COUPON',
      entityId: cleanCode,
      details: {
        code: cleanCode,
        discount: discountType === 'FIXED' ? `$${discountValue} OFF` : `${discountValue}% OFF`,
        minOrder: minimumOrderAmount || 0,
        usageLimit: usageLimit || 'Unlimited',
      },
    });

    return NextResponse.json({ success: true, coupon: created });
  } catch (error: any) {
    console.error('[Admin Coupons POST Error]:', error);
    return NextResponse.json({ error: error.message || 'Failed to create coupon' }, { status: 500 });
  }
}

// PUT update coupon in MySQL
export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, code, discountType, discountValue, minimumOrderAmount, maximumDiscountAmount, usageLimit, isActive, expiryDate } = body;

    if (!id) {
      return NextResponse.json({ error: 'Coupon ID is required.' }, { status: 400 });
    }

    const updateData: any = {};
    if (code !== undefined) updateData.code = code.trim().toUpperCase();
    if (discountType !== undefined) updateData.discountType = discountType === 'FIXED' ? 'FIXED' : 'PERCENTAGE';
    if (discountValue !== undefined) updateData.discountValue = parseFloat(discountValue);
    if (minimumOrderAmount !== undefined) updateData.minimumOrderAmount = minimumOrderAmount ? parseFloat(minimumOrderAmount) : null;
    if (maximumDiscountAmount !== undefined) updateData.maximumDiscountAmount = maximumDiscountAmount ? parseFloat(maximumDiscountAmount) : null;
    if (usageLimit !== undefined) updateData.usageLimit = usageLimit ? parseInt(usageLimit, 10) : null;
    if (isActive !== undefined) updateData.isActive = Boolean(isActive);
    if (expiryDate !== undefined) updateData.expiryDate = expiryDate ? new Date(expiryDate) : null;

    const updated = await prisma.coupon.update({
      where: { id },
      data: updateData,
    });

    await AuditService.log({
      action: 'COUPON_UPDATED',
      entityType: 'COUPON',
      entityId: updated.code,
      details: updateData,
    });

    return NextResponse.json({ success: true, coupon: updated });
  } catch (error: any) {
    console.error('[Admin Coupons PUT Error]:', error);
    return NextResponse.json({ error: error.message || 'Failed to update coupon' }, { status: 500 });
  }
}

// DELETE coupon in MySQL
export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Coupon ID is required.' }, { status: 400 });
    }

    const existing = await prisma.coupon.findUnique({
      where: { id },
      select: { code: true },
    });

    await prisma.coupon.delete({
      where: { id },
    });

    if (existing) {
      await AuditService.log({
        action: 'COUPON_DELETED',
        entityType: 'COUPON',
        entityId: existing.code,
        details: { code: existing.code, message: `Coupon ${existing.code} deleted from database.` },
      });
    }

    return NextResponse.json({ success: true, deletedId: id });
  } catch (error: any) {
    console.error('[Admin Coupons DELETE Error]:', error);
    return NextResponse.json({ error: error.message || 'Failed to delete coupon' }, { status: 500 });
  }
}
