import { Injectable } from '@nestjs/common';
import { Hall, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { TenantContextService } from '../common/tenant/tenant-context.service';
import { TenantScopedService } from '../common/tenant/tenant-scoped.service';
import { CreateHallDto } from './dto/create-hall.dto';
import { UpdateHallDto } from './dto/update-hall.dto';

@Injectable()
export class HallsService extends TenantScopedService<Prisma.HallDelegate> {
  constructor(
    private readonly prisma: PrismaService,
    ctx: TenantContextService,
  ) {
    super(prisma.hall, ctx);
  }

  async list(): Promise<Hall[]> {
    return this.findManyScoped({ orderBy: { name: 'asc' } });
  }

  async findOne(id: string): Promise<Hall> {
    return this.findOneOrThrow(id);
  }

  async create(dto: CreateHallDto): Promise<Hall> {
    return this.createScoped({ name: dto.name });
  }

  async update(id: string, dto: UpdateHallDto): Promise<Hall> {
    return this.updateScoped(id, { ...dto });
  }

  async remove(id: string): Promise<Hall> {
    return this.deleteScoped(id);
  }
}
