import { BullModule } from '@nestjs/bullmq';
import { Module } from '@nestjs/common';
import { PrintJobsController } from './print-jobs.controller';
import { PrintJobsService } from './print-jobs.service';
import { PrintQueueProducer } from './print-queue.producer';
import { PrintQueueProcessor } from './print-queue.processor';

@Module({
  imports: [BullModule.registerQueue({ name: 'print-jobs' })],
  controllers: [PrintJobsController],
  providers: [PrintJobsService, PrintQueueProducer, PrintQueueProcessor],
  exports: [PrintQueueProducer],
})
export class PrintJobsModule {}
