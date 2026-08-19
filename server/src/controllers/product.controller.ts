import { Request, Response, NextFunction } from 'express';
import { prisma } from '../utils/prisma';
import { ApiError } from '../utils/errors';
import { AuthenticatedRequest } from '../middleware/auth';

export const getProducts = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const {
      search,
      category,
      minPrice,
      maxPrice,
      rating,
      inStock,
      featured,
      sort,
      page = '1',
      limit = '12',
    } = req.query;

    const pageNum = Math.max(1, parseInt(page as string, 10) || 1);
    const limitNum = Math.max(1, Math.min(50, parseInt(limit as string, 10) || 12));
    const skip = (pageNum - 1) * limitNum;

    const where: any = {
      active: true,
    };

    if (search) {
      const query = (search as string).trim();
      where.OR = [
        { name: { contains: query } },
        { description: { contains: query } },
        { shortDescription: { contains: query } },
        { sku: { contains: query } },
      ];
    }

    if (category) {
      const categoryRecord = await prisma.category.findFirst({
        where: {
          OR: [{ slug: category as string }, { id: category as string }],
        },
      });
      if (categoryRecord) {
        where.categoryId = categoryRecord.id;
      }
    }

    if (minPrice || maxPrice) {
      where.price = {};
      if (minPrice) where.price.gte = parseFloat(minPrice as string);
      if (maxPrice) where.price.lte = parseFloat(maxPrice as string);
    }

    if (rating) {
      where.rating = { gte: parseFloat(rating as string) };
    }

    if (inStock === 'true') {
      where.stock = { gt: 0 };
    }

    if (featured === 'true') {
      where.featured = true;
    }

    let orderBy: any = { createdAt: 'desc' };
    if (sort === 'price-asc') orderBy = { price: 'asc' };
    else if (sort === 'price-desc') orderBy = { price: 'desc' };
    else if (sort === 'rating') orderBy = { rating: 'desc' };
    else if (sort === 'newest') orderBy = { createdAt: 'desc' };

    const [total, products] = await Promise.all([
      prisma.product.count({ where }),
      prisma.product.findMany({
        where,
        orderBy,
        skip,
        take: limitNum,
        include: {
          category: {
            select: { id: true, name: true, slug: true },
          },
        },
      }),
    ]);

    const formattedProducts = products.map((p) => ({
      ...p,
      images: JSON.parse(p.images || '[]'),
    }));

    res.json({
      success: true,
      products: formattedProducts,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        pages: Math.ceil(total / limitNum),
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getProductBySlugOrId = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { identifier } = req.params;

    const product = await prisma.product.findFirst({
      where: {
        OR: [{ slug: identifier }, { id: identifier }],
      },
      include: {
        category: true,
        reviews: {
          include: {
            user: {
              select: { id: true, name: true },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!product) {
      throw new ApiError(404, 'Product not found');
    }

    // Get related products from same category
    const relatedProducts = await prisma.product.findMany({
      where: {
        categoryId: product.categoryId,
        id: { not: product.id },
        active: true,
      },
      take: 4,
      include: { category: { select: { id: true, name: true, slug: true } } },
    });

    res.json({
      success: true,
      product: {
        ...product,
        images: JSON.parse(product.images || '[]'),
      },
      relatedProducts: relatedProducts.map((p) => ({
        ...p,
        images: JSON.parse(p.images || '[]'),
      })),
    });
  } catch (error) {
    next(error);
  }
};

export const createProduct = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const {
      name,
      slug,
      description,
      shortDescription,
      price,
      discountPrice,
      sku,
      stock,
      images,
      categoryId,
      featured = false,
      active = true,
    } = req.body;

    if (!name || !description || !shortDescription || price === undefined || !sku || stock === undefined || !categoryId) {
      throw new ApiError(400, 'Missing required product fields');
    }

    const generatedSlug = slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');

    const existingSlug = await prisma.product.findUnique({ where: { slug: generatedSlug } });
    if (existingSlug) {
      throw new ApiError(400, 'A product with this slug already exists');
    }

    const existingSku = await prisma.product.findUnique({ where: { sku } });
    if (existingSku) {
      throw new ApiError(400, 'A product with this SKU already exists');
    }

    const product = await prisma.product.create({
      data: {
        name,
        slug: generatedSlug,
        description,
        shortDescription,
        price: parseFloat(price),
        discountPrice: discountPrice ? parseFloat(discountPrice) : null,
        sku,
        stock: parseInt(stock, 10),
        images: JSON.stringify(Array.isArray(images) ? images : [images]),
        categoryId,
        featured: Boolean(featured),
        active: Boolean(active),
      },
      include: { category: true },
    });

    res.status(201).json({
      success: true,
      product: {
        ...product,
        images: JSON.parse(product.images),
      },
    });
  } catch (error) {
    next(error);
  }
};

export const updateProduct = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const {
      name,
      slug,
      description,
      shortDescription,
      price,
      discountPrice,
      sku,
      stock,
      images,
      categoryId,
      featured,
      active,
    } = req.body;

    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) {
      throw new ApiError(404, 'Product not found');
    }

    const updateData: any = {};
    if (name) updateData.name = name;
    if (slug) updateData.slug = slug;
    if (description) updateData.description = description;
    if (shortDescription) updateData.shortDescription = shortDescription;
    if (price !== undefined) updateData.price = parseFloat(price);
    if (discountPrice !== undefined) updateData.discountPrice = discountPrice ? parseFloat(discountPrice) : null;
    if (sku) updateData.sku = sku;
    if (stock !== undefined) updateData.stock = parseInt(stock, 10);
    if (images !== undefined) updateData.images = JSON.stringify(Array.isArray(images) ? images : [images]);
    if (categoryId) updateData.categoryId = categoryId;
    if (featured !== undefined) updateData.featured = Boolean(featured);
    if (active !== undefined) updateData.active = Boolean(active);

    const updated = await prisma.product.update({
      where: { id },
      data: updateData,
      include: { category: true },
    });

    res.json({
      success: true,
      product: {
        ...updated,
        images: JSON.parse(updated.images),
      },
    });
  } catch (error) {
    next(error);
  }
};

export const deleteProduct = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;

    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) {
      throw new ApiError(404, 'Product not found');
    }

    await prisma.product.delete({ where: { id } });

    res.json({
      success: true,
      message: 'Product deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};
