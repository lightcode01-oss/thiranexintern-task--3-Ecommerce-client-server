import { Response, NextFunction } from 'express';
import { prisma } from '../utils/prisma';
import { ApiError } from '../utils/errors';
import { AuthenticatedRequest } from '../middleware/auth';

export const getCart = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      throw new ApiError(401, 'Authentication required');
    }

    const items = await prisma.cartItem.findMany({
      where: { userId: req.user.userId },
      include: {
        product: {
          include: { category: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const formattedItems = items.map((item) => ({
      id: item.id,
      productId: item.productId,
      quantity: item.quantity,
      product: {
        ...item.product,
        images: JSON.parse(item.product.images || '[]'),
      },
    }));

    res.json({
      success: true,
      cart: formattedItems,
    });
  } catch (error) {
    next(error);
  }
};

export const addToCart = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      throw new ApiError(401, 'Authentication required');
    }

    const { productId, quantity = 1 } = req.body;

    if (!productId) {
      throw new ApiError(400, 'Product ID is required');
    }

    const product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product || !product.active) {
      throw new ApiError(404, 'Product not found or unavailable');
    }

    const requestedQty = Math.max(1, parseInt(quantity, 10));

    const existingCartItem = await prisma.cartItem.findUnique({
      where: {
        userId_productId: {
          userId: req.user.userId,
          productId,
        },
      },
    });

    const currentQty = existingCartItem ? existingCartItem.quantity : 0;
    const newQty = currentQty + requestedQty;

    if (newQty > product.stock) {
      throw new ApiError(400, `Cannot add more items. Available stock is ${product.stock}`);
    }

    let item;
    if (existingCartItem) {
      item = await prisma.cartItem.update({
        where: { id: existingCartItem.id },
        data: { quantity: newQty },
        include: { product: true },
      });
    } else {
      item = await prisma.cartItem.create({
        data: {
          userId: req.user.userId,
          productId,
          quantity: requestedQty,
        },
        include: { product: true },
      });
    }

    res.status(200).json({
      success: true,
      message: 'Item added to cart',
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

export const updateCartItem = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      throw new ApiError(401, 'Authentication required');
    }

    const { productId } = req.params;
    const { quantity } = req.body;

    if (quantity === undefined || parseInt(quantity, 10) < 1) {
      throw new ApiError(400, 'Quantity must be at least 1');
    }

    const targetQty = parseInt(quantity, 10);

    const product = await prisma.product.findUnique({ where: { id: productId } });
    if (!product) {
      throw new ApiError(404, 'Product not found');
    }

    if (targetQty > product.stock) {
      throw new ApiError(400, `Requested quantity exceeds available stock (${product.stock})`);
    }

    const item = await prisma.cartItem.update({
      where: {
        userId_productId: {
          userId: req.user.userId,
          productId,
        },
      },
      data: { quantity: targetQty },
      include: { product: true },
    });

    res.json({
      success: true,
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

export const removeCartItem = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      throw new ApiError(401, 'Authentication required');
    }

    const { productId } = req.params;

    await prisma.cartItem.deleteMany({
      where: {
        userId: req.user.userId,
        productId,
      },
    });

    res.json({
      success: true,
      message: 'Item removed from cart',
    });
  } catch (error) {
    next(error);
  }
};

export const clearCart = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      throw new ApiError(401, 'Authentication required');
    }

    await prisma.cartItem.deleteMany({
      where: { userId: req.user.userId },
    });

    res.json({
      success: true,
      message: 'Cart cleared',
    });
  } catch (error) {
    next(error);
  }
};
