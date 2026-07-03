import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { Roles } from '../common/decorators/roles.decorator';
import { WaitersService } from './waiters.service';
import { CreateWaiterDto } from './dto/create-waiter.dto';

@ApiTags('waiters')
@ApiBearerAuth()
@Roles(Role.ADMIN)
@Controller('waiters')
export class WaitersController {
  constructor(private readonly waitersService: WaitersService) {}

  @Get()
  @ApiOperation({ summary: 'List waiters for the current restaurant' })
  list() {
    return this.waitersService.list();
  }

  @Post()
  @ApiOperation({ summary: 'Create a waiter account' })
  create(@Body() dto: CreateWaiterDto) {
    return this.waitersService.create(dto);
  }

  @Patch(':id/block')
  @ApiOperation({ summary: 'Block a waiter' })
  block(@Param('id') id: string) {
    return this.waitersService.block(id);
  }

  @Patch(':id/unblock')
  @ApiOperation({ summary: 'Unblock a waiter' })
  unblock(@Param('id') id: string) {
    return this.waitersService.unblock(id);
  }

  @Post(':id/reset-pin')
  @ApiOperation({ summary: 'Generate and set a new random 4-digit PIN, returned once' })
  resetPin(@Param('id') id: string) {
    return this.waitersService.resetPin(id);
  }
}
