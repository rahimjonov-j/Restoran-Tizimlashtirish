import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { TenantContextService } from './tenant-context.service';

/**
 * Minimal shape every Prisma delegate (prisma.menuItem, prisma.category, ...) satisfies.
 * Kept loose (any) here deliberately - subclasses expose properly typed public methods
 * that call these; this base class is the single place the tenant filter is applied.
 */
export interface ScopedPrismaDelegate {
  findMany(args?: any): Promise<any[]>;
  findFirst(args?: any): Promise<any | null>;
  create(args: any): Promise<any>;
  update(args: any): Promise<any>;
  delete(args: any): Promise<any>;
}

/**
 * Base class for every restaurant-scoped domain service. Guarantees that reads/writes
 * are always filtered by the caller's restaurantId (from the request JWT), so a cross-tenant
 * lookup by ID 404s instead of silently succeeding or requiring each service author to
 * remember the `where: { restaurantId }` clause by hand.
 */
export abstract class TenantScopedService<TDelegate extends ScopedPrismaDelegate> {
  protected constructor(
    protected readonly delegate: TDelegate,
    protected readonly ctx: TenantContextService,
  ) {}

  protected requireRestaurantId(): string {
    if (!this.ctx.restaurantId) {
      throw new ForbiddenException('Restaurant context is required for this operation');
    }
    return this.ctx.restaurantId;
  }

  protected async findManyScoped(args: any = {}): Promise<any[]> {
    return this.delegate.findMany({
      ...args,
      where: { ...args.where, restaurantId: this.requireRestaurantId() },
    });
  }

  protected async findOneOrThrow(id: string, args: any = {}): Promise<any> {
    const record = await this.delegate.findFirst({
      ...args,
      where: { ...args.where, id, restaurantId: this.requireRestaurantId() },
    });
    if (!record) {
      throw new NotFoundException('Resource not found');
    }
    return record;
  }

  protected async createScoped(data: Record<string, any>, args: Record<string, any> = {}): Promise<any> {
    return this.delegate.create({
      ...args,
      data: { ...data, restaurantId: this.requireRestaurantId() },
    });
  }

  protected async updateScoped(id: string, data: Record<string, any>, args: Record<string, any> = {}): Promise<any> {
    await this.findOneOrThrow(id);
    return this.delegate.update({ ...args, where: { id }, data });
  }

  protected async deleteScoped(id: string): Promise<any> {
    await this.findOneOrThrow(id);
    return this.delegate.delete({ where: { id } });
  }
}
