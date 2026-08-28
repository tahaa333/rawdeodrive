import { NextRequest, NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import CMSService from '@/lib/services/CMSService';
import AuditService from '@/lib/services/AuditService';
import AuthService from '@/lib/services/AuthService';

export const dynamic = 'force-dynamic';

// GET all FAQs for admin management
export async function GET(req: NextRequest) {
  try {
    const faqs = await CMSService.getAllFAQs();
    return NextResponse.json({
      success: true,
      faqs,
      totalCount: faqs.length,
    });
  } catch (error: any) {
    console.error('[Admin FAQ GET Error]:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to retrieve FAQs.' },
      { status: 500 }
    );
  }
}

// POST create a new FAQ
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { question, answer, category, displayOrder, isPublished } = body;

    if (!question?.trim() || !answer?.trim()) {
      return NextResponse.json(
        { error: 'Question and Answer are required fields.' },
        { status: 400 }
      );
    }

    const created = await CMSService.saveFAQ({
      question: question.trim(),
      answer: answer.trim(),
      category: category?.trim() || 'General',
      displayOrder: displayOrder !== undefined ? Number(displayOrder) : 0,
      isPublished: isPublished !== undefined ? Boolean(isPublished) : true,
    });

    const session = await AuthService.getAdminSession();
    await AuditService.log({
      adminUserId: session?.adminId || undefined,
      action: 'FAQ_CREATED',
      entityType: 'CMS',
      entityId: created.id,
      details: { question: created.question, category: created.category },
    });

    revalidatePath('/');
    revalidatePath('/about');
    revalidatePath('/admin/faq-testimonials');

    return NextResponse.json({
      success: true,
      faq: created,
      message: 'FAQ entry successfully created.',
    });
  } catch (error: any) {
    console.error('[Admin FAQ POST Error]:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to create FAQ.' },
      { status: 500 }
    );
  }
}

// PUT update an existing FAQ
export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, question, answer, category, displayOrder, isPublished } = body;

    if (!id) {
      return NextResponse.json({ error: 'FAQ ID is required.' }, { status: 400 });
    }

    if (!question?.trim() || !answer?.trim()) {
      return NextResponse.json(
        { error: 'Question and Answer are required fields.' },
        { status: 400 }
      );
    }

    const updated = await CMSService.saveFAQ({
      id,
      question: question.trim(),
      answer: answer.trim(),
      category: category?.trim() || 'General',
      displayOrder: displayOrder !== undefined ? Number(displayOrder) : 0,
      isPublished: isPublished !== undefined ? Boolean(isPublished) : true,
    });

    const session = await AuthService.getAdminSession();
    await AuditService.log({
      adminUserId: session?.adminId || undefined,
      action: 'FAQ_UPDATED',
      entityType: 'CMS',
      entityId: id,
      details: { question: updated.question, category: updated.category },
    });

    revalidatePath('/');
    revalidatePath('/about');
    revalidatePath('/admin/faq-testimonials');

    return NextResponse.json({
      success: true,
      faq: updated,
      message: 'FAQ entry successfully updated.',
    });
  } catch (error: any) {
    console.error('[Admin FAQ PUT Error]:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to update FAQ.' },
      { status: 500 }
    );
  }
}

// DELETE an FAQ
export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'FAQ ID is required.' }, { status: 400 });
    }

    await CMSService.deleteFAQ(id);

    const session = await AuthService.getAdminSession();
    await AuditService.log({
      adminUserId: session?.adminId || undefined,
      action: 'FAQ_DELETED',
      entityType: 'CMS',
      entityId: id,
    });

    revalidatePath('/');
    revalidatePath('/about');
    revalidatePath('/admin/faq-testimonials');

    return NextResponse.json({
      success: true,
      message: 'FAQ entry successfully deleted.',
    });
  } catch (error: any) {
    console.error('[Admin FAQ DELETE Error]:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to delete FAQ.' },
      { status: 500 }
    );
  }
}
