import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { IS_PUBLIC_KEY } from '../decorators/public.decorator';
import { SKIP_TENANT_SCOPE_KEY } from '../decorators/skip-tenant-scope.decorator';
import { AuthenticatedRequestUser } from '../../auth/jwt-payload.type';
import { TenantContextService } from '../tenant/tenant-context.service';
import { PrismaService } from '../../prisma/prisma.service';

/**
 * Runs after JwtAuthGuard + RolesGuard. For every route that isn't @Public() or
 * @SkipTenantScope(), requires a SCOPED-phase token with a restaurantId, and re-checks
 * (on every request, not just at login) that the restaurant is still ACTIVE and the user
 * is not blocked - this is what makes a superadmin block take effect immediately instead
 * of only at the next login/token refresh. Populates TenantContextService for downstream
 * services to read instead of trusting any client-supplied restaurantId.
 */
@Injectable()
export class RestaurantScopeGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly prisma: PrismaService,
    private readonly tenantContext: TenantContextService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const user: AuthenticatedRequestUser | undefined = request.user;
    if (!user) {
      throw new ForbiddenException('Authentication required');
    }

    const skipTenantScope = this.reflector.getAllAndOverride<boolean>(SKIP_TENANT_SCOPE_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (skipTenantScope) {
      this.tenantContext.userId = user.userId;
      this.tenantContext.role = user.role;
      this.tenantContext.restaurantId = user.restaurantId;
      return true;
    }

    if (user.phase !== 'SCOPED' || !user.restaurantId) {
      throw new ForbiddenException('A restaurant must be selected before accessing this resource');
    }

    const [restaurant, dbUser] = await Promise.all([
      this.prisma.restaurant.findUnique({ where: { id: user.restaurantId } }),
      this.prisma.user.findUnique({ where: { id: user.userId } }),
    ]);

    if (!restaurant || restaurant.status !== 'ACTIVE') {
      throw new ForbiddenException('This restaurant has been blocked');
    }
    if (!dbUser || dbUser.isBlocked) {
      throw new ForbiddenException('This account has been blocked');
    }

    this.tenantContext.userId = user.userId;
    this.tenantContext.role = user.role;
    this.tenantContext.restaurantId = user.restaurantId;
    return true;
  }
}
