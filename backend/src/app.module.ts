import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { BullModule } from '@nestjs/bullmq';
import { validateEnv } from './common/config/env.validation';
import { PrismaModule } from './prisma/prisma.module';
import { CommonModule } from './common/common.module';
import { AuthModule } from './auth/auth.module';
import { CategoriesModule } from './categories/categories.module';
import { MenuModule } from './menu/menu.module';
import { StationsModule } from './stations/stations.module';
import { HallsModule } from './halls/halls.module';
import { TablesModule } from './tables/tables.module';
import { WaitersModule } from './waiters/waiters.module';
import { DiscountsModule } from './discounts/discounts.module';
import { ExpensesModule } from './expenses/expenses.module';
import { OrdersModule } from './orders/orders.module';
import { PrintJobsModule } from './print-jobs/print-jobs.module';
import { RealtimeModule } from './realtime/realtime.module';
import { SuperadminModule } from './superadmin/superadmin.module';
import { ReportsModule } from './reports/reports.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validate: validateEnv,
    }),
    BullModule.forRootAsync({
      useFactory: (config: ConfigService) => ({
        connection: { url: config.get<string>('REDIS_URL') },
      }),
      inject: [ConfigService],
    }),
    PrismaModule,
    CommonModule,
    AuthModule,
    CategoriesModule,
    MenuModule,
    StationsModule,
    HallsModule,
    TablesModule,
    WaitersModule,
    DiscountsModule,
    ExpensesModule,
    OrdersModule,
    PrintJobsModule,
    RealtimeModule,
    SuperadminModule,
    ReportsModule,
  ],
})
export class AppModule {}
