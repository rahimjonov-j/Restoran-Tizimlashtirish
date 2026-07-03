import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Role } from '@prisma/client';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateRestaurantDto } from './dto/create-restaurant.dto';
import { UpdateRestaurantDto } from './dto/update-restaurant.dto';
import { UpdateTariffDto } from './dto/update-tariff.dto';
import { CreateAdminDto } from './dto/create-admin.dto';

const BCRYPT_ROUNDS = 10;

@Injectable()
export class RestaurantsService {
  constructor(private readonly prisma: PrismaService) {}

  async list() {
    const restaurants = await this.prisma.restaurant.findMany({
      orderBy: { createdAt: 'desc' },
      include: { _count: { select: { orders: true } } },
    });

    return restaurants.map((r) => ({
      id: r.id,
      name: r.name,
      address: r.address,
      phone: r.phone,
      status: r.status,
      tariff: r.tariff,
      createdAt: r.createdAt,
      orderCount: r._count.orders,
    }));
  }

  async create(dto: CreateRestaurantDto) {
    return this.prisma.restaurant.create({
      data: {
        name: dto.name,
        address: dto.address,
        phone: dto.phone,
        tariff: dto.tariff ?? 'basic',
      },
    });
  }

  async findOne(id: string) {
    const restaurant = await this.ensureExists(id);

    const links = await this.prisma.userRestaurant.findMany({
      where: { restaurantId: id, user: { role: Role.ADMIN } },
      include: { user: true },
    });

    return {
      id: restaurant.id,
      name: restaurant.name,
      address: restaurant.address,
      phone: restaurant.phone,
      status: restaurant.status,
      tariff: restaurant.tariff,
      createdAt: restaurant.createdAt,
      admins: links.map((link) => ({
        id: link.user.id,
        name: link.user.name,
        phone: link.user.phone,
        isBlocked: link.user.isBlocked,
      })),
    };
  }

  async update(id: string, dto: UpdateRestaurantDto) {
    await this.ensureExists(id);
    return this.prisma.restaurant.update({ where: { id }, data: { ...dto } });
  }

  async block(id: string) {
    await this.ensureExists(id);
    return this.prisma.restaurant.update({ where: { id }, data: { status: 'BLOCKED' } });
  }

  async unblock(id: string) {
    await this.ensureExists(id);
    return this.prisma.restaurant.update({ where: { id }, data: { status: 'ACTIVE' } });
  }

  async updateTariff(id: string, dto: UpdateTariffDto) {
    await this.ensureExists(id);
    return this.prisma.restaurant.update({ where: { id }, data: { tariff: dto.tariff } });
  }

  async createAdmin(id: string, dto: CreateAdminDto) {
    await this.ensureExists(id);

    const existing = await this.prisma.user.findUnique({ where: { phone: dto.phone } });
    if (existing) {
      throw new ConflictException('This phone number is already in use');
    }

    const passwordHash = await bcrypt.hash(dto.password, BCRYPT_ROUNDS);

    const user = await this.prisma.$transaction(async (tx) => {
      const created = await tx.user.create({
        data: {
          name: dto.name,
          phone: dto.phone,
          passwordHash,
          role: Role.ADMIN,
        },
      });
      await tx.userRestaurant.create({
        data: { userId: created.id, restaurantId: id },
      });
      return created;
    });

    return {
      id: user.id,
      name: user.name,
      phone: user.phone,
      role: user.role,
      isBlocked: user.isBlocked,
    };
  }

  private async ensureExists(id: string) {
    const restaurant = await this.prisma.restaurant.findUnique({ where: { id } });
    if (!restaurant) {
      throw new NotFoundException('Restaurant not found');
    }
    return restaurant;
  }
}
