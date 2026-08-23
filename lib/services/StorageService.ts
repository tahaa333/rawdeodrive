import fs from 'fs';
import path from 'path';

export type StorageCategory = 'products' | 'cms' | 'documents' | 'lab-reports' | 'general';

export class StorageService {
  private static rootDir = path.resolve(process.cwd(), process.env.STORAGE_ROOT || './storage');

  /**
   * Ensure directory exists safely
   */
  private static ensureCategoryDir(category: StorageCategory): string {
    const targetDir = path.join(this.rootDir, category);
    if (!fs.existsSync(targetDir)) {
      fs.mkdirSync(targetDir, { recursive: true });
    }
    return targetDir;
  }

  /**
   * Sanitizes filenames and prevents path traversal attacks
   */
  private static sanitizeFilename(fileName: string): string {
    const cleanName = fileName.replace(/[^a-zA-Z0-9._-]/g, '_');
    const timestamp = Date.now();
    return `${timestamp}_${cleanName}`;
  }

  /**
   * Uploads a file buffer to server filesystem storage
   */
  static async upload(
    fileBuffer: Buffer,
    fileName: string,
    category: StorageCategory = 'general',
    mimeType: string = 'application/octet-stream'
  ): Promise<{ filePath: string; publicUrl: string; fileSize: number; mimeType: string }> {
    const targetDir = this.ensureCategoryDir(category);
    const sanitizedName = this.sanitizeFilename(fileName);
    const fullPath = path.join(targetDir, sanitizedName);

    // Validate path boundary
    if (!fullPath.startsWith(this.rootDir)) {
      throw new Error('Security Error: Path traversal detected');
    }

    await fs.promises.writeFile(fullPath, fileBuffer);
    const relativePath = path.posix.join(category, sanitizedName);
    const publicUrl = `/api/storage/${relativePath}`;

    return {
      filePath: relativePath,
      publicUrl,
      fileSize: fileBuffer.length,
      mimeType,
    };
  }

  /**
   * Deletes a file from storage safely
   */
  static async delete(relativePath: string): Promise<boolean> {
    try {
      const fullPath = path.join(this.rootDir, relativePath);
      if (!fullPath.startsWith(this.rootDir)) {
        throw new Error('Security Error: Invalid path');
      }
      if (fs.existsSync(fullPath)) {
        await fs.promises.unlink(fullPath);
        return true;
      }
      return false;
    } catch (err) {
      console.error('Failed to delete file from storage:', err);
      return false;
    }
  }

  /**
   * Checks whether a file exists
   */
  static exists(relativePath: string): boolean {
    const fullPath = path.join(this.rootDir, relativePath);
    if (!fullPath.startsWith(this.rootDir)) return false;
    return fs.existsSync(fullPath);
  }

  /**
   * Resolves absolute path from relative storage path
   */
  static getFullPath(relativePath: string): string {
    const fullPath = path.join(this.rootDir, relativePath);
    if (!fullPath.startsWith(this.rootDir)) {
      throw new Error('Security Error: Path traversal attempt');
    }
    return fullPath;
  }

  /**
   * Converts relative path to public accessible API URL
   */
  static getPublicUrl(relativePath: string): string {
    if (!relativePath) return '';
    if (relativePath.startsWith('http') || relativePath.startsWith('/assets/')) {
      return relativePath;
    }
    const cleanPath = relativePath.replace(/^\/+/, '').replace(/^storage\/+/, '');
    return `/api/storage/${cleanPath}`;
  }
}

export default StorageService;
