import { Response, NextFunction } from 'express';
import { prisma } from '../utils/prisma';
import { ApiError } from '../utils/errors';
import { AuthenticatedRequest } from '../middleware/auth';

export const getWishlist = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      throw new ApiError(401, 'Authentication required');
    }

    const items = await prisma.wishlistItem.findMany({
      where: { userId: req.user.userId },
      include: {
        product: {
          include: { category: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const formattedWishlist = items.map((item) => ({
      id: item.id,
      productId: item.productId,
      createdAt: item.createdAt,
      product: {
        ...item.product,
        images: JSON.parse(item.product.images || '[]'),
      },
    }));

    res.json({
      success: true,
      wishlist: formattedWishlist,
    });
  } catch (error) {
    next(error);
  }
};

export const addToWishlist = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      throw new ApiError(401, 'Authentication required');
    }

    const { productId } = req.params;

    const product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product) {
      throw new ApiError(404, 'Product not found');
    }

    const existing = await prisma.wishlistItem.findUnique({
      where: {
        userId_productId: {
          userId: req.user.userId,
          productId,
        },
      },
    });

    if (existing) {
      return res.json({
        success: true,
        message: 'Product already in wishlist',
      });
    }

    const item = await prisma.wishlistItem.create({
      data: {
        userId: req.user.userId,
        productId,
      },
      include: { product: true },
    });

    res.status(201).json({
      success: true,
      message: 'Added to wishlist',
      item: {
        ...item,
        product: {
          ...item.product,
          images: JSON.parse(item.product.images || '[]'),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

export const removeFromWishlist = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      throw new ApiError(401, 'Authentication required');
    }

    const { productId } = req.params;

    await prisma.wishlistItem.deleteMany({
      where: {
        userId: req.user.userId,
        productId,
      },
    });

    res.json({
      success: true,
      message: 'Removed from wishlist',
    });
  } catch (error) {
    next(error);
  }
};
