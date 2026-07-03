import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ConfigService } from '@nestjs/config';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { AuthenticatedRequestUser, RefreshTokenPayload } from '../jwt-payload.type';

@Injectable()
export class JwtRefreshStrategy extends PassportStrategy(Strategy, 'jwt-refresh') {
  constructor(config: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromBodyField('refreshToken'),
      ignoreExpiration: false,
      secretOrKey: config.get<string>('JWT_REFRESH_SECRET')!,
    });
  }

  validate(payload: RefreshTokenPayload): AuthenticatedRequestUser {
    return {
      userId: payload.sub,
      role: payload.role,
      phase: payload.phase,
      restaurantId: payload.restaurantId,
    };
  }
}
