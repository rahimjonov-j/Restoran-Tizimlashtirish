import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { Roles } from '../common/decorators/roles.decorator';
import { HallsService } from './halls.service';
import { CreateHallDto } from './dto/create-hall.dto';
import { UpdateHallDto } from './dto/update-hall.dto';

@ApiTags('halls')
@ApiBearerAuth()
@Roles(Role.ADMIN)
@Controller('halls')
export class HallsController {
  constructor(private readonly hallsService: HallsService) {}

  @Get()
  @ApiOperation({ summary: 'List halls' })
  list() {
    return this.hallsService.list();
  }

  @Post()
  @ApiOperation({ summary: 'Create a hall' })
  create(@Body() dto: CreateHallDto) {
    return this.hallsService.create(dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a hall' })
  update(@Param('id') id: string, @Body() dto: UpdateHallDto) {
    return this.hallsService.update(id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a hall' })
  remove(@Param('id') id: string) {
    return this.hallsService.remove(id);
  }
}
