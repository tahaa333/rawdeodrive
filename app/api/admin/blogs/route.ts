import { NextRequest, NextResponse } from 'next/server';
import BlogService from '@/lib/services/BlogService';
import AuditService from '@/lib/services/AuditService';
import AuthService from '@/lib/services/AuthService';
import { revalidatePath } from 'next/cache';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const blogs = await BlogService.getAllBlogsAdmin();
    return NextResponse.json({
      success: true,
      blogs,
    });
  } catch (error: any) {
    console.error('Error fetching admin blogs:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to retrieve blogs', details: error.message },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await AuthService.getAdminSession();
    const data = await req.json();

    if (!data.title) {
      return NextResponse.json(
        { success: false, error: 'Article headline/title is required' },
        { status: 400 }
      );
    }

    const created = await BlogService.createBlog(data);

    // Audit log
    await AuditService.log({
      adminUserId: session?.adminId || undefined,
      action: 'BLOG_CREATE',
      entityType: 'CMS',
      entityId: created.id,
      details: { title: created.title, slug: created.slug },
      ipAddress: req.headers.get('x-forwarded-for') || undefined,
    });

    // Revalidate paths
    try {
      revalidatePath('/');
      revalidatePath('/blog');
      revalidatePath(`/blog/${created.slug}`);
      revalidatePath('/admin/blogs');
    } catch {}

    return NextResponse.json({
      success: true,
      blog: created,
    });
  } catch (error: any) {
    console.error('Error creating blog post:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create blog post', details: error.message },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    const session = await AuthService.getAdminSession();
    const data = await req.json();

    if (!data.id) {
      return NextResponse.json(
        { success: false, error: 'Article ID is required for updates' },
        { status: 400 }
      );
    }

    const updated = await BlogService.updateBlog(data.id, data);

    if (!updated) {
      return NextResponse.json(
        { success: false, error: 'Blog post not found' },
        { status: 404 }
      );
    }

    // Audit log
    await AuditService.log({
      adminUserId: session?.adminId || undefined,
      action: 'BLOG_UPDATE',
      entityType: 'CMS',
      entityId: updated.id,
      details: { title: updated.title, slug: updated.slug, isPublished: updated.isPublished },
      ipAddress: req.headers.get('x-forwarded-for') || undefined,
    });

    // Revalidate paths
    try {
      revalidatePath('/');
      revalidatePath('/blog');
      revalidatePath(`/blog/${updated.slug}`);
      revalidatePath('/admin/blogs');
    } catch {}

    return NextResponse.json({
      success: true,
      blog: updated,
    });
  } catch (error: any) {
    console.error('Error updating blog post:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update blog post', details: error.message },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const session = await AuthService.getAdminSession();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Article ID is required for deletion' },
        { status: 400 }
      );
    }

    await BlogService.deleteBlog(id);

    // Audit log
    await AuditService.log({
      adminUserId: session?.adminId || undefined,
      action: 'BLOG_DELETE',
      entityType: 'CMS',
      entityId: id,
      details: { id },
      ipAddress: req.headers.get('x-forwarded-for') || undefined,
    });

    // Revalidate paths
    try {
      revalidatePath('/');
      revalidatePath('/blog');
      revalidatePath('/admin/blogs');
    } catch {}

    return NextResponse.json({
      success: true,
      message: 'Article deleted successfully',
    });
  } catch (error: any) {
    console.error('Error deleting blog post:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete blog post', details: error.message },
      { status: 500 }
    );
  }
}
