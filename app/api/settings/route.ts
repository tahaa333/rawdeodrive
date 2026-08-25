import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db/prisma';

export const dynamic = 'force-dynamic';
export const revalidate = 0;

const DEFAULT_SETTINGS = {
  cartOfferEnabled: true,
  cartOfferHeadline: 'Exclusive Formulation Launch · Complimentary US Delivery Available',
  cartOfferThreshold: 0,
  announcementText: 'Complimentary Express Courier Delivery Available Across USA',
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
        cartOfferEnabled: map.cartOfferEnabled !== undefined ? map.cartOfferEnabled === 'true' : DEFAULT_SETTINGS.cartOfferEnabled,
        cartOfferHeadline: map.cartOfferHeadline || DEFAULT_SETTINGS.cartOfferHeadline,
        cartOfferThreshold: map.cartOfferThreshold !== undefined ? parseFloat(map.cartOfferThreshold) || 0 : DEFAULT_SETTINGS.cartOfferThreshold,
        announcementText: map.announcementText || DEFAULT_SETTINGS.announcementText,
        announcementEnabled: map.announcementEnabled !== undefined ? map.announcementEnabled === 'true' : DEFAULT_SETTINGS.announcementEnabled,
        taxRate: map.taxRate !== undefined ? parseFloat(map.taxRate) || DEFAULT_SETTINGS.taxRate : DEFAULT_SETTINGS.taxRate,
        shippingBaseRate: map.shippingBaseRate !== undefined ? parseFloat(map.shippingBaseRate) || DEFAULT_SETTINGS.shippingBaseRate : DEFAULT_SETTINGS.shippingBaseRate,
        supportEmail: map.supportEmail || DEFAULT_SETTINGS.supportEmail,
        supportPhone: map.supportPhone || DEFAULT_SETTINGS.supportPhone,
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
      settings: DEFAULT_SETTINGS,
    });
  }
}
