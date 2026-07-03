import { Role } from '@prisma/client';

export type TokenPhase = 'PRE_SELECT' | 'SCOPED';

export interface AccessTokenPayload {
  sub: string;
  role: Role;
  phase: TokenPhase;
  restaurantId: string | null;
}

export interface RefreshTokenPayload extends AccessTokenPayload {
  tokenType: 'refresh';
}

export interface AuthenticatedRequestUser {
  userId: string;
  role: Role;
  phase: TokenPhase;
  restaurantId: string | null;
}
