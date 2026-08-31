import prisma from '@/lib/db/prisma';
import mockStore, { MockBlogPost } from '@/lib/db/mockStore';
import dataCache from '@/lib/cache/dataCache';

export interface BlogFilterOptions {
  limit?: number;
  category?: string;
  search?: string;
  publishedOnly?: boolean;
}

export class BlogService {
  /**
   * Fetch published blogs for the public storefront (e.g. homepage showcase or /blog archive)
   */
  static async getPublishedBlogs(options: BlogFilterOptions = {}) {
    const { limit, category, search } = options;
    const cacheKey = `blogs_published_${limit || 'all'}_${category || 'all'}_${search || 'none'}`;

    return await dataCache.getOrFetch(cacheKey, async () => {
      try {
        const whereClause: any = { isPublished: true };

        if (category && category !== 'all' && category !== 'All') {
          whereClause.category = category;
        }

        if (search && search.trim()) {
          const q = search.trim();
          whereClause.OR = [
            { title: { contains: q } },
            { excerpt: { contains: q } },
            { content: { contains: q } },
            { category: { contains: q } },
            { authorName: { contains: q } },
          ];
        }

        const dbBlogs = await prisma.blogPost.findMany({
          where: whereClause,
          orderBy: [{ isFeatured: 'desc' }, { displayOrder: 'asc' }, { publishedAt: 'desc' }],
          take: limit ? Number(limit) : undefined,
        });

        if (dbBlogs && dbBlogs.length > 0) {
          return dbBlogs.map((b) => ({
            ...b,
            images: Array.isArray(b.images) ? (b.images as string[]) : [],
            publishedAt: b.publishedAt.toISOString(),
            createdAt: b.createdAt.toISOString(),
            updatedAt: b.updatedAt.toISOString(),
          }));
        }
      } catch (err) {
        console.error('[BlogService.getPublishedBlogs Error]:', err);
      }

      // Fallback to in-memory store if DB query returned 0 rows or errored
      let filtered = mockStore.blogs.filter((b) => b.isPublished !== false);

      if (category && category !== 'all' && category !== 'All') {
        filtered = filtered.filter((b) => b.category.toLowerCase() === category.toLowerCase());
      }

      if (search && search.trim()) {
        const q = search.toLowerCase();
        filtered = filtered.filter(
          (b) =>
            b.title.toLowerCase().includes(q) ||
            b.excerpt.toLowerCase().includes(q) ||
            b.content.toLowerCase().includes(q) ||
            b.category.toLowerCase().includes(q) ||
            b.authorName.toLowerCase().includes(q)
        );
      }

      filtered.sort((a, b) => {
        if (a.isFeatured && !b.isFeatured) return -1;
        if (!a.isFeatured && b.isFeatured) return 1;
        if (a.displayOrder !== b.displayOrder) return a.displayOrder - b.displayOrder;
        return new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();
      });

      if (limit) {
        return filtered.slice(0, limit);
      }

      return filtered;
    }, 60 * 1000);
  }

  /**
   * Fetch a single blog post by its unique URL slug
   */
  static async getBlogBySlug(slug: string, options: { publishedOnly?: boolean } = { publishedOnly: true }) {
    const { publishedOnly = true } = options;
    const cacheKey = `blog_slug_${slug}_${publishedOnly ? 'pub' : 'all'}`;

    return await dataCache.getOrFetch(cacheKey, async () => {
      try {
        const whereClause: any = { slug };
        if (publishedOnly) {
          whereClause.isPublished = true;
        }

        const post = await prisma.blogPost.findFirst({
          where: whereClause,
        });

        if (post) {
          return {
            ...post,
            images: Array.isArray(post.images) ? (post.images as string[]) : [],
            publishedAt: post.publishedAt.toISOString(),
            createdAt: post.createdAt.toISOString(),
            updatedAt: post.updatedAt.toISOString(),
          };
        }
      } catch (err) {
        console.error('[BlogService.getBlogBySlug Error]:', err);
      }

      // Fallback in memory store
      const fallback = mockStore.blogs.find(
        (b) => b.slug === slug && (!publishedOnly || b.isPublished !== false)
      );

      return fallback || null;
    }, 60 * 1000);
  }

  /**
   * Fetch all blogs for Admin CMS (includes drafts, custom ordering, metrics)
   */
  static async getAllBlogsAdmin() {
    try {
      const dbBlogs = await prisma.blogPost.findMany({
        orderBy: [{ displayOrder: 'asc' }, { publishedAt: 'desc' }],
      });

      if (dbBlogs && dbBlogs.length > 0) {
        return dbBlogs.map((b) => ({
          ...b,
          images: Array.isArray(b.images) ? (b.images as string[]) : [],
          publishedAt: b.publishedAt.toISOString(),
          createdAt: b.createdAt.toISOString(),
          updatedAt: b.updatedAt.toISOString(),
        }));
      }
    } catch (err) {
      console.error('[BlogService.getAllBlogsAdmin Error]:', err);
    }

    return mockStore.blogs;
  }

