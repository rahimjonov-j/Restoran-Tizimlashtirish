import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { TenantContextService } from '../common/tenant/tenant-context.service';
import { RevenueQueryDto } from './dto/revenue-query.dto';
import { TopItemsQueryDto } from './dto/top-items-query.dto';
import { WaitersQueryDto } from './dto/waiters-query.dto';

const DEFAULT_RANGE_DAYS = 30;
const DEFAULT_TOP_ITEMS_LIMIT = 10;

interface RevenueRow {
  date: Date | string;
  revenue: bigint | number | string | null;
  order_count: bigint | number | string | null;
}

interface ItemRevenueRow {
  menu_item_id: string;
  revenue: bigint | number | string | null;
}

/**
 * Admin-facing, tenant-scoped reporting. Every query filters by ctx.restaurantId directly
 * (this module is aggregation-only and doesn't fit the CRUD-shaped TenantScopedService base
 * class). @Roles(Role.ADMIN) on the controller ensures RestaurantScopeGuard has populated ctx.
 */
@Injectable()
export class ReportsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly ctx: TenantContextService,
  ) {}

  private restaurantId(): string {
    // RestaurantScopeGuard guarantees this is set for every @Roles(Role.ADMIN) route.
    return this.ctx.restaurantId as string;
  }

  private resolveRange(from?: string, to?: string): { from: Date; to: Date } {
    const toDate = to ? new Date(to) : new Date();
    const fromDate = from ? new Date(from) : new Date(toDate.getTime() - DEFAULT_RANGE_DAYS * 24 * 60 * 60 * 1000);
    return { from: fromDate, to: toDate };
  }

  async revenue(query: RevenueQueryDto) {
    const { from, to } = this.resolveRange(query.from, query.to);
    const restaurantId = this.restaurantId();

    const rows = await this.prisma.$queryRaw<RevenueRow[]>(Prisma.sql`
      SELECT date_trunc('day', created_at) AS date,
             COALESCE(SUM(total), 0)       AS revenue,
             COUNT(*)                      AS order_count
      FROM orders
      WHERE restaurant_id = ${restaurantId}
        AND status = 'CLOSED'
        AND created_at >= ${from}
        AND created_at <= ${to}
      GROUP BY 1
      ORDER BY 1 ASC
    `);

    return rows.map((row) => ({
      date: this.toDateString(row.date),
      revenue: Number(row.revenue ?? 0),
      orderCount: Number(row.order_count ?? 0),
    }));
  }

  async topItems(query: TopItemsQueryDto) {
    const { from, to } = this.resolveRange(query.from, query.to);
    const restaurantId = this.restaurantId();
    const limit = query.limit ?? DEFAULT_TOP_ITEMS_LIMIT;
    const order = query.order ?? 'top';

    const qtyGrouped = await this.prisma.orderItem.groupBy({
      by: ['menuItemId'],
      where: {
        restaurantId,
        order: { status: 'CLOSED', createdAt: { gte: from, lte: to } },
      },
      _sum: { qty: true },
    });

    if (qtyGrouped.length === 0) {
      return [];
    }

    // groupBy can't sum a computed qty*price product, so revenue is fetched with a small
    // raw query joined against orders for the same status/date filters.
    const revenueRows = await this.prisma.$queryRaw<ItemRevenueRow[]>(Prisma.sql`
      SELECT oi.menu_item_id, COALESCE(SUM(oi.qty * oi.price), 0) AS revenue
      FROM order_items oi
      JOIN orders o ON o.id = oi.order_id
      WHERE oi.restaurant_id = ${restaurantId}
        AND o.status = 'CLOSED'
        AND o.created_at >= ${from}
        AND o.created_at <= ${to}
      GROUP BY oi.menu_item_id
    `);
    const revenueByItem = new Map(revenueRows.map((r) => [r.menu_item_id, Number(r.revenue ?? 0)]));

    const menuItems = await this.prisma.menuItem.findMany({
      where: { id: { in: qtyGrouped.map((g) => g.menuItemId) } },
      select: { id: true, name: true },
    });
    const nameById = new Map(menuItems.map((m) => [m.id, m.name]));

    const items = qtyGrouped.map((g) => ({
      menuItemId: g.menuItemId,
      name: nameById.get(g.menuItemId) ?? 'Unknown item',
      totalQty: g._sum.qty ?? 0,
      totalRevenue: revenueByItem.get(g.menuItemId) ?? 0,
    }));

    items.sort((a, b) => (order === 'top' ? b.totalQty - a.totalQty : a.totalQty - b.totalQty));

    return items.slice(0, limit);
  }

  async waiters(query: WaitersQueryDto) {
    const { from, to } = this.resolveRange(query.from, query.to);
    const restaurantId = this.restaurantId();

    const grouped = await this.prisma.order.groupBy({
      by: ['waiterId'],
      where: {
        restaurantId,
        status: 'CLOSED',
        createdAt: { gte: from, lte: to },
      },
      _count: { _all: true },
      _sum: { total: true },
      _avg: { total: true },
    });

    const waiterUsers = await this.prisma.user.findMany({
      where: { id: { in: grouped.map((g) => g.waiterId) } },
      select: { id: true, name: true },
    });
    const nameById = new Map(waiterUsers.map((w) => [w.id, w.name]));

    const result = grouped.map((g) => ({
      waiterId: g.waiterId,
      name: nameById.get(g.waiterId) ?? 'Unknown waiter',
      orderCount: g._count._all,
      totalRevenue: g._sum.total ?? 0,
      avgCheck: Math.round(g._avg.total ?? 0),
    }));

    result.sort((a, b) => b.totalRevenue - a.totalRevenue);
    return result;
  }

  async summary() {
    const restaurantId = this.restaurantId();
    const now = new Date();
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const endOfDay = new Date(startOfDay.getTime() + 24 * 60 * 60 * 1000);

    const [orderAgg, expenseAgg] = await Promise.all([
      this.prisma.order.aggregate({
        where: { restaurantId, status: 'CLOSED', createdAt: { gte: startOfDay, lt: endOfDay } },
        _sum: { total: true },
        _count: { _all: true },
        _avg: { total: true },
      }),
      this.prisma.expense.aggregate({
        where: { restaurantId, date: { gte: startOfDay, lt: endOfDay } },
        _sum: { amount: true },
      }),
    ]);

    const revenue = orderAgg._sum.total ?? 0;
    const expenses = expenseAgg._sum.amount ?? 0;

    return {
      revenue,
      orderCount: orderAgg._count._all,
      avgCheck: Math.round(orderAgg._avg.total ?? 0),
      expenses,
      netProfit: revenue - expenses,
    };
  }

  private toDateString(date: Date | string): string {
    const d = typeof date === 'string' ? new Date(date) : date;
    return d.toISOString().slice(0, 10);
  }
}
