import { NextRequest, NextResponse } from 'next/server';
import BlogService from '@/lib/services/BlogService';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const limit = searchParams.get('limit') ? Number(searchParams.get('limit')) : undefined;
    const category = searchParams.get('category') || undefined;
    const search = searchParams.get('search') || undefined;

    const blogs = await BlogService.getPublishedBlogs({
      limit,
      category,
      search,
    });

    return NextResponse.json({
      success: true,
      count: blogs.length,
      blogs,
    });
  } catch (error: any) {
    console.error('Error fetching public blogs:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to retrieve blogs', details: error.message },
      { status: 500 }
    );
  }
}
