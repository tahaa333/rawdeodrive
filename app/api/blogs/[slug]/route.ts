import { NextRequest, NextResponse } from 'next/server';
import BlogService from '@/lib/services/BlogService';

export const dynamic = 'force-dynamic';

export async function GET(
  req: NextRequest,
  { params }: { params: { slug: string } }
) {
  try {
    const { slug } = params;
    const post = await BlogService.getBlogBySlug(slug, { publishedOnly: true });

    if (!post) {
      return NextResponse.json(
        { success: false, error: 'Article not found or unpublished' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      blog: post,
    });
  } catch (error: any) {
    console.error('Error fetching blog by slug:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to retrieve blog article', details: error.message },
      { status: 500 }
    );
  }
}
