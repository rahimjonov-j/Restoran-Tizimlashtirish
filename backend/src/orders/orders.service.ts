import { randomUUID } from 'crypto';
import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { MenuItem, OrderItem, Prisma, PrintJob } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { TenantContextService } from '../common/tenant/tenant-context.service';
import { TenantScopedService } from '../common/tenant/tenant-scoped.service';
import { PrintQueueProducer } from '../print-jobs/print-queue.producer';
import { computeDiscount, DiscountableLine } from './compute-discount';
import { CreateOrderDto } from './dto/create-order.dto';
import { AddOrderItemsDto } from './dto/add-order-item.dto';
import { ListOrdersQueryDto } from './dto/list-orders-query.dto';

type Tx = Prisma.TransactionClient;

interface PrintJobPayloadItem {
  name: string;
  qty: number;
  price: number;
  note?: string;
}

@Injectable()
export class OrdersService extends TenantScopedService<Prisma.OrderDelegate> {
  constructor(
    private readonly prisma: PrismaService,
    ctx: TenantContextService,
    private readonly printQueueProducer: PrintQueueProducer,
  ) {
    super(prisma.order, ctx);
  }

  async createOrder(dto: CreateOrderDto) {
    const restaurantId = this.requireRestaurantId();
    const waiterId = this.ctx.userId;

    const { order, printJobs } = await this.prisma.$transaction(async (tx) => {
      const table = await tx.table.findFirst({ where: { id: dto.tableId, restaurantId } });
      if (!table) {
        throw new NotFoundException('Table not found');
      }

      const menuItemMap = await this.loadAndValidateMenuItems(
        tx,
        restaurantId,
        dto.items.map((i) => i.menuItemId),
      );

      const lineItems = dto.items.map((item) => {
        const menuItem = menuItemMap.get(item.menuItemId)!;
        return {
          menuItemId: item.menuItemId,
          stationId: menuItem.stationId,
          qty: item.qty,
          price: menuItem.price,
          note: item.note,
        };
      });

      const { discountAmount, total } = await this.computeOrderTotals(tx, restaurantId, lineItems);

      const waiter = await tx.user.findUnique({ where: { id: waiterId } });

      const order = await tx.order.create({
        data: {
          restaurantId,
          tableId: table.id,
          waiterId,
          status: 'SENT',
          total,
          discountAmount,
          items: {
            create: lineItems.map((li) => ({
              restaurantId,
              menuItemId: li.menuItemId,
              stationId: li.stationId,
              qty: li.qty,
              price: li.price,
              note: li.note,
              status: 'PENDING',
            })),
          },
        },
        include: { items: true },
      });

      await tx.table.update({ where: { id: table.id }, data: { status: 'OCCUPIED' } });

      const printJobs = await this.createPrintJobs(tx, {
        restaurantId,
        orderId: order.id,
        tableNumber: table.number,
        waiterName: waiter?.name ?? 'Unknown',
        items: order.items,
        menuItemMap,
      });

      return { order, printJobs };
    });

    await this.printQueueProducer.enqueueMany(printJobs);

    return order;
  }

  async addItems(orderId: string, dto: AddOrderItemsDto) {
    const restaurantId = this.requireRestaurantId();

    const { order, printJobs } = await this.prisma.$transaction(async (tx) => {
      const existingOrder = await tx.order.findFirst({
        where: { id: orderId, restaurantId },
        include: { items: true, table: true },
      });
      if (!existingOrder) {
        throw new NotFoundException('Order not found');
      }

      const menuItemMap = await this.loadAndValidateMenuItems(
        tx,
        restaurantId,
        dto.items.map((i) => i.menuItemId),
      );

      const createdItems: OrderItem[] = [];
      for (const item of dto.items) {
        const menuItem = menuItemMap.get(item.menuItemId)!;
        const created = await tx.orderItem.create({
          data: {
            restaurantId,
            orderId,
            menuItemId: item.menuItemId,
            stationId: menuItem.stationId,
            qty: item.qty,
            price: menuItem.price,
            note: item.note,
            status: 'PENDING',
          },
        });
        createdItems.push(created);
      }

      const allItems = [...existingOrder.items, ...createdItems];
      const { discountAmount, total } = await this.computeOrderTotals(tx, restaurantId, allItems);

      const updatedOrder = await tx.order.update({
        where: { id: orderId },
        data: { total, discountAmount },
        include: { items: true },
      });

      const waiter = await tx.user.findUnique({ where: { id: existingOrder.waiterId } });

      const printJobs = await this.createPrintJobs(tx, {
        restaurantId,
        orderId,
        tableNumber: existingOrder.table.number,
        waiterName: waiter?.name ?? 'Unknown',
        items: createdItems,
        menuItemMap,
      });

      return { order: updatedOrder, printJobs };
    });

    await this.printQueueProducer.enqueueMany(printJobs);

    return order;
  }

