import { Controller, Get } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { Roles } from '../../common/decorators/roles.decorator';
import { SkipTenantScope } from '../../common/decorators/skip-tenant-scope.decorator';
import { MonitoringService } from './monitoring.service';

@ApiTags('superadmin/monitoring')
@ApiBearerAuth()
@Roles(Role.SUPERADMIN)
@SkipTenantScope()
@Controller('superadmin/monitoring')
export class MonitoringController {
  constructor(private readonly monitoringService: MonitoringService) {}

  @Get()
  @ApiOperation({ summary: "Mock live heartbeat status of every restaurant's local server (not persisted)" })
  list() {
    return this.monitoringService.list();
  }
}
