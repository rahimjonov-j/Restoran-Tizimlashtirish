import { Injectable } from '@nestjs/common';
import { Category, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { TenantContextService } from '../common/tenant/tenant-context.service';
import { TenantScopedService } from '../common/tenant/tenant-scoped.service';
import { CreateCategoryDto } from './dto/create-category.dto';
import { UpdateCategoryDto } from './dto/update-category.dto';

@Injectable()
export class CategoriesService extends TenantScopedService<Prisma.CategoryDelegate> {
  constructor(
    private readonly prisma: PrismaService,
    ctx: TenantContextService,
  ) {
    super(prisma.category, ctx);
  }

  async list(): Promise<Category[]> {
    return this.findManyScoped({ orderBy: { sortOrder: 'asc' } });
  }

  async findOne(id: string): Promise<Category> {
    return this.findOneOrThrow(id);
  }

  async create(dto: CreateCategoryDto): Promise<Category> {
    return this.createScoped({
      name: dto.name,
      sortOrder: dto.sortOrder ?? 0,
    });
  }

  async update(id: string, dto: UpdateCategoryDto): Promise<Category> {
    return this.updateScoped(id, { ...dto });
  }

  async remove(id: string): Promise<Category> {
    return this.deleteScoped(id);
  }
}
