import { Injectable, Scope } from '@nestjs/common';
import { Role } from '@prisma/client';

@Injectable({ scope: Scope.REQUEST })
export class TenantContextService {
  userId!: string;
  role!: Role;
  restaurantId: string | null = null;
}
