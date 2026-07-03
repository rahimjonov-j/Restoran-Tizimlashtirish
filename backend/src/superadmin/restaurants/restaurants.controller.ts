import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { Roles } from '../../common/decorators/roles.decorator';
import { SkipTenantScope } from '../../common/decorators/skip-tenant-scope.decorator';
import { RestaurantsService } from './restaurants.service';
import { CreateRestaurantDto } from './dto/create-restaurant.dto';
import { UpdateRestaurantDto } from './dto/update-restaurant.dto';
import { UpdateTariffDto } from './dto/update-tariff.dto';
import { CreateAdminDto } from './dto/create-admin.dto';

@ApiTags('superadmin/restaurants')
@ApiBearerAuth()
@Roles(Role.SUPERADMIN)
@SkipTenantScope()
@Controller('superadmin/restaurants')
export class RestaurantsController {
  constructor(private readonly restaurantsService: RestaurantsService) {}

  @Get()
  @ApiOperation({ summary: 'List all restaurants across every tenant' })
  list() {
    return this.restaurantsService.list();
  }

  @Post()
  @ApiOperation({ summary: 'Create a new restaurant' })
  create(@Body() dto: CreateRestaurantDto) {
    return this.restaurantsService.create(dto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a single restaurant, including its admin users' })
  findOne(@Param('id') id: string) {
    return this.restaurantsService.findOne(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update a restaurant name/address/phone' })
  update(@Param('id') id: string, @Body() dto: UpdateRestaurantDto) {
    return this.restaurantsService.update(id, dto);
  }

  @Patch(':id/block')
  @ApiOperation({ summary: 'Block a restaurant' })
  block(@Param('id') id: string) {
    return this.restaurantsService.block(id);
  }

  @Patch(':id/unblock')
  @ApiOperation({ summary: 'Unblock a restaurant' })
  unblock(@Param('id') id: string) {
    return this.restaurantsService.unblock(id);
  }

  @Patch(':id/tariff')
  @ApiOperation({ summary: 'Change a restaurant tariff plan' })
  updateTariff(@Param('id') id: string, @Body() dto: UpdateTariffDto) {
    return this.restaurantsService.updateTariff(id, dto);
  }

  @Post(':id/admins')
  @ApiOperation({ summary: 'Create an admin user for a restaurant' })
  createAdmin(@Param('id') id: string, @Body() dto: CreateAdminDto) {
    return this.restaurantsService.createAdmin(id, dto);
  }
}
