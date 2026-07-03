import { Module } from '@nestjs/common';
import { PrintJobsModule } from '../print-jobs/print-jobs.module';
import { OrdersController } from './orders.controller';
import { OrdersService } from './orders.service';

@Module({
  imports: [PrintJobsModule],
  controllers: [OrdersController],
  providers: [OrdersService],
})
export class OrdersModule {}
