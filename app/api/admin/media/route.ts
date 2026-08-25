import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import AuditService from '@/lib/services/AuditService';
import AuthService from '@/lib/services/AuthService';

export const dynamic = 'force-dynamic';

function categorizeAsset(filename: string, folder: string): string {
  const fLower = filename.toLowerCase();

  // Brand Logos
  if (
    fLower.includes('logo') ||
    fLower.includes('tagline') ||
    fLower.includes('rawwhite') ||
    fLower.includes('rawblue')
  ) {
    return 'Brand Logos';
  }

  // Featured Showcase Images (Home page sections below products)
  if (
    fLower.includes('lips') ||
    fLower.includes('plips') ||
    fLower.includes('s3x-hero')
  ) {
    return 'Featured Product Images';
  }

  // Product Page Images
  if (fLower.includes('female') || fLower.includes('male') || fLower.includes('editorial')) {
    return 'Product Page Images';
  }

  // Website Catalogue Images
  if (
    fLower.includes('hero') ||
    fLower.includes('wave') ||
    fLower.includes('banner') ||
    fLower.includes('bg')
  ) {
    return 'Website Catalogue Images';
  }

  // Product Images (Default for products/ folder or product names)
  if (
    folder === 'assets/products' ||
    fLower.includes('s3x') ||
    fLower.includes('primus') ||
    fLower.includes('face') ||
    fLower.includes('beard')
  ) {
    return 'Product Images';
  }

  return 'Website Catalogue Images';
}

function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

