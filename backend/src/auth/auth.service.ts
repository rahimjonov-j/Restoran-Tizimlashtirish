import { ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto } from './dto/login.dto';
import { SelectRestaurantDto } from './dto/select-restaurant.dto';
import { AccessTokenPayload, RefreshTokenPayload, TokenPhase } from './jwt-payload.type';
import { Role } from '@prisma/client';

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
  ) {}

  private async signTokens(userId: string, role: Role, phase: TokenPhase, restaurantId: string | null): Promise<AuthTokens> {
    const accessPayload: AccessTokenPayload = { sub: userId, role, phase, restaurantId };
    const refreshPayload: RefreshTokenPayload = { ...accessPayload, tokenType: 'refresh' };

    const accessTtl = phase === 'PRE_SELECT' ? this.config.get<string>('JWT_PRE_SELECT_TTL') : this.config.get<string>('JWT_ACCESS_TTL');

    const [accessToken, refreshToken] = await Promise.all([
      this.jwt.signAsync(accessPayload, {
        secret: this.config.get<string>('JWT_ACCESS_SECRET'),
        expiresIn: accessTtl,
      }),
      this.jwt.signAsync(refreshPayload, {
        secret: this.config.get<string>('JWT_REFRESH_SECRET'),
        expiresIn: this.config.get<string>('JWT_REFRESH_TTL'),
      }),
    ]);

    return { accessToken, refreshToken };
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({ where: { phone: dto.phone } });
    if (!user) {
      throw new UnauthorizedException('Invalid phone or password');
    }
    if (user.isBlocked) {
      throw new ForbiddenException('This account has been blocked');
    }

    const passwordMatches = await bcrypt.compare(dto.password, user.passwordHash);
    if (!passwordMatches) {
      throw new UnauthorizedException('Invalid phone or password');
    }

    if (user.role === Role.SUPERADMIN) {
      const tokens = await this.signTokens(user.id, user.role, 'SCOPED', null);
      return {
        ...tokens,
        phase: 'SCOPED' as const,
        user: this.toPublicUser(user),
      };
    }

    const tokens = await this.signTokens(user.id, user.role, 'PRE_SELECT', null);
    return {
      ...tokens,
      phase: 'PRE_SELECT' as const,
      user: this.toPublicUser(user),
    };
  }

  async refresh(refreshUserId: string, role: Role, phase: TokenPhase, restaurantId: string | null) {
    const user = await this.prisma.user.findUnique({ where: { id: refreshUserId } });
    if (!user || user.isBlocked) {
      throw new ForbiddenException('This account has been blocked');
    }

    if (phase === 'SCOPED' && restaurantId) {
      const restaurant = await this.prisma.restaurant.findUnique({ where: { id: restaurantId } });
      if (!restaurant || restaurant.status !== 'ACTIVE') {
        throw new ForbiddenException('This restaurant has been blocked');
      }
    }

    const tokens = await this.signTokens(user.id, user.role, phase, restaurantId);
    return { ...tokens, phase };
  }

  async me(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new UnauthorizedException();
    }
    return this.toPublicUser(user);
  }

  async myRestaurants(userId: string) {
    const links = await this.prisma.userRestaurant.findMany({
      where: { userId },
      include: { restaurant: true },
    });
    return links.map((link) => ({
      id: link.restaurant.id,
      name: link.restaurant.name,
      address: link.restaurant.address,
      status: link.restaurant.status,
      tariff: link.restaurant.tariff,
    }));
  }

  async selectRestaurant(userId: string, role: Role, dto: SelectRestaurantDto) {
    if (role === Role.SUPERADMIN) {
      throw new ForbiddenException('Superadmin does not select a restaurant');
    }

    const link = await this.prisma.userRestaurant.findUnique({
      where: { userId_restaurantId: { userId, restaurantId: dto.restaurantId } },
      include: { restaurant: true },
    });
    if (!link) {
      throw new ForbiddenException('You do not have access to this restaurant');
    }
    if (link.restaurant.status !== 'ACTIVE') {
      throw new ForbiddenException('This restaurant has been blocked');
    }

    const tokens = await this.signTokens(userId, role, 'SCOPED', dto.restaurantId);
    return {
      ...tokens,
      phase: 'SCOPED' as const,
      restaurant: {
        id: link.restaurant.id,
        name: link.restaurant.name,
      },
    };
  }

  private toPublicUser(user: { id: string; name: string; phone: string; role: Role }) {
    return { id: user.id, name: user.name, phone: user.phone, role: user.role };
  }
}
