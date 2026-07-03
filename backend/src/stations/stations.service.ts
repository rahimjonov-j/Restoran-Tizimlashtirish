import { Injectable } from '@nestjs/common';
import { Prisma, Station } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { TenantContextService } from '../common/tenant/tenant-context.service';
import { TenantScopedService } from '../common/tenant/tenant-scoped.service';
import { CreateStationDto } from './dto/create-station.dto';
import { UpdateStationDto } from './dto/update-station.dto';

@Injectable()
export class StationsService extends TenantScopedService<Prisma.StationDelegate> {
  constructor(
    private readonly prisma: PrismaService,
    ctx: TenantContextService,
  ) {
    super(prisma.station, ctx);
  }

  async list(): Promise<Station[]> {
    return this.findManyScoped({ orderBy: { name: 'asc' } });
  }

  async findOne(id: string): Promise<Station> {
    return this.findOneOrThrow(id);
  }

  async create(dto: CreateStationDto): Promise<Station> {
    return this.createScoped({
      name: dto.name,
      printerIp: dto.printerIp ?? null,
      printerPort: dto.printerPort ?? null,
      isActive: dto.isActive ?? true,
    });
  }

  async update(id: string, dto: UpdateStationDto): Promise<Station> {
    return this.updateScoped(id, { ...dto });
  }

  async remove(id: string): Promise<Station> {
    return this.deleteScoped(id);
  }
}
