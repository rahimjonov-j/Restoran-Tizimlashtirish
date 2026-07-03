import { BadRequestException, Injectable } from '@nestjs/common';
import { Prisma, PrintJob, PrintJobStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { TenantContextService } from '../common/tenant/tenant-context.service';
import { TenantScopedService } from '../common/tenant/tenant-scoped.service';
import { PrintQueueProducer } from './print-queue.producer';

@Injectable()
export class PrintJobsService extends TenantScopedService<Prisma.PrintJobDelegate> {
  constructor(
    private readonly prisma: PrismaService,
    ctx: TenantContextService,
    private readonly printQueueProducer: PrintQueueProducer,
  ) {
    super(prisma.printJob, ctx);
  }

  async list(status?: PrintJobStatus): Promise<PrintJob[]> {
    return this.findManyScoped({
      where: status ? { status } : undefined,
      orderBy: { createdAt: 'desc' },
    });
  }

  async retry(id: string): Promise<PrintJob> {
    const printJob = await this.findOneOrThrow(id);
    if (printJob.status !== 'FAILED') {
      throw new BadRequestException('Only failed print jobs can be retried');
    }

    const updated = await this.prisma.printJob.update({
      where: { id },
      data: { status: 'PENDING' },
    });

    await this.printQueueProducer.enqueueRetry(updated);

    return updated;
  }
}
