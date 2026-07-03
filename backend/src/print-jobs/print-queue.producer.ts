import { InjectQueue } from '@nestjs/bullmq';
import { Injectable } from '@nestjs/common';
import { PrintJob } from '@prisma/client';
import { Queue } from 'bullmq';

/**
 * Thin wrapper around the BullMQ `print-jobs` queue. Keeps queue add-calls in one place
 * so callers (OrdersService, PrintJobsService) never touch the Queue object directly, and
 * Postgres writes stay decoupled from Redis writes (callers enqueue AFTER their transaction
 * commits, never inside it).
 */
@Injectable()
export class PrintQueueProducer {
  constructor(@InjectQueue('print-jobs') private readonly queue: Queue) {}

  async enqueueMany(printJobs: PrintJob[]): Promise<void> {
    await Promise.all(
      printJobs.map((job) =>
        this.queue.add(
          'print',
          { printJobId: job.id, ...(job.payload as Record<string, unknown>) },
          { jobId: job.id, attempts: 3, backoff: { type: 'exponential', delay: 2000 } },
        ),
      ),
    );
  }

  /**
   * Re-enqueues a previously failed print job. Uses a fresh BullMQ jobId (BullMQ refuses to
   * rerun a completed/failed jobId by default) while the underlying PrintJob.id in Postgres
   * stays the same.
   */
  async enqueueRetry(printJob: PrintJob): Promise<void> {
    await this.queue.add(
      'print',
      { printJobId: printJob.id, ...(printJob.payload as Record<string, unknown>) },
      {
        jobId: `${printJob.id}:retry:${Date.now()}`,
        attempts: 3,
        backoff: { type: 'exponential', delay: 2000 },
      },
    );
  }
}
