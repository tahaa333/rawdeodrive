import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db/prisma';
import AuditService from '@/lib/services/AuditService';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const DEFAULT_STORE_SETTINGS = {
  cartOfferEnabled: false,
  cartOfferType: 'FIXED_DISCOUNT',
  cartOfferValue: '20',
  cartOfferThreshold: 100.0,
  cartOfferHeadline: 'GET $20 OFF ON ORDERS ABOVE $100',
  cartOfferSubtext: 'Unlocked on all formulation orders reaching the cart threshold',
  cartOfferAutoApply: true,
  announcementText: 'Complimentary Express Courier Delivery Available Across USA · 100% Caffeine-Free Formulations',
  announcementEnabled: true,
  taxRate: 8.0,
  shippingBaseRate: 7.95,
  supportEmail: 'concierge@rawdeodrive.com',
  supportPhone: '+1 (800) 729-3367',
};

// GET current store & cart settings for Admin
export async function GET(req: NextRequest) {
  try {
    const settings = await prisma.siteSetting.findMany();
    const map: Record<string, string> = {};

    for (const s of settings) {
      map[s.key] = s.value;
    }

    return NextResponse.json({
      success: true,
      settings: {
        cartOfferEnabled: map.cartOfferEnabled !== undefined ? map.cartOfferEnabled === 'true' : DEFAULT_STORE_SETTINGS.cartOfferEnabled,
        cartOfferType: map.cartOfferType || DEFAULT_STORE_SETTINGS.cartOfferType,
        cartOfferValue: map.cartOfferValue !== undefined ? map.cartOfferValue : DEFAULT_STORE_SETTINGS.cartOfferValue,
        cartOfferThreshold: map.cartOfferThreshold !== undefined ? parseFloat(map.cartOfferThreshold) || 0 : DEFAULT_STORE_SETTINGS.cartOfferThreshold,
        cartOfferHeadline: map.cartOfferHeadline || DEFAULT_STORE_SETTINGS.cartOfferHeadline,
        cartOfferSubtext: map.cartOfferSubtext || DEFAULT_STORE_SETTINGS.cartOfferSubtext,
        cartOfferAutoApply: map.cartOfferAutoApply !== undefined ? map.cartOfferAutoApply === 'true' : DEFAULT_STORE_SETTINGS.cartOfferAutoApply,
        announcementText: map.announcementText || DEFAULT_STORE_SETTINGS.announcementText,
        announcementEnabled: map.announcementEnabled !== undefined ? map.announcementEnabled === 'true' : DEFAULT_STORE_SETTINGS.announcementEnabled,
        taxRate: map.taxRate !== undefined ? parseFloat(map.taxRate) || DEFAULT_STORE_SETTINGS.taxRate : DEFAULT_STORE_SETTINGS.taxRate,
        shippingBaseRate: map.shippingBaseRate !== undefined ? parseFloat(map.shippingBaseRate) || DEFAULT_STORE_SETTINGS.shippingBaseRate : DEFAULT_STORE_SETTINGS.shippingBaseRate,
        supportEmail: map.supportEmail || DEFAULT_STORE_SETTINGS.supportEmail,
        supportPhone: map.supportPhone || DEFAULT_STORE_SETTINGS.supportPhone,
      },
    }, {
      headers: {
        'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate',
      },
    });
  } catch (error: any) {
    console.error('[Admin Settings GET Error]:', error);
    return NextResponse.json({
      success: true,
      settings: DEFAULT_STORE_SETTINGS,
    });
  }
}

// PUT update settings in MySQL
export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();

    const entries = Object.entries(body);
    for (const [key, value] of entries) {
      let strVal = '';
      if (typeof value === 'boolean') {
        strVal = value ? 'true' : 'false';
      } else if (value === null || value === undefined) {
        strVal = '';
      } else {
        strVal = String(value);
      }

      await prisma.siteSetting.upsert({
        where: { key },
        update: { value: strVal },
        create: {
          key,
          value: strVal,
          description: `Setting parameter for ${key}`,
        },
      });
    }

    // Also sync taxRate and shippingBaseRate into TaxSetting and ShippingSetting tables
    if (body.taxRate !== undefined) {
      const taxVal = parseFloat(body.taxRate) || 8.0;
      const firstTax = await prisma.taxSetting.findFirst();
      if (firstTax) {
        await prisma.taxSetting.update({
          where: { id: firstTax.id },
          data: { rate: taxVal },
        });
      } else {
        await prisma.taxSetting.create({
          data: { name: 'Standard US Sales Tax', rate: taxVal, isActive: true },
        });
      }
    }

    if (body.shippingBaseRate !== undefined || body.cartOfferThreshold !== undefined) {
      const baseRateVal = parseFloat(body.shippingBaseRate) || 7.95;
      const thresholdVal = parseFloat(body.cartOfferThreshold) || 0;
      const firstShip = await prisma.shippingSetting.findFirst();
      if (firstShip) {
        await prisma.shippingSetting.update({
          where: { id: firstShip.id },
          data: { baseRate: baseRateVal, freeThreshold: thresholdVal },
        });
      } else {
        await prisma.shippingSetting.create({
          data: {
            name: 'Standard US Continental Delivery',
            baseRate: baseRateVal,
            freeThreshold: thresholdVal,
            isActive: true,
          },
        });
      }
    }

    await AuditService.log({
      action: 'STORE_SETTINGS_UPDATED',
      entityType: 'SETTINGS',
      entityId: 'STORE_CONFIG',
      details: {
        cartOfferEnabled: body.cartOfferEnabled,
        cartOfferType: body.cartOfferType,
        cartOfferValue: body.cartOfferValue,
        taxRate: body.taxRate,
        shippingBaseRate: body.shippingBaseRate,
        announcementEnabled: body.announcementEnabled,
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Store settings successfully synchronized and saved to Azure MySQL.',
    });
  } catch (error: any) {
    console.error('[Admin Settings PUT Error]:', error);
    return NextResponse.json({ error: error.message || 'Failed to update settings in MySQL' }, { status: 500 });
  }
}
