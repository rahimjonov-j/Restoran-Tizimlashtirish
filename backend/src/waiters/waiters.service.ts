import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { TenantContextService } from '../common/tenant/tenant-context.service';
import { CreateWaiterDto } from './dto/create-waiter.dto';

export interface WaiterListItem {
  id: string;
  name: string;
  phone: string;
  isBlocked: boolean;
}

const SALT_ROUNDS = 10;

function generatePin(): string {
  return String(Math.floor(Math.random() * 10000)).padStart(4, '0');
}

@Injectable()
export class WaitersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly ctx: TenantContextService,
  ) {}

  private requireRestaurantId(): string {
    if (!this.ctx.restaurantId) {
      throw new NotFoundException('Restaurant context is required for this operation');
    }
    return this.ctx.restaurantId;
  }

  private async findWaiterLinkedToTenant(id: string) {
    const restaurantId = this.requireRestaurantId();
    const user = await this.prisma.user.findFirst({
      where: {
        id,
        role: Role.WAITER,
        restaurantLinks: { some: { restaurantId } },
      },
    });
    if (!user) {
      throw new NotFoundException('Waiter not found');
    }
    return user;
  }

  async list(): Promise<WaiterListItem[]> {
    const restaurantId = this.requireRestaurantId();
    const waiters = await this.prisma.user.findMany({
      where: {
        role: Role.WAITER,
        restaurantLinks: { some: { restaurantId } },
      },
      orderBy: { name: 'asc' },
    });
    return waiters.map((w) => ({
      id: w.id,
      name: w.name,
      phone: w.phone,
      isBlocked: w.isBlocked,
    }));
  }

  async create(dto: CreateWaiterDto): Promise<WaiterListItem> {
    const restaurantId = this.requireRestaurantId();

    const existing = await this.prisma.user.findUnique({ where: { phone: dto.phone } });
    if (existing) {
      throw new ConflictException('This phone number is already in use');
    }

    const [passwordHash, pinHash] = await Promise.all([
      bcrypt.hash(dto.password, SALT_ROUNDS),
      bcrypt.hash(dto.pin, SALT_ROUNDS),
    ]);

    const waiter = await this.prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          name: dto.name,
          phone: dto.phone,
          passwordHash,
          pinHash,
          role: Role.WAITER,
        },
      });
      await tx.userRestaurant.create({
        data: { userId: user.id, restaurantId },
      });
      return user;
    });

    return {
      id: waiter.id,
      name: waiter.name,
      phone: waiter.phone,
      isBlocked: waiter.isBlocked,
    };
  }

  async block(id: string): Promise<WaiterListItem> {
    await this.findWaiterLinkedToTenant(id);
    const waiter = await this.prisma.user.update({
      where: { id },
      data: { isBlocked: true },
    });
    return { id: waiter.id, name: waiter.name, phone: waiter.phone, isBlocked: waiter.isBlocked };
  }

  async unblock(id: string): Promise<WaiterListItem> {
    await this.findWaiterLinkedToTenant(id);
    const waiter = await this.prisma.user.update({
      where: { id },
      data: { isBlocked: false },
    });
    return { id: waiter.id, name: waiter.name, phone: waiter.phone, isBlocked: waiter.isBlocked };
  }

  async resetPin(id: string): Promise<{ pin: string }> {
    await this.findWaiterLinkedToTenant(id);
    const pin = generatePin();
    const pinHash = await bcrypt.hash(pin, SALT_ROUNDS);
    await this.prisma.user.update({
      where: { id },
      data: { pinHash },
    });
    return { pin };
  }
}
