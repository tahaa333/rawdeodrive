import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/db/prisma';

export const dynamic = 'force-dynamic';

// Helper to resolve product image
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

// GET all products for Admin
export async function GET(req: NextRequest) {
  try {
    const products = await prisma.product.findMany({
      include: {
        category: true,
        images: { orderBy: { displayOrder: 'asc' } },
      },
      orderBy: { displayOrder: 'asc' },
    });

    return NextResponse.json({
      success: true,
      products: products.map((p) => {
        const resolvedImage = resolveProductImage(p);
        return {
          id: p.id,
          name: p.name,
          slug: p.slug,
          sku: p.sku,
          shortDescription: p.shortDescription,
          description: p.description,
          ingredients: p.ingredients,
          benefits: p.benefits,
          usageInstructions: p.usageInstructions,
          warnings: p.warnings,
          disclaimers: p.disclaimers,
          price: Number(p.price),
          salePrice: p.salePrice ? Number(p.salePrice) : null,
          discountPercent: p.discountPercent,
          stockQuantity: p.stockQuantity,
          lowStockThreshold: p.lowStockThreshold,
          isPublished: p.isPublished,
          isFeatured: p.isFeatured,
          displayOrder: p.displayOrder,
          categoryName: p.category?.name || 'Luxury Formulation',
          categoryId: p.categoryId,
          imageUrl: resolvedImage,
          images: p.images && p.images.length > 0 ? p.images : [{ id: `img_${p.id}`, url: resolvedImage, altText: p.name, isThumbnail: true }],
        };
      }),
    });
  } catch (error: any) {
    console.error('[Admin Products GET Error]:', error);
    return NextResponse.json({ error: error.message || 'Failed to fetch products' }, { status: 500 });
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
      images,
    } = body;

    if (!name || !slug || !sku || price === undefined) {
      return NextResponse.json({ error: 'Name, slug, SKU, and price are required' }, { status: 400 });
    }

    const effectiveImageUrl = imageUrl || (images && images[0]?.url) || resolveProductImage({ slug });

    const created = await prisma.product.create({
      data: {
        name,
        slug,
        sku,
        categoryId: categoryId || undefined,
        shortDescription: shortDescription || '',
        description: description || '',
        ingredients,
        benefits,
        usageInstructions,
        warnings,
        disclaimers,
        price: parseFloat(price),
        salePrice: salePrice ? parseFloat(salePrice) : null,
        stockQuantity: stockQuantity !== undefined ? parseInt(stockQuantity, 10) : 0,
        lowStockThreshold: lowStockThreshold !== undefined ? parseInt(lowStockThreshold, 10) : 10,
        isPublished: isPublished !== undefined ? isPublished : true,
        isFeatured: isFeatured !== undefined ? isFeatured : false,
        images: {
          create: [
            {
              url: effectiveImageUrl,
              altText: name,
              isThumbnail: true,
              displayOrder: 1,
            },
          ],
        },
      },
      include: { category: true, images: true },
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
    const { id, imageUrl, ...data } = body;

    if (!id) {
      return NextResponse.json({ error: 'Product ID is required' }, { status: 400 });
    }

    const updateData: any = {};
    if (data.name !== undefined) updateData.name = data.name;
    if (data.slug !== undefined) updateData.slug = data.slug;
    if (data.sku !== undefined) updateData.sku = data.sku;
    if (data.shortDescription !== undefined) updateData.shortDescription = data.shortDescription;
    if (data.description !== undefined) updateData.description = data.description;
    if (data.ingredients !== undefined) updateData.ingredients = data.ingredients;
    if (data.benefits !== undefined) updateData.benefits = data.benefits;
    if (data.usageInstructions !== undefined) updateData.usageInstructions = data.usageInstructions;
    if (data.warnings !== undefined) updateData.warnings = data.warnings;
    if (data.disclaimers !== undefined) updateData.disclaimers = data.disclaimers;
    if (data.price !== undefined) updateData.price = parseFloat(data.price);
    if (data.salePrice !== undefined) updateData.salePrice = data.salePrice ? parseFloat(data.salePrice) : null;
    if (data.discountPercent !== undefined) updateData.discountPercent = data.discountPercent ? parseInt(data.discountPercent, 10) : null;
    if (data.stockQuantity !== undefined) updateData.stockQuantity = parseInt(data.stockQuantity, 10);
    if (data.lowStockThreshold !== undefined) updateData.lowStockThreshold = parseInt(data.lowStockThreshold, 10);
    if (data.isPublished !== undefined) updateData.isPublished = data.isPublished;
    if (data.isFeatured !== undefined) updateData.isFeatured = data.isFeatured;

    // Handle custom image URL update
    if (imageUrl) {
      await prisma.productImage.deleteMany({ where: { productId: id } });
      await prisma.productImage.create({
        data: {
          productId: id,
          url: imageUrl.trim(),
          altText: data.name || 'Product Image',
          isThumbnail: true,
          displayOrder: 1,
        },
      });
    }

    const updated = await prisma.product.update({
      where: { id },
      data: updateData,
      include: { category: true, images: true },
    });

    return NextResponse.json({ success: true, product: updated });
  } catch (error: any) {
    console.error('[Admin Products PUT Error]:', error);
    return NextResponse.json({ error: error.message || 'Failed to update product' }, { status: 500 });
  }
}
