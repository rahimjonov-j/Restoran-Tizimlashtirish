import { Body, Controller, Delete, Get, Param, Patch, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { Roles } from '../common/decorators/roles.decorator';
import { MenuService } from './menu.service';
import { CreateMenuItemDto } from './dto/create-menu-item.dto';
import { UpdateMenuItemDto } from './dto/update-menu-item.dto';
import { UpdateAvailabilityDto } from './dto/update-availability.dto';

@ApiTags('menu')
@ApiBearerAuth()
@Controller('menu')
export class MenuController {
  constructor(private readonly menuService: MenuService) {}

  @Roles(Role.ADMIN, Role.WAITER)
  @Get()
  @ApiOperation({ summary: 'List menu items with category + station' })
  list() {
    return this.menuService.list();
  }

  @Roles(Role.ADMIN)
  @Post()
  @ApiOperation({ summary: 'Create a menu item' })
  create(@Body() dto: CreateMenuItemDto) {
    return this.menuService.create(dto);
  }

  @Roles(Role.ADMIN)
  @Patch(':id')
  @ApiOperation({ summary: 'Edit a menu item' })
  update(@Param('id') id: string, @Body() dto: UpdateMenuItemDto) {
    return this.menuService.update(id, dto);
  }

  @Roles(Role.ADMIN)
  @Patch(':id/availability')
  @ApiOperation({ summary: 'Toggle stop-list availability for a menu item' })
  updateAvailability(@Param('id') id: string, @Body() dto: UpdateAvailabilityDto) {
    return this.menuService.updateAvailability(id, dto);
  }

  @Roles(Role.ADMIN)
  @Delete(':id')
  @ApiOperation({ summary: 'Delete a menu item' })
  remove(@Param('id') id: string) {
    return this.menuService.remove(id);
  }
}
