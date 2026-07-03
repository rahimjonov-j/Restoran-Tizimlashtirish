import { Module } from '@nestjs/common';
import { RestaurantsController } from './restaurants/restaurants.controller';
import { RestaurantsService } from './restaurants/restaurants.service';
import { StatsController } from './stats/stats.controller';
import { StatsService } from './stats/stats.service';
import { MonitoringController } from './monitoring/monitoring.controller';
import { MonitoringService } from './monitoring/monitoring.service';

@Module({
  controllers: [RestaurantsController, StatsController, MonitoringController],
  providers: [RestaurantsService, StatsService, MonitoringService],
})
export class SuperadminModule {}
