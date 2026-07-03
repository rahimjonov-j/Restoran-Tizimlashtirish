import { Controller, Get, Param } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { Roles } from '../../common/decorators/roles.decorator';
import { SkipTenantScope } from '../../common/decorators/skip-tenant-scope.decorator';
import { StatsService } from './stats.service';

@ApiTags('superadmin/stats')
@ApiBearerAuth()
@Roles(Role.SUPERADMIN)
@SkipTenantScope()
@Controller('superadmin')
export class StatsController {
  constructor(private readonly statsService: StatsService) {}

  @Get('stats')
  @ApiOperation({ summary: 'Global dashboard stats across all restaurants' })
  globalStats() {
    return this.statsService.globalStats();
  }

  @Get('restaurants/:id/stats')
  @ApiOperation({ summary: 'Per-restaurant stats (revenue trend, orders, staff counts)' })
  restaurantStats(@Param('id') id: string) {
    return this.statsService.restaurantStats(id);
  }
}
