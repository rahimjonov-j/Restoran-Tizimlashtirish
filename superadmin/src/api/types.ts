// Shared API types per API_CONTRACT.md (Superadmin + auth sections).

export type RestaurantStatus = 'ACTIVE' | 'BLOCKED';

export interface RestaurantListItem {
  id: string;
  name: string;
  address: string;
  phone: string;
  status: RestaurantStatus;
  tariff: string;
  createdAt: string;
  orderCount: number;
}

export interface RestaurantAdmin {
  id: string;
  name: string;
  phone: string;
  isBlocked: boolean;
}

export interface RestaurantDetail {
  id: string;
  name: string;
  address: string;
  phone: string;
  status: RestaurantStatus;
  tariff: string;
  createdAt: string;
  admins: RestaurantAdmin[];
}

export interface Restaurant {
  id: string;
  name: string;
  address: string;
  phone: string;
  status: RestaurantStatus;
  tariff: string;
  createdAt: string;
}

export interface CreateRestaurantPayload {
  name: string;
  address: string;
  phone: string;
  tariff?: string;
}

export interface UpdateRestaurantPayload {
  name?: string;
  address?: string;
  phone?: string;
}

export interface CreateAdminPayload {
  name: string;
  phone: string;
  password: string;
}

export interface CreateAdminResponse {
  id: string;
  name: string;
  phone: string;
  role: 'ADMIN';
  isBlocked: boolean;
}

export interface SuperadminStats {
  totalRestaurants: number;
  activeRestaurants: number;
  blockedRestaurants: number;
  totalRevenue: number;
  totalOrders: number;
  monthlyRevenue: { month: string; revenue: number }[];
  perRestaurantComparison: {
    restaurantId: string;
    name: string;
    revenue: number;
    orderCount: number;
  }[];
}

export interface RestaurantStats {
  revenueTrend: { date: string; revenue: number }[];
  totalOrders: number;
  totalRevenue: number;
  avgCheck: number;
  waiterCount: number;
  adminCount: number;
}

export interface RestaurantHeartbeat {
  restaurantId: string;
  name: string;
  isOnline: boolean;
  lastHeartbeat: string;
}

export interface LoginPayload {
  phone: string;
  password: string;
}

export interface AuthUser {
  id: string;
  name: string;
  phone: string;
  role: 'SUPERADMIN' | 'ADMIN' | 'WAITER';
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  phase: 'PRE_SELECT' | 'SCOPED';
  user: AuthUser;
}
