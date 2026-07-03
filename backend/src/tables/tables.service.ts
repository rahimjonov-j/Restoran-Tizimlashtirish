import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, Table } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { TenantContextService } from '../common/tenant/tenant-context.service';
import { TenantScopedService } from '../common/tenant/tenant-scoped.service';
import { CreateTableDto } from './dto/create-table.dto';
import { UpdateTableDto } from './dto/update-table.dto';

const TABLE_INCLUDE = {
  hall: { select: { id: true, name: true } },
} satisfies Prisma.TableInclude;

@Injectable()
export class TablesService extends TenantScopedService<Prisma.TableDelegate> {
  constructor(
    private readonly prisma: PrismaService,
    ctx: TenantContextService,
  ) {
    super(prisma.table, ctx);
  }

  private async assertHallBelongsToTenant(hallId: string): Promise<void> {
    const hall = await this.prisma.hall.findFirst({
      where: { id: hallId, restaurantId: this.requireRestaurantId() },
    });
    if (!hall) {
      throw new NotFoundException('Hall not found');
    }
  }

  async list(): Promise<Table[]> {
    return this.findManyScoped({
      include: TABLE_INCLUDE,
      orderBy: [{ hallId: 'asc' }, { number: 'asc' }],
    });
  }

  async findOne(id: string): Promise<Table> {
    return this.findOneOrThrow(id, { include: TABLE_INCLUDE });
  }

  async create(dto: CreateTableDto): Promise<Table> {
    await this.assertHallBelongsToTenant(dto.hallId);

    return this.createScoped(
      { hallId: dto.hallId, number: dto.number },
      { include: TABLE_INCLUDE },
    );
  }

  async update(id: string, dto: UpdateTableDto): Promise<Table> {
    if (dto.hallId) {
      await this.assertHallBelongsToTenant(dto.hallId);
    }

    return this.updateScoped(id, { ...dto }, { include: TABLE_INCLUDE });
  }

  async remove(id: string): Promise<Table> {
    return this.deleteScoped(id);
  }
}
