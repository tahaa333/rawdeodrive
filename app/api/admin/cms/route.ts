import { NextRequest, NextResponse } from 'next/server';
import CMSService from '@/lib/services/CMSService';
import AuditService from '@/lib/services/AuditService';
import AuthService from '@/lib/services/AuthService';
import { revalidatePath } from 'next/cache';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const slides = await CMSService.getAllHeroSlides();
    return NextResponse.json({
      success: true,
      slides,
    });
  } catch (error: any) {
    console.error('[Admin CMS GET Error]:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch CMS slides' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, title, subtitle, tagline, description, imageUrl, ctaText, ctaUrl, secondaryCtaText, secondaryCtaUrl, displayOrder, isActive } = body;

    if (!title) {
      return NextResponse.json({ error: 'Slide title is required.' }, { status: 400 });
    }

    const saved = await CMSService.saveHeroSlide({
      id,
      title,
      subtitle,
      tagline,
      description,
      imageUrl,
      ctaText,
      ctaUrl,
      secondaryCtaText,
      secondaryCtaUrl,
      displayOrder,
      isActive,
    });

    // Revalidate paths so updates appear immediately on homepage
    try {
      revalidatePath('/');
      revalidatePath('/admin/cms');
    } catch {}

    // Audit Log
    const session = await AuthService.getAdminSession();
    await AuditService.log({
      adminUserId: session?.adminId || undefined,
      action: 'HERO_SLIDE_UPDATED',
      entityType: 'HERO_SLIDE',
      entityId: saved.id,
      details: {
        title: saved.title,
        imageUrl: saved.imageUrl,
        isActive: saved.isActive,
        operator: session?.email || 'admin@rawdeodrive.com',
      },
    });

    return NextResponse.json({
      success: true,
      slide: saved,
      message: `Hero slide "${saved.title}" saved successfully to MySQL.`,
    });
  } catch (error: any) {
    console.error('[Admin CMS POST Error]:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to save slide' },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Slide ID is required.' }, { status: 400 });
    }

    await CMSService.deleteHeroSlide(id);

    try {
      revalidatePath('/');
      revalidatePath('/admin/cms');
    } catch {}

    const session = await AuthService.getAdminSession();
    await AuditService.log({
      adminUserId: session?.adminId || undefined,
      action: 'HERO_SLIDE_DELETED',
      entityType: 'HERO_SLIDE',
      entityId: id,
      details: {
        operator: session?.email || 'admin@rawdeodrive.com',
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Slide removed successfully.',
    });
  } catch (error: any) {
    console.error('[Admin CMS DELETE Error]:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to delete slide' },
      { status: 500 }
    );
  }
}
