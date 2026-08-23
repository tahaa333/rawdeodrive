import { NextRequest, NextResponse } from 'next/server';
import StorageService, { StorageCategory } from '@/lib/services/StorageService';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    const category = (formData.get('category') as StorageCategory) || 'general';

    if (!file) {
      return NextResponse.json({ error: 'No file was provided.' }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const result = await StorageService.upload(buffer, file.name, category, file.type);

    return NextResponse.json({
      success: true,
      file: result,
    });
  } catch (error: any) {
    console.error('Media upload error:', error);
    return NextResponse.json({ error: error.message || 'Media upload failed.' }, { status: 500 });
  }
}
