import { Request, Response, NextFunction } from 'express';
import { prisma } from '../utils/prisma';
import { ApiError } from '../utils/errors';
import { AuthenticatedRequest } from '../middleware/auth';

export const getCategories = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const categories = await prisma.category.findMany({
      include: {
        _count: {
          select: { products: true },
        },
      },
      orderBy: { name: 'asc' },
    });

    res.json({
      success: true,
      categories,
    });
  } catch (error) {
    next(error);
  }
};

export const getCategoryBySlug = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { slug } = req.params;

    const category = await prisma.category.findUnique({
      where: { slug },
      include: {
        products: {
          where: { active: true },
          include: { category: true },
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!category) {
      throw new ApiError(404, 'Category not found');
    }

    const formattedCategory = {
      ...category,
      products: category.products.map((p) => ({
        ...p,
        images: JSON.parse(p.images || '[]'),
      })),
    };

    res.json({
      success: true,
      category: formattedCategory,
    });
  } catch (error) {
    next(error);
  }
};

export const createCategory = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { name, slug, description, image } = req.body;

    if (!name) {
      throw new ApiError(400, 'Category name is required');
    }

    const generatedSlug = slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');

    const existingSlug = await prisma.category.findUnique({ where: { slug: generatedSlug } });
    if (existingSlug) {
      throw new ApiError(400, 'A category with this slug already exists');
    }

    const category = await prisma.category.create({
      data: {
        name,
        slug: generatedSlug,
        description,
        image,
      },
    });

    res.status(201).json({
      success: true,
      category,
    });
  } catch (error) {
    next(error);
  }
};

export const updateCategory = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { name, slug, description, image } = req.body;

    const existing = await prisma.category.findUnique({ where: { id } });
    if (!existing) {
      throw new ApiError(404, 'Category not found');
    }

    const updateData: any = {};
    if (name) updateData.name = name;
    if (slug) updateData.slug = slug;
    if (description !== undefined) updateData.description = description;
    if (image !== undefined) updateData.image = image;

    const updated = await prisma.category.update({
      where: { id },
      data: updateData,
    });

    res.json({
      success: true,
      category: updated,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteCategory = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;

    const existing = await prisma.category.findUnique({ where: { id } });
    if (!existing) {
      throw new ApiError(404, 'Category not found');
    }

    await prisma.category.delete({ where: { id } });

    res.json({
      success: true,
      message: 'Category deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};
