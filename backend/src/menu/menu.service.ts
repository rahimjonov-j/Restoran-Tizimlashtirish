import { Injectable, NotFoundException } from '@nestjs/common';
import { MenuItem, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { TenantContextService } from '../common/tenant/tenant-context.service';
import { TenantScopedService } from '../common/tenant/tenant-scoped.service';
import { CreateMenuItemDto } from './dto/create-menu-item.dto';
import { UpdateMenuItemDto } from './dto/update-menu-item.dto';
import { UpdateAvailabilityDto } from './dto/update-availability.dto';

const MENU_ITEM_INCLUDE = {
  category: { select: { id: true, name: true } },
  station: { select: { id: true, name: true } },
} satisfies Prisma.MenuItemInclude;

@Injectable()
export class MenuService extends TenantScopedService<Prisma.MenuItemDelegate> {
  constructor(
    private readonly prisma: PrismaService,
    ctx: TenantContextService,
  ) {
    super(prisma.menuItem, ctx);
  }

  private async assertCategoryBelongsToTenant(categoryId: string): Promise<void> {
    const category = await this.prisma.category.findFirst({
      where: { id: categoryId, restaurantId: this.requireRestaurantId() },
    });
    if (!category) {
      throw new NotFoundException('Category not found');
    }
  }

  private async assertStationBelongsToTenant(stationId: string): Promise<void> {
    const station = await this.prisma.station.findFirst({
      where: { id: stationId, restaurantId: this.requireRestaurantId() },
    });
    if (!station) {
      throw new NotFoundException('Station not found');
    }
  }

  async list(): Promise<MenuItem[]> {
    return this.findManyScoped({
      include: MENU_ITEM_INCLUDE,
      orderBy: { name: 'asc' },
    });
  }

  async findOne(id: string): Promise<MenuItem> {
    return this.findOneOrThrow(id, { include: MENU_ITEM_INCLUDE });
  }

  async create(dto: CreateMenuItemDto): Promise<MenuItem> {
    await Promise.all([
      this.assertCategoryBelongsToTenant(dto.categoryId),
      this.assertStationBelongsToTenant(dto.stationId),
    ]);

    return this.createScoped(
      {
        name: dto.name,
        price: dto.price,
        categoryId: dto.categoryId,
        stationId: dto.stationId,
        imageUrl: dto.imageUrl ?? null,
        isAvailable: dto.isAvailable ?? true,
      },
      { include: MENU_ITEM_INCLUDE },
    );
  }

  async update(id: string, dto: UpdateMenuItemDto): Promise<MenuItem> {
    if (dto.categoryId) {
      await this.assertCategoryBelongsToTenant(dto.categoryId);
    }
    if (dto.stationId) {
      await this.assertStationBelongsToTenant(dto.stationId);
    }

    return this.updateScoped(id, { ...dto }, { include: MENU_ITEM_INCLUDE });
  }

  async updateAvailability(id: string, dto: UpdateAvailabilityDto): Promise<MenuItem> {
    return this.updateScoped(id, { isAvailable: dto.isAvailable }, { include: MENU_ITEM_INCLUDE });
  }

  async remove(id: string): Promise<MenuItem> {
    return this.deleteScoped(id);
  }
}
