import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import CMSService from '@/lib/services/CMSService';
import AuditService from '@/lib/services/AuditService';
import AuthService from '@/lib/services/AuthService';

export const dynamic = 'force-dynamic';

// GET all testimonials for admin management
export async function GET(req: NextRequest) {
  try {
    const testimonials = await CMSService.getAllTestimonials();
    return NextResponse.json({
      success: true,
      testimonials,
      totalCount: testimonials.length,
    });
  } catch (error: any) {
    console.error('[Admin Testimonials GET Error]:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to retrieve testimonials.' },
      { status: 500 }
    );
  }
}

// POST create a new testimonial
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      clientName,
      clientRole,
      location,
      rating,
      quote,
      productTag,
      avatarUrl,
      isFeatured,
      isPublished,
      displayOrder,
    } = body;

    if (!clientName?.trim() || !quote?.trim()) {
      return NextResponse.json(
        { error: 'Client Name and Quote narrative are required fields.' },
        { status: 400 }
      );
    }

    const created = await CMSService.saveTestimonial({
      clientName: clientName.trim(),
      clientRole: clientRole?.trim() || 'Verified Connoisseur',
      location: location?.trim() || 'United States',
      rating: rating ? Math.min(5, Math.max(1, Number(rating))) : 5,
      quote: quote.trim(),
      productTag: productTag?.trim() || 'RAWdeoDRIVE™ Formulation',
      avatarUrl: avatarUrl?.trim() || null,
      isFeatured: isFeatured !== undefined ? Boolean(isFeatured) : true,
      isPublished: isPublished !== undefined ? Boolean(isPublished) : true,
      displayOrder: displayOrder !== undefined ? Number(displayOrder) : 0,
    });

    const session = await AuthService.getAdminSession();
    await AuditService.log({
      adminUserId: session?.adminId || undefined,
      action: 'TESTIMONIAL_CREATED',
      entityType: 'CMS',
      entityId: created.id,
      details: { clientName: created.clientName, productTag: created.productTag },
    });

    revalidatePath('/');
    revalidatePath('/about');
    revalidatePath('/admin/faq-testimonials');

    return NextResponse.json({
      success: true,
      testimonial: created,
      message: 'Testimonial successfully created.',
    });
  } catch (error: any) {
    console.error('[Admin Testimonials POST Error]:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to create testimonial.' },
      { status: 500 }
    );
  }
}

// PUT update an existing testimonial
export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      id,
      clientName,
      clientRole,
      location,
      rating,
      quote,
      productTag,
      avatarUrl,
      isFeatured,
      isPublished,
      displayOrder,
    } = body;

    if (!id) {
      return NextResponse.json({ error: 'Testimonial ID is required.' }, { status: 400 });
    }

    if (!clientName?.trim() || !quote?.trim()) {
      return NextResponse.json(
        { error: 'Client Name and Quote narrative are required fields.' },
        { status: 400 }
      );
    }

    const updated = await CMSService.saveTestimonial({
      id,
      clientName: clientName.trim(),
      clientRole: clientRole?.trim() || 'Verified Connoisseur',
      location: location?.trim() || 'United States',
      rating: rating ? Math.min(5, Math.max(1, Number(rating))) : 5,
      quote: quote.trim(),
      productTag: productTag?.trim() || 'RAWdeoDRIVE™ Formulation',
      avatarUrl: avatarUrl?.trim() || null,
      isFeatured: isFeatured !== undefined ? Boolean(isFeatured) : true,
      isPublished: isPublished !== undefined ? Boolean(isPublished) : true,
      displayOrder: displayOrder !== undefined ? Number(displayOrder) : 0,
    });

    const session = await AuthService.getAdminSession();
    await AuditService.log({
      adminUserId: session?.adminId || undefined,
      action: 'TESTIMONIAL_UPDATED',
      entityType: 'CMS',
      entityId: id,
      details: { clientName: updated.clientName, productTag: updated.productTag },
    });

    revalidatePath('/');
    revalidatePath('/about');
    revalidatePath('/admin/faq-testimonials');

    return NextResponse.json({
      success: true,
      testimonial: updated,
      message: 'Testimonial successfully updated.',
    });
  } catch (error: any) {
    console.error('[Admin Testimonials PUT Error]:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to update testimonial.' },
      { status: 500 }
    );
  }
}

// DELETE a testimonial
export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Testimonial ID is required.' }, { status: 400 });
    }

    await CMSService.deleteTestimonial(id);

    const session = await AuthService.getAdminSession();
    await AuditService.log({
      adminUserId: session?.adminId || undefined,
      action: 'TESTIMONIAL_DELETED',
      entityType: 'CMS',
      entityId: id,
    });

    revalidatePath('/');
    revalidatePath('/about');
    revalidatePath('/admin/faq-testimonials');

    return NextResponse.json({
      success: true,
      message: 'Testimonial successfully deleted.',
    });
  } catch (error: any) {
    console.error('[Admin Testimonials DELETE Error]:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to delete testimonial.' },
      { status: 500 }
    );
  }
}
