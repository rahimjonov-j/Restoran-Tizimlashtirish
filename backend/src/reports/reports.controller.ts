import { Controller, Get, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { Roles } from '../common/decorators/roles.decorator';
import { ReportsService } from './reports.service';
import { RevenueQueryDto } from './dto/revenue-query.dto';
import { TopItemsQueryDto } from './dto/top-items-query.dto';
import { WaitersQueryDto } from './dto/waiters-query.dto';

@ApiTags('reports')
@ApiBearerAuth()
@Roles(Role.ADMIN)
@Controller('reports')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get('revenue')
  @ApiOperation({ summary: 'Daily revenue series for the current restaurant (CLOSED orders only)' })
  revenue(@Query() query: RevenueQueryDto) {
    return this.reportsService.revenue(query);
  }

  @Get('top-items')
  @ApiOperation({ summary: 'Best/worst selling menu items' })
  topItems(@Query() query: TopItemsQueryDto) {
    return this.reportsService.topItems(query);
  }

  @Get('waiters')
  @ApiOperation({ summary: 'Per-waiter performance report' })
  waiters(@Query() query: WaitersQueryDto) {
    return this.reportsService.waiters(query);
  }

  @Get('summary')
  @ApiOperation({ summary: "Today's summary: revenue, orders, expenses, net profit" })
  summary() {
    return this.reportsService.summary();
  }
}
