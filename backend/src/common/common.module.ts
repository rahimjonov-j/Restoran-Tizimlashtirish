import { Global, Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { RolesGuard } from './guards/roles.guard';
import { RestaurantScopeGuard } from './guards/restaurant-scope.guard';
import { TenantContextService } from './tenant/tenant-context.service';

@Global()
@Module({
  providers: [
    TenantContextService,
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
    { provide: APP_GUARD, useClass: RestaurantScopeGuard },
  ],
  exports: [TenantContextService],
})
export class CommonModule {}
