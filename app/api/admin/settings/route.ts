import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db/prisma';

export const dynamic = 'force-dynamic';

const DEFAULT_SETTINGS: Record<string, string> = {
  cartOfferEnabled: 'true',
  cartOfferHeadline: 'Exclusive Formulation Launch · Complimentary US Delivery Available',
  cartOfferThreshold: '0', // 0 = disabled / always complimentary
  announcementText: 'Complimentary Express Courier Delivery Available Across USA',
  announcementEnabled: 'true',
  supportEmail: 'concierge@rawdeodrive.com',
  supportPhone: '+1 (800) 729-3367',
};

// GET current store & cart settings
export async function GET(req: NextRequest) {
  try {
    const settings = await prisma.siteSetting.findMany();
    const map: Record<string, string> = { ...DEFAULT_SETTINGS };

    for (const s of settings) {
      map[s.key] = s.value;
    }

    return NextResponse.json({
      success: true,
      settings: {
        cartOfferEnabled: map.cartOfferEnabled === 'true',
        cartOfferHeadline: map.cartOfferHeadline || DEFAULT_SETTINGS.cartOfferHeadline,
        cartOfferThreshold: parseFloat(map.cartOfferThreshold || '0'),
        announcementText: map.announcementText || DEFAULT_SETTINGS.announcementText,
        announcementEnabled: map.announcementEnabled === 'true',
        supportEmail: map.supportEmail || DEFAULT_SETTINGS.supportEmail,
        supportPhone: map.supportPhone || DEFAULT_SETTINGS.supportPhone,
      },
    });
  } catch (error: any) {
    console.error('[Admin Settings GET Error]:', error);
    return NextResponse.json({
      success: true,
      settings: {
        cartOfferEnabled: true,
        cartOfferHeadline: DEFAULT_SETTINGS.cartOfferHeadline,
        cartOfferThreshold: 0,
        announcementText: DEFAULT_SETTINGS.announcementText,
        announcementEnabled: true,
        supportEmail: DEFAULT_SETTINGS.supportEmail,
        supportPhone: DEFAULT_SETTINGS.supportPhone,
      },
    });
  }
}

// POST/PUT/PATCH update settings in MySQL
export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();

    const entries = Object.entries(body);
    for (const [key, value] of entries) {
      const strVal = typeof value === 'boolean' ? (value ? 'true' : 'false') : String(value ?? '');
      await prisma.siteSetting.upsert({
        where: { key },
        update: { value: strVal },
        create: {
          key,
          value: strVal,
          description: `Setting for ${key}`,
        },
      });
    }

    return NextResponse.json({ success: true, message: 'Settings successfully updated in database.' });
  } catch (error: any) {
    console.error('[Admin Settings PUT Error]:', error);
    return NextResponse.json({ error: error.message || 'Failed to update settings' }, { status: 500 });
  }
}