  async listOrders(query: ListOrdersQueryDto) {
    const restaurantId = this.requireRestaurantId();
    const page = query.page ?? 1;
    const pageSize = query.pageSize ?? 20;

    const where: Prisma.OrderWhereInput = {
      ...(query.waiterId && { waiterId: query.waiterId }),
      ...(query.status && { status: query.status }),
      ...((query.from || query.to) && {
        createdAt: {
          ...(query.from && { gte: new Date(`${query.from}T00:00:00.000Z`) }),
          ...(query.to && { lte: new Date(`${query.to}T23:59:59.999Z`) }),
        },
      }),
    };

    const [items, total] = await Promise.all([
      this.findManyScoped({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
        select: {
          id: true,
          status: true,
          total: true,
          discountAmount: true,
          createdAt: true,
          syncedAt: true,
          table: { select: { id: true, number: true } },
          waiter: { select: { id: true, name: true } },
        },
      }),
      this.prisma.order.count({ where: { ...where, restaurantId } }),
    ]);

    return { items, total };
  }

  async getOrderDetail(id: string) {
    return this.findOneOrThrow(id, {
      include: {
        table: { select: { id: true, number: true, hallId: true } },
        waiter: { select: { id: true, name: true } },
        items: {
          include: {
            menuItem: { select: { id: true, name: true } },
            station: { select: { id: true, name: true } },
          },
        },
        printJobs: {
          select: { id: true, stationId: true, status: true, attempts: true, createdAt: true },
        },
      },
    });
  }

  /** Loads menu items by id, scoped to the restaurant, and validates existence + availability. */
  private async loadAndValidateMenuItems(
    tx: Tx,
    restaurantId: string,
    menuItemIds: string[],
  ): Promise<Map<string, MenuItem>> {
    const menuItems = await tx.menuItem.findMany({
      where: { id: { in: menuItemIds }, restaurantId },
    });
    const menuItemMap = new Map(menuItems.map((m) => [m.id, m]));

    for (const menuItemId of menuItemIds) {
      const menuItem = menuItemMap.get(menuItemId);
      if (!menuItem) {
        throw new NotFoundException(`Menu item ${menuItemId} not found`);
      }
      if (!menuItem.isAvailable) {
        throw new BadRequestException(`Menu item "${menuItem.name}" is not available`);
      }
    }

    return menuItemMap;
  }

  /** Fetches currently-active discounts for the restaurant and runs the pure discount calc. */
  private async computeOrderTotals(tx: Tx, restaurantId: string, lines: DiscountableLine[]) {
    const now = new Date();
    const discounts = await tx.discount.findMany({
      where: { restaurantId, isActive: true, validFrom: { lte: now }, validTo: { gte: now } },
    });
    return computeDiscount(lines, discounts);
  }

  /** Groups the given order items by station and creates one PrintJob row per group. */
  private async createPrintJobs(
    tx: Tx,
    params: {
      restaurantId: string;
      orderId: string;
      tableNumber: number;
      waiterName: string;
      items: OrderItem[];
      menuItemMap: Map<string, MenuItem>;
    },
  ): Promise<PrintJob[]> {
    if (params.items.length === 0) {
      return [];
    }

    const grouped = new Map<string, OrderItem[]>();
    for (const item of params.items) {
      const list = grouped.get(item.stationId) ?? [];
      list.push(item);
      grouped.set(item.stationId, list);
    }

    const printJobs: PrintJob[] = [];
    for (const [stationId, items] of grouped) {
      const id = randomUUID();
      const payloadItems: PrintJobPayloadItem[] = items.map((i) => ({
        name: params.menuItemMap.get(i.menuItemId)?.name ?? 'Unknown item',
        qty: i.qty,
        price: i.price,
        ...(i.note ? { note: i.note } : {}),
      }));

      const payload = {
        printJobId: id,
        restaurantId: params.restaurantId,
        stationId,
        orderId: params.orderId,
        tableNumber: params.tableNumber,
        waiterName: params.waiterName,
        items: payloadItems,
        createdAt: new Date().toISOString(),
      };

      const printJob = await tx.printJob.create({
        data: {
          id,
          restaurantId: params.restaurantId,
          stationId,
          orderId: params.orderId,
          status: 'PENDING',
          attempts: 0,
          payload: payload as unknown as Prisma.InputJsonValue,
        },
      });
      printJobs.push(printJob);
    }

    return printJobs;
  }
}
