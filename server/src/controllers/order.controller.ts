import { Response, NextFunction } from 'express';
import { prisma } from '../utils/prisma';
import { ApiError } from '../utils/errors';
import { AuthenticatedRequest } from '../middleware/auth';

export const createOrder = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      throw new ApiError(401, 'Authentication required');
    }

    const { items, shippingAddress, paymentMethod = 'COD' } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      throw new ApiError(400, 'Order must contain at least one item');
    }

    if (!shippingAddress || !shippingAddress.fullName || !shippingAddress.address || !shippingAddress.city || !shippingAddress.postalCode || !shippingAddress.country) {
      throw new ApiError(400, 'Complete shipping address is required');
    }

    // Server-side recalculation & stock validation
    const productIds = items.map((i: any) => i.productId);
    const dbProducts = await prisma.product.findMany({
      where: { id: { in: productIds } },
    });

    const productMap = new Map(dbProducts.map((p) => [p.id, p]));

    let calculatedSubtotal = 0;
    const orderItemData: Array<{
      productId: string;
      productName: string;
      productPrice: number;
      quantity: number;
      subtotal: number;
    }> = [];

    for (const item of items) {
      const product = productMap.get(item.productId);
      if (!product || !product.active) {
        throw new ApiError(400, `Product not found or unavailable: ${item.productId}`);
      }

      if (item.quantity > product.stock) {
        throw new ApiError(400, `Insufficient stock for product "${product.name}". Available: ${product.stock}, requested: ${item.quantity}`);
      }

      // Use actual active product price (discount price if available)
      const effectivePrice = product.discountPrice ?? product.price;
      const lineSubtotal = effectivePrice * item.quantity;
      calculatedSubtotal += lineSubtotal;

      orderItemData.push({
        productId: product.id,
        productName: product.name,
        productPrice: effectivePrice,
        quantity: item.quantity,
        subtotal: lineSubtotal,
      });
    }

    const shipping = calculatedSubtotal > 150 ? 0 : 15; // Free shipping over $150
    const tax = Math.round(calculatedSubtotal * 0.08 * 100) / 100; // 8% Tax
    const calculatedTotal = calculatedSubtotal + shipping + tax;

    const orderNumber = `NEX-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;

    // Execute atomic transaction for order creation & stock reduction
    const newOrder = await prisma.$transaction(async (tx) => {
      // 1. Create order
      const order = await tx.order.create({
        data: {
          orderNumber,
          userId: req.user!.userId,
          status: 'CONFIRMED',
          paymentStatus: paymentMethod === 'CARD' ? 'PAID' : 'PENDING',
          paymentMethod,
          subtotal: calculatedSubtotal,
          shipping,
          tax,
          total: calculatedTotal,
          shippingAddress: JSON.stringify(shippingAddress),
          orderItems: {
            create: orderItemData,
          },
        },
        include: {
          orderItems: true,
        },
      });

      // 2. Reduce product stock
      for (const item of orderItemData) {
        await tx.product.update({
          where: { id: item.productId },
          data: {
            stock: { decrement: item.quantity },
          },
        });
      }

      // 3. Clear user cart
      await tx.cartItem.deleteMany({
        where: { userId: req.user!.userId },
      });

      return order;
    });

    res.status(201).json({
      success: true,
      message: 'Order created successfully',
      order: {
        ...newOrder,
        shippingAddress: JSON.parse(newOrder.shippingAddress),
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getOrders = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      throw new ApiError(401, 'Authentication required');
    }

    const where: any = {};
    // If not admin, restrict to own user orders
    if (req.user.role !== 'ADMIN') {
      where.userId = req.user.userId;
    }

    const orders = await prisma.order.findMany({
      where,
      include: {
        user: {
          select: { id: true, name: true, email: true },
        },
        orderItems: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    const formattedOrders = orders.map((order) => ({
      ...order,
      shippingAddress: JSON.parse(order.shippingAddress),
    }));

    res.json({
      success: true,
      orders: formattedOrders,
    });
  } catch (error) {
    next(error);
  }
};

export const getOrderById = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) {
      throw new ApiError(401, 'Authentication required');
    }

    const { id } = req.params;

    const order = await prisma.order.findFirst({
      where: {
        OR: [{ id }, { orderNumber: id }],
      },
      include: {
        user: {
          select: { id: true, name: true, email: true },
        },
        orderItems: {
          include: {
            product: true,
          },
        },
      },
    });

    if (!order) {
      throw new ApiError(404, 'Order not found');
    }

    // Ownership security check
    if (req.user.role !== 'ADMIN' && order.userId !== req.user.userId) {
      throw new ApiError(403, 'Forbidden: You do not have permission to view this order');
    }

    const formattedOrder = {
      ...order,
      shippingAddress: JSON.parse(order.shippingAddress),
      orderItems: order.orderItems.map((item) => ({
        ...item,
        product: item.product
          ? {
              ...item.product,
              images: JSON.parse(item.product.images || '[]'),
            }
          : null,
      })),
    };

    res.json({
      success: true,
      order: formattedOrder,
    });
  } catch (error) {
    next(error);
  }
};

export const updateOrderStatus = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { status, paymentStatus } = req.body;

    const existing = await prisma.order.findUnique({ where: { id } });
    if (!existing) {
      throw new ApiError(404, 'Order not found');
    }

    const updateData: any = {};
    if (status) updateData.status = status;
    if (paymentStatus) updateData.paymentStatus = paymentStatus;

    const updatedOrder = await prisma.order.update({
      where: { id },
      data: updateData,
      include: {
        orderItems: true,
      },
    });

    res.json({
      success: true,
      order: {
        ...updatedOrder,
        shippingAddress: JSON.parse(updatedOrder.shippingAddress),
      },
    });
  } catch (error) {
    next(error);
  }
};
