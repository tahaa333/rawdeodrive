import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db/prisma';
import mockStore from '@/lib/db/mockStore';
import AuditService from '@/lib/services/AuditService';
import AuthService from '@/lib/services/AuthService';
import { revalidatePath } from 'next/cache';
import dataCache from '@/lib/cache/dataCache';

export const dynamic = 'force-dynamic';

// Helper to resolve product image fallback
function resolveProductImage(p: any): string {
  if (p.images && p.images.length > 0 && p.images[0].url) {
    return p.images[0].url;
  }
  const slug = (p.slug || '').toLowerCase();
  if (slug.includes('beard')) return '/assets/products/beardfully.png';
  if (slug.includes('face') || slug.includes('radiance')) return '/assets/products/facefully.png';
  if (slug.includes('primus')) return '/assets/products/primus.png';
  if (slug.includes('s3x')) return '/assets/images/s3x-cophee.png';
  return `/assets/products/${slug}.png`;
}

// GET all products for Admin / Storefront
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const publishedOnly = searchParams.get('publishedOnly') === 'true' || searchParams.get('storefront') === 'true';

    const whereClause: any = {};
    if (publishedOnly) {
      whereClause.isPublished = true;
    }

    const products = await prisma.product.findMany({
      where: whereClause,
      include: {
        category: true,
        images: { orderBy: { displayOrder: 'asc' } },
        labReports: { orderBy: { createdAt: 'desc' } },
      },
      orderBy: { displayOrder: 'asc' },
    });

    return NextResponse.json({
      success: true,
      products: products.map((p) => {
        const primaryImage = resolveProductImage(p);
        const img1 = p.images?.[0]?.url || primaryImage;
        const img2 = p.images?.[1]?.url || '';
        const img3 = p.images?.[2]?.url || '';
        const lab = p.labReports?.[0] || null;

        // Auto calculate discount percent if not strictly saved
        const pNum = Number(p.price);
        const sNum = p.salePrice ? Number(p.salePrice) : null;
        let calculatedDiscount = p.discountPercent;
        if (pNum > 0 && sNum && sNum < pNum) {
          calculatedDiscount = Math.round(((pNum - sNum) / pNum) * 100);
        }

        const imageList = (p.images && p.images.length > 0)
          ? p.images.map((img) => ({ id: img.id, url: img.url, altText: img.altText || p.name, isThumbnail: img.isThumbnail, displayOrder: img.displayOrder }))
          : [{ id: `img_${p.id}_1`, url: primaryImage, altText: p.name, isThumbnail: true, displayOrder: 1 }];

        return {
          id: p.id,
          name: p.name,
          slug: p.slug,
          sku: p.sku,
          shortDescription: p.shortDescription || '',
          description: p.description || '',
          ingredients: p.ingredients || '',
          benefits: p.benefits || '',
          usageInstructions: p.usageInstructions || '',
          warnings: p.warnings || '',
          disclaimers: p.disclaimers || '',
          price: pNum,
          salePrice: sNum,
          discountPercent: calculatedDiscount,
          stockQuantity: p.stockQuantity,
          lowStockThreshold: p.lowStockThreshold,
          isPublished: p.isPublished,
          isFeatured: p.isFeatured,
          displayOrder: p.displayOrder,
          categoryName: p.category?.name || 'Luxury Formulation',
          categoryId: p.categoryId,
          imageUrl: img1,
          image2Url: img2,
          image3Url: img3,
          images: imageList,
          labReportTitle: lab?.title || `${p.name} - Official Certificate of Analysis (COA)`,
          batchNumber: lab?.batchNumber || `RDD-${p.slug.toUpperCase().slice(0, 4)}-LOT1`,
          labSummary: lab?.summary || 'Third-party independent laboratory assayed for heavy metals, microbiological purity, and botanical active constituents.',
          labPdfUrl: lab?.filePath || '/lab-reports',
          labReports: p.labReports || [],
          seoTitle: p.seoTitle || `${p.name} | RAWdeoDRIVE™ Luxury Formulation`,
          seoDescription: p.seoDescription || p.shortDescription || '',
          metaKeywords: p.metaKeywords || '',
          canonicalUrl: `https://rawdeodrive.com/products/${p.slug}`,
        };
      }),
    });
  } catch (error: any) {
    console.error('[Admin Products GET Error]:', error);
    const { searchParams } = new URL(req.url);
    const publishedOnly = searchParams.get('publishedOnly') === 'true' || searchParams.get('storefront') === 'true';
    let prods = mockStore.products;
    if (publishedOnly) {
      prods = prods.filter((p) => p.isPublished !== false);
    }
    return NextResponse.json({
      success: true,
      products: prods,
    });
  }
}

