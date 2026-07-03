import { OnWorkerEvent, Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { PrismaService } from '../prisma/prisma.service';

interface PrintTicketItem {
  name: string;
  qty: number;
  price: number;
  note?: string;
}

interface PrintJobPayload {
  printJobId: string;
  restaurantId: string;
  stationId: string;
  orderId: string;
  tableNumber: number;
  waiterName: string;
  items: PrintTicketItem[];
  createdAt: string;
}

/**
 * BullMQ worker for the `print-jobs` queue. In this demo there is no real printer - it just
 * logs a formatted mock ticket to the console and marks the PrintJob row as PRINTED.
 */
@Processor('print-jobs')
export class PrintQueueProcessor extends WorkerHost {
  private readonly logger = new Logger(PrintQueueProcessor.name);

  constructor(private readonly prisma: PrismaService) {
    super();
  }

  async process(job: Job<PrintJobPayload>): Promise<void> {
    const data = job.data;

    const printJob = await this.prisma.printJob.findUnique({ where: { id: data.printJobId } });
    if (!printJob) {
      this.logger.warn(`PrintJob ${data.printJobId} no longer exists, skipping`);
      return;
    }
    if (printJob.status === 'PRINTED') {
      // Idempotent: this printJobId may be reprocessed (e.g. duplicate BullMQ delivery).
      return;
    }

    const station = await this.prisma.station.findUnique({ where: { id: data.stationId } });

    const lines = data.items.map(
      (item) => `  ${item.qty}x ${item.name}${item.note ? `  (${item.note})` : ''} — ${item.price} so'm`,
    );

    const ticket = [
      '========== KITCHEN / BAR TICKET ==========',
      `Station : ${station?.name ?? data.stationId}`,
      `Table   : ${data.tableNumber}`,
      `Waiter  : ${data.waiterName}`,
      `Order   : ${data.orderId}`,
      `Time    : ${data.createdAt}`,
      '-------------------------------------------',
      ...lines,
      '===========================================',
    ].join('\n');

    // eslint-disable-next-line no-console
    console.log(ticket);

    await this.prisma.printJob.update({
      where: { id: printJob.id },
      data: { status: 'PRINTED', attempts: { increment: 1 } },
    });
  }

  @OnWorkerEvent('failed')
  async onFailed(job: Job<PrintJobPayload> | undefined): Promise<void> {
    if (!job) return;

    const attemptsLimit = job.opts?.attempts ?? 1;
    if (job.attemptsMade < attemptsLimit) {
      // more retries scheduled by BullMQ - leave the row as-is
      return;
    }

    const printJobId = job.data?.printJobId;
    if (!printJobId) return;

    await this.prisma.printJob
      .update({
        where: { id: printJobId },
        data: { status: 'FAILED', attempts: { increment: 1 } },
      })
      .catch(() => undefined);
  }
}
