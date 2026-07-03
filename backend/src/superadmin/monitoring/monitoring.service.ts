import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

export interface RestaurantHeartbeat {
  restaurantId: string;
  name: string;
  isOnline: boolean;
  lastHeartbeat: string;
}

const ONLINE_PROBABILITY = 0.8;
const ONLINE_MAX_OFFSET_SECONDS = 300; // 0-5 minutes ago
const OFFLINE_MIN_OFFSET_SECONDS = 10 * 60; // 10 minutes ago
const OFFLINE_MAX_OFFSET_SECONDS = 60 * 60; // 60 minutes ago

/**
 * Mock "is the restaurant's local server alive" heartbeat feed. Nothing here is persisted -
 * every call recomputes a randomized snapshot, which is fine since this is explicitly a
 * demo/live-monitoring endpoint rather than a source of historical truth.
 */
@Injectable()
export class MonitoringService {
  constructor(private readonly prisma: PrismaService) {}

  async list(): Promise<RestaurantHeartbeat[]> {
    const restaurants = await this.prisma.restaurant.findMany({
      select: { id: true, name: true },
      orderBy: { name: 'asc' },
    });
    const now = Date.now();

    return restaurants.map((r) => {
      const isOnline = Math.random() < ONLINE_PROBABILITY;
      const offsetSeconds = isOnline
        ? Math.floor(Math.random() * ONLINE_MAX_OFFSET_SECONDS)
        : Math.floor(
            OFFLINE_MIN_OFFSET_SECONDS + Math.random() * (OFFLINE_MAX_OFFSET_SECONDS - OFFLINE_MIN_OFFSET_SECONDS),
          );

      return {
        restaurantId: r.id,
        name: r.name,
        isOnline,
        lastHeartbeat: new Date(now - offsetSeconds * 1000).toISOString(),
      };
    });
  }
}