// POST create product
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      name,
      slug,
      sku,
      categoryId,
      shortDescription,
      description,
      ingredients,
      benefits,
      usageInstructions,
      warnings,
      disclaimers,
      price,
      salePrice,
      stockQuantity,
      lowStockThreshold,
      isPublished,
      isFeatured,
      imageUrl,
      image2Url,
      image3Url,
      labReportTitle,
      batchNumber,
      labSummary,
      labPdfUrl,
      seoTitle,
      seoDescription,
      metaKeywords,
    } = body;

    if (!name || !slug || !sku || price === undefined) {
      return NextResponse.json({ error: 'Name, slug, SKU, and price are required' }, { status: 400 });
    }

    const regPrice = parseFloat(price);
    const sPrice = salePrice ? parseFloat(salePrice) : null;
    let discPercent: number | null = null;
    if (regPrice > 0 && sPrice && sPrice < regPrice) {
      discPercent = Math.round(((regPrice - sPrice) / regPrice) * 100);
    }

    const effectiveImg1 = imageUrl?.trim() || resolveProductImage({ slug });
    const effectiveImg2 = image2Url?.trim() || null;
    const effectiveImg3 = image3Url?.trim() || null;

    const imagesToCreate: any[] = [
      { url: effectiveImg1, altText: name, isThumbnail: true, displayOrder: 1 },
    ];
    if (effectiveImg2) {
      imagesToCreate.push({ url: effectiveImg2, altText: `${name} Detail`, isThumbnail: false, displayOrder: 2 });
    }
    if (effectiveImg3) {
      imagesToCreate.push({ url: effectiveImg3, altText: `${name} Aesthetic`, isThumbnail: false, displayOrder: 3 });
    }

    const created = await prisma.product.create({
      data: {
        name,
        slug,
        sku,
        categoryId: categoryId || undefined,
        shortDescription: shortDescription || '',
        description: description || '',
        ingredients: ingredients || '',
        benefits: benefits || '',
        usageInstructions: usageInstructions || '',
        warnings: warnings || '',
        disclaimers: disclaimers || '',
        price: regPrice,
        salePrice: sPrice,
        discountPercent: discPercent,
        stockQuantity: stockQuantity !== undefined ? parseInt(stockQuantity, 10) : 0,
        lowStockThreshold: lowStockThreshold !== undefined ? parseInt(lowStockThreshold, 10) : 10,
        isPublished: isPublished !== undefined ? isPublished : true,
        isFeatured: isFeatured !== undefined ? isFeatured : false,
        seoTitle: seoTitle || `${name} | RAWdeoDRIVE™ Luxury Formulation`,
        seoDescription: seoDescription || shortDescription || '',
        metaKeywords: metaKeywords || '',
        images: {
          create: imagesToCreate,
        },
      },
      include: { category: true, images: true },
    });

    // Create linked Lab Report if info provided
    if (labReportTitle || labPdfUrl || batchNumber || labSummary) {
      await prisma.labReport.create({
        data: {
          productId: created.id,
          title: labReportTitle || `${name} Official Certificate of Analysis (COA)`,
          batchNumber: batchNumber || 'RDD-LOT-01',
          summary: labSummary || 'Third-party tested for purity and botanical potency.',
          filePath: labPdfUrl || '/lab-reports',
          isPublic: true,
        },
      });
    }

    dataCache.invalidate('product');
    dataCache.invalidate('published_shop');
    dataCache.invalidate('home_featured');

    try {
      revalidatePath('/');
      revalidatePath('/shop');
      revalidatePath(`/products/${slug}`);
      revalidatePath('/admin/products');
    } catch {}

    const session = await AuthService.getAdminSession();
    await AuditService.log({
      adminUserId: session?.adminId || undefined,
      action: 'PRODUCT_CREATED',
      entityType: 'PRODUCT',
      entityId: created.id,
      details: { name: created.name, slug: created.slug, sku: created.sku },
    });

    return NextResponse.json({ success: true, product: created });
  } catch (error: any) {
    console.error('[Admin Products POST Error]:', error);
    return NextResponse.json({ error: error.message || 'Failed to create product' }, { status: 500 });
  }
}

