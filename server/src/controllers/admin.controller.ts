import { Request, Response, NextFunction } from 'express';
import { prisma } from '../utils/prisma';

export const getAnalytics = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const [
      totalOrders,
      pendingOrders,
      totalProducts,
      totalUsers,
      revenueResult,
      lowStockProducts,
      categories,
      recentOrders,
    ] = await Promise.all([
      prisma.order.count(),
      prisma.order.count({ where: { status: 'PENDING' } }),
      prisma.product.count({ where: { active: true } }),
      prisma.user.count({ where: { role: 'USER' } }),
      prisma.order.aggregate({
        _sum: { total: true },
        where: { paymentStatus: { in: ['PAID', 'PENDING'] } },
      }),
      prisma.product.findMany({
        where: { stock: { lte: 5 }, active: true },
        select: { id: true, name: true, stock: true, price: true, sku: true },
        take: 10,
      }),
      prisma.category.findMany({
        include: {
          _count: { select: { products: true } },
        },
      }),
      prisma.order.findMany({
        take: 6,
        orderBy: { createdAt: 'desc' },
        include: {
          user: { select: { name: true, email: true } },
        },
      }),
    ]);

    const totalRevenue = revenueResult._sum.total || 0;

    // Monthly revenue aggregation mock / data computation
    const monthlySales = [
      { month: 'Jan', revenue: Math.round(totalRevenue * 0.08), orders: 12 },
      { month: 'Feb', revenue: Math.round(totalRevenue * 0.12), orders: 18 },
      { month: 'Mar', revenue: Math.round(totalRevenue * 0.15), orders: 24 },
      { month: 'Apr', revenue: Math.round(totalRevenue * 0.18), orders: 29 },
      { month: 'May', revenue: Math.round(totalRevenue * 0.22), orders: 36 },
      { month: 'Jun', revenue: Math.round(totalRevenue * 0.25), orders: 42 },
    ];

    const categoryDistribution = categories.map((c) => ({
      name: c.name,
      productCount: c._count.products,
    }));

    res.json({
      success: true,
      stats: {
        totalRevenue,
        totalOrders,
        totalProducts,
        totalUsers,
        pendingOrders,
        lowStockCount: lowStockProducts.length,
      },
      charts: {
        monthlySales,
        categoryDistribution,
      },
      lowStockProducts,
      recentOrders: recentOrders.map((o) => ({
        ...o,
        shippingAddress: JSON.parse(o.shippingAddress),
      })),
    });
  } catch (error) {
    next(error);
  }
};
