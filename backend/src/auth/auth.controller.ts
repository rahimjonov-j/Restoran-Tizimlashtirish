import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { RefreshDto } from './dto/refresh.dto';
import { SelectRestaurantDto } from './dto/select-restaurant.dto';
import { Public } from '../common/decorators/public.decorator';
import { SkipTenantScope } from '../common/decorators/skip-tenant-scope.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { AuthenticatedRequestUser } from './jwt-payload.type';
import { JwtRefreshGuard } from './guards/jwt-refresh.guard';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('login')
  @ApiOperation({ summary: 'Login with phone + password' })
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  @Public()
  @UseGuards(JwtRefreshGuard)
  @Post('refresh')
  @ApiOperation({ summary: 'Exchange a refresh token for a new access/refresh pair' })
  refresh(@Body() _dto: RefreshDto, @CurrentUser() user: AuthenticatedRequestUser) {
    return this.authService.refresh(user.userId, user.role, user.phase, user.restaurantId);
  }

  @ApiBearerAuth()
  @SkipTenantScope()
  @Get('me')
  @ApiOperation({ summary: 'Get the current authenticated user' })
  me(@CurrentUser() user: AuthenticatedRequestUser) {
    return this.authService.me(user.userId);
  }

  @ApiBearerAuth()
  @SkipTenantScope()
  @Get('my-restaurants')
  @ApiOperation({ summary: 'List restaurants the current user administers' })
  myRestaurants(@CurrentUser() user: AuthenticatedRequestUser) {
    return this.authService.myRestaurants(user.userId);
  }

  @ApiBearerAuth()
  @SkipTenantScope()
  @Post('select-restaurant')
  @ApiOperation({ summary: 'Select a restaurant and receive a restaurant-scoped token' })
  selectRestaurant(@Body() dto: SelectRestaurantDto, @CurrentUser() user: AuthenticatedRequestUser) {
    return this.authService.selectRestaurant(user.userId, user.role, dto);
  }
}
