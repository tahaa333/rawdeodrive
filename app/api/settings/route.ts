import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db/prisma';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const DEFAULT_STORE_SETTINGS = {
  cartOfferEnabled: true,
  cartOfferType: 'FREE_SHIPPING', // 'FREE_SHIPPING' | 'PERCENT_DISCOUNT' | 'FIXED_DISCOUNT' | 'FREE_GIFT' | 'CUSTOM'
  cartOfferValue: 'Free USA Priority Delivery',
  cartOfferThreshold: 75.0,
  cartOfferHeadline: 'Complimentary Express US Courier Delivery',
  cartOfferSubtext: 'Unlocked on all formulation orders reaching the cart threshold',
  cartOfferAutoApply: true,
  announcementText: 'Complimentary Express Courier Delivery Available Across USA · 100% Caffeine-Free Formulations',
  announcementEnabled: true,
  taxRate: 8.0,
  shippingBaseRate: 7.95,
  supportEmail: 'concierge@rawdeodrive.com',
  supportPhone: '+1 (800) 729-3367',
};

export async function GET(req: NextRequest) {
  try {
    const records = await prisma.siteSetting.findMany();
    const map: Record<string, string> = {};

    for (const r of records) {
      map[r.key] = r.value;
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
    console.error('[Public Settings GET Error]:', error);
    return NextResponse.json({
      success: true,
      settings: DEFAULT_STORE_SETTINGS,
    });
  }
}
