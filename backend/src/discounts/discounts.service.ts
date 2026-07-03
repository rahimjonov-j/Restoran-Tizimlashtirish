import { Injectable } from '@nestjs/common';
import { Discount, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { TenantContextService } from '../common/tenant/tenant-context.service';
import { TenantScopedService } from '../common/tenant/tenant-scoped.service';
import { CreateDiscountDto } from './dto/create-discount.dto';
import { UpdateDiscountDto } from './dto/update-discount.dto';

@Injectable()
export class DiscountsService extends TenantScopedService<Prisma.DiscountDelegate> {
  constructor(
    private readonly prisma: PrismaService,
    ctx: TenantContextService,
  ) {
    super(prisma.discount, ctx);
  }

  async list(): Promise<Discount[]> {
    return this.findManyScoped({ orderBy: { validFrom: 'desc' } });
  }

  async findOne(id: string): Promise<Discount> {
    return this.findOneOrThrow(id);
  }

  async create(dto: CreateDiscountDto): Promise<Discount> {
    return this.createScoped({
      type: dto.type,
      value: dto.value,
      target: dto.target,
      menuItemId: dto.menuItemId ?? null,
      validFrom: new Date(dto.validFrom),
      validTo: new Date(dto.validTo),
      isActive: dto.isActive ?? true,
    });
  }

  async update(id: string, dto: UpdateDiscountDto): Promise<Discount> {
    const data: Record<string, unknown> = { ...dto };
    if (dto.validFrom) {
      data.validFrom = new Date(dto.validFrom);
    }
    if (dto.validTo) {
      data.validTo = new Date(dto.validTo);
    }
    if (dto.target === 'ORDER') {
      data.menuItemId = null;
    }
    return this.updateScoped(id, data);
  }

  async remove(id: string): Promise<Discount> {
    return this.deleteScoped(id);
  }
}