export async function GET(req: NextRequest) {
  try {
    const cwd = process.cwd();
    const folders = ['assets/images', 'assets/products'];
    const mediaFiles: any[] = [];

    for (const folder of folders) {
      const dirPath = path.join(cwd, 'public', folder.split('/').join(path.sep));
      if (fs.existsSync(dirPath)) {
        const files = fs.readdirSync(dirPath);
        for (const file of files) {
          const fullPath = path.join(dirPath, file);
          const stat = fs.statSync(fullPath);
          if (stat.isFile()) {
            const ext = path.extname(file).replace('.', '').toLowerCase();
            const category = categorizeAsset(file, folder);
            const publicUrl = `/${folder}/${file}`;

            mediaFiles.push({
              id: `med_${folder.replace('/', '_')}_${file}`,
              name: file,
              path: publicUrl,
              folder,
              category,
              extension: ext,
              sizeBytes: stat.size,
              size: formatBytes(stat.size),
              modifiedAt: stat.mtime.toISOString(),
            });
          }
        }
      }
    }

    // Sort by modified descending by default
    mediaFiles.sort((a, b) => new Date(b.modifiedAt).getTime() - new Date(a.modifiedAt).getTime());

    return NextResponse.json({
      success: true,
      files: mediaFiles,
      total: mediaFiles.length,
    });
  } catch (error: any) {
    console.error('[Admin Media GET Error]:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to list media files' },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    const targetFolder = (formData.get('targetFolder') as string) || 'assets/images';
    const customName = (formData.get('customName') as string)?.trim();
    const overwrite = formData.get('overwrite') === 'true';

    if (!file) {
      return NextResponse.json({ error: 'No image file was provided.' }, { status: 400 });
    }

    if (targetFolder !== 'assets/images' && targetFolder !== 'assets/products') {
      return NextResponse.json(
        { error: 'Invalid target folder. Must be assets/images or assets/products.' },
        { status: 400 }
      );
    }

    // Sanitize filename
    const originalExt = path.extname(file.name) || '.png';
    let finalFileName = customName ? customName : file.name;
    if (!path.extname(finalFileName)) {
      finalFileName += originalExt;
    }
    finalFileName = finalFileName.replace(/[^a-zA-Z0-9._\-\s]/g, '_').trim();

    const cwd = process.cwd();
    const targetDir = path.join(cwd, 'public', targetFolder.split('/').join(path.sep));

    if (!fs.existsSync(targetDir)) {
      fs.mkdirSync(targetDir, { recursive: true });
    }

    const fullFilePath = path.join(targetDir, finalFileName);

    // Prevent path traversal
    if (!fullFilePath.startsWith(targetDir)) {
      return NextResponse.json({ error: 'Security Violation: Invalid file path.' }, { status: 403 });
    }

    // Handle overwrite vs unique naming
    if (fs.existsSync(fullFilePath) && !overwrite) {
      // If not explicitly set to overwrite, make unique name with timestamp
      const base = path.basename(finalFileName, path.extname(finalFileName));
      finalFileName = `${base}_${Date.now()}${originalExt}`;
    }

    const targetSavePath = path.join(targetDir, finalFileName);
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    fs.writeFileSync(targetSavePath, buffer);

    const publicUrl = `/${targetFolder}/${finalFileName}`;
    const stat = fs.statSync(targetSavePath);

    // Audit Logging
    const session = await AuthService.getAdminSession();
    await AuditService.log({
      adminUserId: session?.adminId || undefined,
      action: 'MEDIA_ASSET_UPLOADED',
      entityType: 'MEDIA_ASSET',
      entityId: finalFileName,
      details: {
        folder: targetFolder,
        path: publicUrl,
        size: formatBytes(stat.size),
        operator: session?.email || 'admin@rawdeodrive.com',
      },
    });

    return NextResponse.json({
      success: true,
      file: {
        name: finalFileName,
        path: publicUrl,
        folder: targetFolder,
        size: formatBytes(stat.size),
        category: categorizeAsset(finalFileName, targetFolder),
      },
      message: `Image "${finalFileName}" successfully saved to ${targetFolder}/.`,
    });
  } catch (error: any) {
    console.error('[Admin Media POST Error]:', error);
    return NextResponse.json(
      { error: error.message || 'Media upload failed' },
      { status: 500 }
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const { oldPath, newName, newFolder } = body;

    if (!oldPath || !newName) {
      return NextResponse.json({ error: 'Missing path or new filename.' }, { status: 400 });
    }

    const cwd = process.cwd();
    const cleanOldPath = oldPath.startsWith('/') ? oldPath.slice(1) : oldPath;
    const srcFullPath = path.join(cwd, 'public', cleanOldPath.split('/').join(path.sep));

    if (!fs.existsSync(srcFullPath)) {
      return NextResponse.json({ error: 'Source file does not exist.' }, { status: 404 });
    }

    const destFolder = newFolder || (cleanOldPath.startsWith('assets/products') ? 'assets/products' : 'assets/images');
    const destDir = path.join(cwd, 'public', destFolder.split('/').join(path.sep));

    let sanitizedNewName = newName.replace(/[^a-zA-Z0-9._\-\s]/g, '_').trim();
    if (!path.extname(sanitizedNewName)) {
      sanitizedNewName += path.extname(cleanOldPath);
    }

    const destFullPath = path.join(destDir, sanitizedNewName);

    // Prevent path traversal
    if (!destFullPath.startsWith(path.join(cwd, 'public'))) {
      return NextResponse.json({ error: 'Security Violation: Invalid file path.' }, { status: 403 });
    }

    fs.renameSync(srcFullPath, destFullPath);

    const publicUrl = `/${destFolder}/${sanitizedNewName}`;

    // Audit Logging
    const session = await AuthService.getAdminSession();
    await AuditService.log({
      adminUserId: session?.adminId || undefined,
      action: 'MEDIA_ASSET_RENAMED',
      entityType: 'MEDIA_ASSET',
      entityId: sanitizedNewName,
      details: {
        from: oldPath,
        to: publicUrl,
        operator: session?.email || 'admin@rawdeodrive.com',
      },
    });

    return NextResponse.json({
      success: true,
      file: {
        name: sanitizedNewName,
        path: publicUrl,
        folder: destFolder,
      },
      message: `Asset moved/renamed to ${publicUrl}`,
    });
  } catch (error: any) {
    console.error('[Admin Media PUT Error]:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to rename media file' },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const filePath = searchParams.get('path');

    if (!filePath) {
      return NextResponse.json({ error: 'File path parameter is required.' }, { status: 400 });
    }

    const cwd = process.cwd();
    const cleanPath = filePath.startsWith('/') ? filePath.slice(1) : filePath;

    if (!cleanPath.startsWith('assets/images') && !cleanPath.startsWith('assets/products')) {
      return NextResponse.json({ error: 'Can only delete from assets/images or assets/products.' }, { status: 403 });
    }

    const fullPath = path.join(cwd, 'public', cleanPath.split('/').join(path.sep));

    if (!fs.existsSync(fullPath)) {
      return NextResponse.json({ error: 'File not found on server storage.' }, { status: 404 });
    }

    fs.unlinkSync(fullPath);

    // Audit Logging
    const session = await AuthService.getAdminSession();
    await AuditService.log({
      adminUserId: session?.adminId || undefined,
      action: 'MEDIA_ASSET_DELETED',
      entityType: 'MEDIA_ASSET',
      entityId: path.basename(fullPath),
      details: {
        path: filePath,
        operator: session?.email || 'admin@rawdeodrive.com',
      },
    });

    return NextResponse.json({
      success: true,
      message: `File "${path.basename(fullPath)}" permanently deleted.`,
    });
  } catch (error: any) {
    console.error('[Admin Media DELETE Error]:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to delete file' },
      { status: 500 }
    );
  }
}
