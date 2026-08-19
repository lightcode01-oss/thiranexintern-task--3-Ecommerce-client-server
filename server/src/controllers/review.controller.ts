import { Response, NextFunction } from 'express';
import { prisma } from '../utils/prisma';
import { ApiError } from '../utils/errors';
import { AuthenticatedRequest } from '../middleware/auth';

export const createReview = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      throw new ApiError(401, 'Authentication required');
    }

    const { productId, rating, comment } = req.body;

    if (!productId || rating === undefined || !comment) {
      throw new ApiError(400, 'Product ID, rating, and comment are required');
    }

    const ratingNum = parseInt(rating, 10);
    if (ratingNum < 1 || ratingNum > 5) {
      throw new ApiError(400, 'Rating must be between 1 and 5');
    }

    const product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product) {
      throw new ApiError(404, 'Product not found');
    }

    // Upsert review (user can update their review)
    const review = await prisma.review.upsert({
      where: {
        userId_productId: {
          userId: req.user.userId,
          productId,
        },
      },
      update: {
        rating: ratingNum,
        comment: comment.trim(),
      },
      create: {
        userId: req.user.userId,
        productId,
        rating: ratingNum,
        comment: comment.trim(),
      },
      include: {
        user: { select: { id: true, name: true } },
      },
    });

    // Recalculate average rating & review count for product
    const stats = await prisma.review.aggregate({
      where: { productId },
      _avg: { rating: true },
      _count: { rating: true },
    });

    await prisma.product.update({
      where: { id: productId },
      data: {
        rating: Math.round((stats._avg.rating || 0) * 10) / 10,
        reviewCount: stats._count.rating || 0,
      },
    });

    res.status(201).json({
      success: true,
      review,
    });
  } catch (error) {
    next(error);
  }
};
