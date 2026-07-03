import { Controller, Get, Param, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { PrintJobStatus, Role } from '@prisma/client';
import { Roles } from '../common/decorators/roles.decorator';
import { PrintJobsService } from './print-jobs.service';

const PRINT_JOB_STATUSES: PrintJobStatus[] = ['PENDING', 'PRINTED', 'FAILED'];

@ApiTags('print-jobs')
@ApiBearerAuth()
@Roles(Role.ADMIN)
@Controller('print-jobs')
export class PrintJobsController {
  constructor(private readonly printJobsService: PrintJobsService) {}

  @Get()
  @ApiOperation({ summary: 'List print jobs for the current restaurant, optionally filtered by status' })
  list(@Query('status') status?: string) {
    const parsed =
      status && PRINT_JOB_STATUSES.includes(status as PrintJobStatus) ? (status as PrintJobStatus) : undefined;
    return this.printJobsService.list(parsed);
  }

  @Post(':id/retry')
  @ApiOperation({ summary: 'Retry a failed print job' })
  retry(@Param('id') id: string) {
    return this.printJobsService.retry(id);
  }
}
