import { Injectable } from '@nestjs/common';
import { Expense, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { TenantContextService } from '../common/tenant/tenant-context.service';
import { TenantScopedService } from '../common/tenant/tenant-scoped.service';
import { CreateExpenseDto } from './dto/create-expense.dto';
import { UpdateExpenseDto } from './dto/update-expense.dto';
import { QueryExpensesDto } from './dto/query-expenses.dto';

@Injectable()
export class ExpensesService extends TenantScopedService<Prisma.ExpenseDelegate> {
  constructor(
    private readonly prisma: PrismaService,
    ctx: TenantContextService,
  ) {
    super(prisma.expense, ctx);
  }

  async list(query: QueryExpensesDto): Promise<Expense[]> {
    const dateFilter: Prisma.DateTimeFilter = {};
    if (query.from) {
      dateFilter.gte = new Date(query.from);
    }
    if (query.to) {
      dateFilter.lte = new Date(query.to);
    }

    return this.findManyScoped({
      where: Object.keys(dateFilter).length ? { date: dateFilter } : undefined,
      orderBy: { date: 'desc' },
    });
  }

  async findOne(id: string): Promise<Expense> {
    return this.findOneOrThrow(id);
  }

  async create(dto: CreateExpenseDto): Promise<Expense> {
    return this.createScoped({
      amount: dto.amount,
      category: dto.category,
      note: dto.note ?? null,
      date: new Date(dto.date),
    });
  }

  async update(id: string, dto: UpdateExpenseDto): Promise<Expense> {
    const data: Record<string, unknown> = { ...dto };
    if (dto.date) {
      data.date = new Date(dto.date);
    }
    return this.updateScoped(id, data);
  }

  async remove(id: string): Promise<Expense> {
    return this.deleteScoped(id);
  }
}