  /**
   * Create a new Blog Post in MySQL database
   */
  static async createBlog(data: any) {
    dataCache.invalidate('blog');
    const slug = (data.slug || data.title || '')
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    const publishedAt = data.publishedAt ? new Date(data.publishedAt) : new Date();

    const blogData = {
      title: data.title,
      slug,
      excerpt: data.excerpt || '',
      content: data.content || '',
      heroBanner: data.heroBanner || '/assets/images/s3x-hero.jpg',
      images: Array.isArray(data.images) ? data.images : [],
      category: data.category || 'Botanical Science',
      authorName: data.authorName || 'RAWdeoDRIVE™ Editorial',
      authorAvatar: data.authorAvatar || '/assets/images/goldlogo.png',
      readTimeMinutes: Number(data.readTimeMinutes) || 4,
      isPublished: data.isPublished !== undefined ? Boolean(data.isPublished) : true,
      isFeatured: data.isFeatured !== undefined ? Boolean(data.isFeatured) : false,
      displayOrder: Number(data.displayOrder) || 0,
      publishedAt,
      metaTitle: data.metaTitle || `${data.title} | RAWdeoDRIVE™ Journal`,
      metaDescription: data.metaDescription || data.excerpt || '',
      metaKeywords: data.metaKeywords || '',
      canonicalUrl: data.canonicalUrl || `https://rawdeodrive.com/blog/${slug}`,
      ogImage: data.ogImage || data.heroBanner || '/assets/images/s3x-hero.jpg',
    };

    let created: any = null;

    try {
      created = await prisma.blogPost.create({
        data: blogData,
      });
    } catch (err) {
      console.error('[BlogService.createBlog Error]:', err);
    }

    // Sync memory store
    const itemToStore: MockBlogPost = {
      id: created ? created.id : `blog_${Date.now()}`,
      ...blogData,
      publishedAt: publishedAt.toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    mockStore.blogs.unshift(itemToStore);
    dataCache.invalidate('blog');

    if (created) {
      return {
        ...created,
        images: Array.isArray(created.images) ? (created.images as string[]) : [],
        publishedAt: created.publishedAt.toISOString(),
        createdAt: created.createdAt.toISOString(),
        updatedAt: created.updatedAt.toISOString(),
      };
    }

    return itemToStore;
  }

  /**
   * Update an existing Blog Post in MySQL database
   */
  static async updateBlog(id: string, data: any) {
    dataCache.invalidate('blog');
    const publishedAt = data.publishedAt ? new Date(data.publishedAt) : undefined;

    const updatePayload: any = {};
    if (data.title !== undefined) updatePayload.title = data.title;
    if (data.slug !== undefined) {
      updatePayload.slug = data.slug.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    }
    if (data.excerpt !== undefined) updatePayload.excerpt = data.excerpt;
    if (data.content !== undefined) updatePayload.content = data.content;
    if (data.heroBanner !== undefined) updatePayload.heroBanner = data.heroBanner;
    if (data.images !== undefined) updatePayload.images = Array.isArray(data.images) ? data.images : [];
    if (data.category !== undefined) updatePayload.category = data.category;
    if (data.authorName !== undefined) updatePayload.authorName = data.authorName;
    if (data.authorAvatar !== undefined) updatePayload.authorAvatar = data.authorAvatar;
    if (data.readTimeMinutes !== undefined) updatePayload.readTimeMinutes = Number(data.readTimeMinutes);
    if (data.isPublished !== undefined) updatePayload.isPublished = Boolean(data.isPublished);
    if (data.isFeatured !== undefined) updatePayload.isFeatured = Boolean(data.isFeatured);
    if (data.displayOrder !== undefined) updatePayload.displayOrder = Number(data.displayOrder);
    if (publishedAt) updatePayload.publishedAt = publishedAt;
    if (data.metaTitle !== undefined) updatePayload.metaTitle = data.metaTitle;
    if (data.metaDescription !== undefined) updatePayload.metaDescription = data.metaDescription;
    if (data.metaKeywords !== undefined) updatePayload.metaKeywords = data.metaKeywords;
    if (data.canonicalUrl !== undefined) updatePayload.canonicalUrl = data.canonicalUrl;
    if (data.ogImage !== undefined) updatePayload.ogImage = data.ogImage;

    let updated: any = null;

    try {
      updated = await prisma.blogPost.update({
        where: { id },
        data: updatePayload,
      });
    } catch (err) {
      console.error(`[BlogService.updateBlog Error for id=${id}]:`, err);
    }

    // Sync memory store
    const idx = mockStore.blogs.findIndex((b) => b.id === id);
    if (idx !== -1) {
      mockStore.blogs[idx] = {
        ...mockStore.blogs[idx],
        ...updatePayload,
        publishedAt: publishedAt ? publishedAt.toISOString() : mockStore.blogs[idx].publishedAt,
        updatedAt: new Date().toISOString(),
      };
    }

    dataCache.invalidate('blog');

    if (updated) {
      return {
        ...updated,
        images: Array.isArray(updated.images) ? (updated.images as string[]) : [],
        publishedAt: updated.publishedAt.toISOString(),
        createdAt: updated.createdAt.toISOString(),
        updatedAt: updated.updatedAt.toISOString(),
      };
    }

    return mockStore.blogs[idx] || null;
  }

  /**
   * Delete a Blog Post from MySQL database
   */
  static async deleteBlog(id: string) {
    dataCache.invalidate('blog');
    try {
      await prisma.blogPost.delete({
        where: { id },
      });
    } catch (err) {
      console.error(`[BlogService.deleteBlog Error for id=${id}]:`, err);
    }

    mockStore.blogs = mockStore.blogs.filter((b) => b.id !== id);
    dataCache.invalidate('blog');
    return true;
  }
}

export default BlogService;
