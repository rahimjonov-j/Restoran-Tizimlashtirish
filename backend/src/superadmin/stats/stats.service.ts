import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';

interface MonthlyRevenueRow {
  month: Date | string;
  revenue: bigint | number | string | null;
}

interface DailyRevenueRow {
  date: Date | string;
  revenue: bigint | number | string | null;
}

@Injectable()
export class StatsService {
  constructor(private readonly prisma: PrismaService) {}

  async globalStats() {
    const [totalRestaurants, activeRestaurants, blockedRestaurants, totalOrders, revenueAgg, restaurants] =
      await Promise.all([
        this.prisma.restaurant.count(),
        this.prisma.restaurant.count({ where: { status: 'ACTIVE' } }),
        this.prisma.restaurant.count({ where: { status: 'BLOCKED' } }),
        this.prisma.order.count(),
        this.prisma.order.aggregate({ where: { status: 'CLOSED' }, _sum: { total: true } }),
        this.prisma.restaurant.findMany({ select: { id: true, name: true } }),
      ]);

    // Last 6 months (including the current one).
    const monthlyRows = await this.prisma.$queryRaw<MonthlyRevenueRow[]>(Prisma.sql`
      SELECT date_trunc('month', created_at) AS month, COALESCE(SUM(total), 0) AS revenue
      FROM orders
      WHERE status = 'CLOSED'
        AND created_at >= date_trunc('month', now()) - interval '5 months'
      GROUP BY 1
      ORDER BY 1 ASC
    `);

    const monthlyRevenue = monthlyRows.map((row) => ({
      month: this.toMonthString(row.month),
      revenue: Number(row.revenue ?? 0),
    }));

    const perRestaurantComparison = await Promise.all(
      restaurants.map(async (r) => {
        const agg = await this.prisma.order.aggregate({
          where: { restaurantId: r.id, status: 'CLOSED' },
          _sum: { total: true },
          _count: { _all: true },
        });
        return {
          restaurantId: r.id,
          name: r.name,
          revenue: agg._sum.total ?? 0,
          orderCount: agg._count._all,
        };
      }),
    );

    return {
      totalRestaurants,
      activeRestaurants,
      blockedRestaurants,
      totalRevenue: revenueAgg._sum.total ?? 0,
      totalOrders,
      monthlyRevenue,
      perRestaurantComparison,
    };
  }

  async restaurantStats(id: string) {
    const restaurant = await this.prisma.restaurant.findUnique({ where: { id } });
    if (!restaurant) {
      throw new NotFoundException('Restaurant not found');
    }

    const revenueRows = await this.prisma.$queryRaw<DailyRevenueRow[]>(Prisma.sql`
      SELECT date_trunc('day', created_at) AS date, COALESCE(SUM(total), 0) AS revenue
      FROM orders
      WHERE restaurant_id = ${id}
        AND status = 'CLOSED'
        AND created_at >= now() - interval '30 days'
      GROUP BY 1
      ORDER BY 1 ASC
    `);

    const revenueTrend = revenueRows.map((row) => ({
      date: this.toDateString(row.date),
      revenue: Number(row.revenue ?? 0),
    }));

    const [orderAgg, waiterCount, adminCount] = await Promise.all([
      this.prisma.order.aggregate({
        where: { restaurantId: id, status: 'CLOSED' },
        _sum: { total: true },
        _count: { _all: true },
        _avg: { total: true },
      }),
      this.prisma.userRestaurant.count({ where: { restaurantId: id, user: { role: 'WAITER' } } }),
      this.prisma.userRestaurant.count({ where: { restaurantId: id, user: { role: 'ADMIN' } } }),
    ]);

    return {
      revenueTrend,
      totalOrders: orderAgg._count._all,
      totalRevenue: orderAgg._sum.total ?? 0,
      avgCheck: Math.round(orderAgg._avg.total ?? 0),
      waiterCount,
      adminCount,
    };
  }

  private toMonthString(month: Date | string): string {
    const d = typeof month === 'string' ? new Date(month) : month;
    return d.toISOString().slice(0, 7);
  }

  private toDateString(date: Date | string): string {
    const d = typeof date === 'string' ? new Date(date) : date;
    return d.toISOString().slice(0, 10);
  }
}