// PUT update product
export async function PUT(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      id,
      imageUrl,
      image2Url,
      image3Url,
      labReportTitle,
      batchNumber,
      labSummary,
      labPdfUrl,
      ...data
    } = body;

    if (!id) {
      return NextResponse.json({ error: 'Product ID is required' }, { status: 400 });
    }

    const updateData: any = {};
    if (data.name !== undefined) updateData.name = data.name;
    if (data.slug !== undefined) updateData.slug = data.slug;
    if (data.sku !== undefined) updateData.sku = data.sku;
    if (data.categoryId !== undefined) updateData.categoryId = data.categoryId || null;
    if (data.shortDescription !== undefined) updateData.shortDescription = data.shortDescription;
    if (data.description !== undefined) updateData.description = data.description;
    if (data.ingredients !== undefined) updateData.ingredients = data.ingredients;
    if (data.benefits !== undefined) updateData.benefits = data.benefits;
    if (data.usageInstructions !== undefined) updateData.usageInstructions = data.usageInstructions;
    if (data.warnings !== undefined) updateData.warnings = data.warnings;
    if (data.disclaimers !== undefined) updateData.disclaimers = data.disclaimers;
    if (data.seoTitle !== undefined) updateData.seoTitle = data.seoTitle;
    if (data.seoDescription !== undefined) updateData.seoDescription = data.seoDescription;
    if (data.metaKeywords !== undefined) updateData.metaKeywords = data.metaKeywords;

    // Pricing & auto-calc discount
    let finalPrice = data.price !== undefined ? parseFloat(data.price) : undefined;
    let finalSalePrice = data.salePrice !== undefined ? (data.salePrice ? parseFloat(data.salePrice) : null) : undefined;

    if (finalPrice !== undefined) updateData.price = finalPrice;
    if (finalSalePrice !== undefined) updateData.salePrice = finalSalePrice;

    // Determine current/new price for discount calculation
    const existing = await prisma.product.findUnique({ where: { id } });
    const effPrice = finalPrice !== undefined ? finalPrice : (existing ? Number(existing.price) : 0);
    const effSale = finalSalePrice !== undefined ? finalSalePrice : (existing?.salePrice ? Number(existing.salePrice) : null);

    if (effPrice > 0 && effSale && effSale < effPrice) {
      updateData.discountPercent = Math.round(((effPrice - effSale) / effPrice) * 100);
    } else {
      updateData.discountPercent = null;
    }

    if (data.stockQuantity !== undefined) updateData.stockQuantity = parseInt(data.stockQuantity, 10);
    if (data.lowStockThreshold !== undefined) updateData.lowStockThreshold = parseInt(data.lowStockThreshold, 10);
    if (data.isPublished !== undefined) updateData.isPublished = data.isPublished;
    if (data.isFeatured !== undefined) updateData.isFeatured = data.isFeatured;

    // Handle 3 Image URLs (Main + Extra 2)
    if (imageUrl !== undefined || image2Url !== undefined || image3Url !== undefined) {
      const cleanImg1 = (imageUrl || '').trim() || resolveProductImage({ slug: data.slug || existing?.slug });
      const cleanImg2 = (image2Url || '').trim();
      const cleanImg3 = (image3Url || '').trim();

      await prisma.productImage.deleteMany({ where: { productId: id } });

      const newImages: any[] = [
        { productId: id, url: cleanImg1, altText: data.name || existing?.name || 'Product Main', isThumbnail: true, displayOrder: 1 },
      ];
      if (cleanImg2) {
        newImages.push({ productId: id, url: cleanImg2, altText: `${data.name || existing?.name} Detail`, isThumbnail: false, displayOrder: 2 });
      }
      if (cleanImg3) {
        newImages.push({ productId: id, url: cleanImg3, altText: `${data.name || existing?.name} Extra`, isThumbnail: false, displayOrder: 3 });
      }

      await prisma.productImage.createMany({ data: newImages });
    }

    // Handle Lab Tests & COA report
    if (labReportTitle !== undefined || batchNumber !== undefined || labSummary !== undefined || labPdfUrl !== undefined) {
      const existingLab = await prisma.labReport.findFirst({ where: { productId: id } });
      if (existingLab) {
        await prisma.labReport.update({
          where: { id: existingLab.id },
          data: {
            title: labReportTitle || existingLab.title,
            batchNumber: batchNumber !== undefined ? batchNumber : existingLab.batchNumber,
            summary: labSummary !== undefined ? labSummary : existingLab.summary,
            filePath: labPdfUrl || existingLab.filePath,
          },
        });
      } else if (labReportTitle || labPdfUrl || batchNumber || labSummary) {
        await prisma.labReport.create({
          data: {
            productId: id,
            title: labReportTitle || `${data.name || existing?.name} Certificate of Analysis (COA)`,
            batchNumber: batchNumber || 'RDD-LOT-01',
            summary: labSummary || 'Third-party tested for purity and potency.',
            filePath: labPdfUrl || '/lab-reports',
            isPublic: true,
          },
        });
      }
    }

    const updated = await prisma.product.update({
      where: { id },
      data: updateData,
      include: {
        category: true,
        images: { orderBy: { displayOrder: 'asc' } },
        labReports: true,
      },
    });

    // Sync with in-memory mockStore
    if (mockStore.products && Array.isArray(mockStore.products)) {
      const idx = mockStore.products.findIndex((p) => p.id === id || p.slug === updated.slug);
      if (idx !== -1) {
        mockStore.products[idx] = {
          ...mockStore.products[idx],
          name: updated.name,
          slug: updated.slug,
          sku: updated.sku,
          price: Number(updated.price),
          salePrice: updated.salePrice ? Number(updated.salePrice) : undefined,
          discountPercent: updated.discountPercent || undefined,
          stockQuantity: updated.stockQuantity,
          lowStockThreshold: updated.lowStockThreshold,
          isPublished: updated.isPublished,
          isFeatured: updated.isFeatured,
          displayOrder: updated.displayOrder,
          seoTitle: updated.seoTitle || '',
          seoDescription: updated.seoDescription || '',
          metaKeywords: updated.metaKeywords || '',
        };
      }
    }

    dataCache.invalidate('product');
    dataCache.invalidate('published_shop');
    dataCache.invalidate('home_featured');

    try {
      revalidatePath('/');
      revalidatePath('/shop');
      revalidatePath(`/products/${updated.slug}`);
      revalidatePath('/admin/products');
    } catch {}

    const session = await AuthService.getAdminSession();
    await AuditService.log({
      adminUserId: session?.adminId || undefined,
      action: 'PRODUCT_UPDATED',
      entityType: 'PRODUCT',
      entityId: id,
      details: {
        name: updated.name,
        price: Number(updated.price),
        salePrice: updated.salePrice ? Number(updated.salePrice) : null,
        stock: updated.stockQuantity,
      },
    });

    return NextResponse.json({
      success: true,
      product: updated,
      message: `Formulation "${updated.name}" successfully updated in MySQL.`,
    });
  } catch (error: any) {
    console.error('[Admin Products PUT Error]:', error);
    return NextResponse.json({ error: error.message || 'Failed to update product' }, { status: 500 });
  }
}

// DELETE product
export async function DELETE(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Product ID is required' }, { status: 400 });
    }

    const deleted = await prisma.product.delete({
      where: { id },
    });

    dataCache.invalidate('product');
    dataCache.invalidate('published_shop');
    dataCache.invalidate('home_featured');

    try {
      revalidatePath('/');
      revalidatePath('/shop');
      revalidatePath('/admin/products');
    } catch {}

    const session = await AuthService.getAdminSession();
    await AuditService.log({
      adminUserId: session?.adminId || undefined,
      action: 'PRODUCT_DELETED',
      entityType: 'PRODUCT',
      entityId: id,
      details: { name: deleted.name, slug: deleted.slug },
    });

    return NextResponse.json({ success: true, message: `Product "${deleted.name}" deleted.` });
  } catch (error: any) {
    console.error('[Admin Products DELETE Error]:', error);
    return NextResponse.json({ error: error.message || 'Failed to delete product' }, { status: 500 });
  }
}

